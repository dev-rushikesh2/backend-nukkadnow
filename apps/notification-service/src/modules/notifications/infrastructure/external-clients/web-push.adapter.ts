import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@nukkadnow/observability";
import * as crypto from "crypto";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

export interface WebPushSubscriptionPayload {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

interface VapidKeyPair {
  publicKey: string;
  privateKeyPem: string;
}

@Injectable()
export class WebPushAdapter {
  private readonly logger = new StructuredLogger("web-push-adapter");
  private readonly keyPair: VapidKeyPair;

  constructor() {
    this.keyPair = this.loadOrInitVapidKeys();
  }

  getPublicKey(): string {
    return this.keyPair.publicKey;
  }

  private loadOrInitVapidKeys(): VapidKeyPair {
    const envPub = String(process.env.VAPID_PUBLIC_KEY || "").trim();
    const envPriv = String(process.env.VAPID_PRIVATE_KEY_PEM || "").trim();
    if (envPub && envPriv) {
      return { publicKey: envPub, privateKeyPem: envPriv.replace(/\\n/g, "\n") };
    }

    if (process.env.NODE_ENV === "production") {
      throw new Error("VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY_PEM must be configured in production.");
    }

    const keysFile = path.resolve(
      process.env.VAPID_KEYS_PATH || path.join(os.tmpdir(), "nukkadnow-vapid-keys.json")
    );
    try {
      if (fs.existsSync(keysFile)) {
        const parsed = JSON.parse(fs.readFileSync(keysFile, "utf-8"));
        if (parsed?.publicKey && parsed?.privateKeyPem) {
          return { publicKey: parsed.publicKey, privateKeyPem: parsed.privateKeyPem };
        }
      }
    } catch {}

    const { publicKey, privateKey } = crypto.generateKeyPairSync("ec", {
      namedCurve: "prime256v1",
      publicKeyEncoding: { type: "spki", format: "der" },
      privateKeyEncoding: { type: "pkcs8", format: "pem" },
    });

    // Uncompressed P-256 point is the final 65 bytes of SPKI DER encoding
    const rawUncompressed = Buffer.from(publicKey).subarray(-65);
    const pair: VapidKeyPair = {
      publicKey: rawUncompressed.toString("base64url"),
      privateKeyPem: privateKey,
    };

    try {
      fs.mkdirSync(path.dirname(keysFile), { recursive: true });
      fs.writeFileSync(keysFile, JSON.stringify(pair, null, 2), "utf-8");
    } catch {}

    return pair;
  }

  async sendWebPush(
    subscription: WebPushSubscriptionPayload,
    payload: {
      title: string;
      body: string;
      category?: string;
      actionRoute?: string;
      tag?: string;
      sound?: string;
    }
  ): Promise<{ success: boolean; status?: number; error?: string }> {
    try {
      if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
        return { success: false, error: "Invalid WebPush subscription payload" };
      }

      const encrypted = this.encryptPayload(subscription.keys.p256dh, subscription.keys.auth, JSON.stringify(payload));
      const jwt = this.signVapidJwt(subscription.endpoint);

      const response = await fetch(subscription.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Encoding": "aes128gcm",
          Authorization: `vapid t=${jwt}, k=${this.keyPair.publicKey}`,
          TTL: "86400",
          Urgency: "high",
        },
        body: new Uint8Array(encrypted),
      });

      if (response.status >= 200 && response.status < 300) {
        return { success: true, status: response.status };
      }
      const errText = await response.text().catch(() => "");
      this.logger.warn(`WebPush returned HTTP ${response.status}: ${errText}`);
      return { success: false, status: response.status, error: errText || response.statusText };
    } catch (err: any) {
      this.logger.warn(`WebPush failed: ${err?.message}`);
      return { success: false, error: err?.message || "WebPush network error" };
    }
  }

  private signVapidJwt(endpoint: string): string {
    const parsed = new URL(endpoint);
    const header = Buffer.from(JSON.stringify({ typ: "JWT", alg: "ES256" })).toString("base64url");
    const claims = Buffer.from(
      JSON.stringify({
        aud: `${parsed.protocol}//${parsed.host}`,
        exp: Math.floor(Date.now() / 1000) + 12 * 3600,
        sub: process.env.VAPID_SUBJECT || "mailto:support@nukkadnow.rushi.cloud",
      })
    ).toString("base64url");

    const signingInput = `${header}.${claims}`;
    const signature = crypto.sign("sha256", Buffer.from(signingInput), {
      key: this.keyPair.privateKeyPem,
      dsaEncoding: "ieee-p1363",
    });

    return `${signingInput}.${signature.toString("base64url")}`;
  }

  private encryptPayload(p256dhBase64: string, authBase64: string, plaintext: string): Buffer {
    const uaPublic = Buffer.from(p256dhBase64, "base64url");
    const authSecret = Buffer.from(authBase64, "base64url");

    const ecdh = crypto.createECDH("prime256v1");
    ecdh.generateKeys();
    const asPublic = ecdh.getPublicKey();
    const sharedSecret = ecdh.computeSecret(uaPublic);

    const salt = crypto.randomBytes(16);
    const keyInfo = Buffer.concat([Buffer.from("WebPush: info\x00", "utf8"), uaPublic, asPublic]);
    const ikm = Buffer.from(crypto.hkdfSync("sha256", sharedSecret, authSecret, keyInfo, 32));
    const cek = Buffer.from(crypto.hkdfSync("sha256", ikm, salt, Buffer.from("Content-Encoding: aes128gcm\x00", "utf8"), 16));
    const nonce = Buffer.from(crypto.hkdfSync("sha256", ikm, salt, Buffer.from("Content-Encoding: nonce\x00", "utf8"), 12));

    const paddedRecord = Buffer.concat([Buffer.from(plaintext, "utf8"), Buffer.from([0x02])]);
    const cipher = crypto.createCipheriv("aes-128-gcm", cek, nonce);
    const ciphertext = Buffer.concat([cipher.update(paddedRecord), cipher.final(), cipher.getAuthTag()]);

    const header = Buffer.alloc(21 + asPublic.length);
    salt.copy(header, 0);
    header.writeUInt32BE(4096, 16);
    header.writeUInt8(asPublic.length, 20);
    asPublic.copy(header, 21);

    return Buffer.concat([header, ciphertext]);
  }
}
