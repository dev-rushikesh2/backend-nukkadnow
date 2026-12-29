import { Injectable } from "@nestjs/common";
import { ChannelDispatchPort, ChannelDispatchResult } from "./channel-dispatch.port";
import { StructuredLogger } from "@nukkadnow/observability";
import * as nodemailer from "nodemailer";

export interface SendEmailOptions {
  to: string;
  subject: string;
  html?: string;
  text?: string;
}

@Injectable()
export class SmtpEmailAdapter implements ChannelDispatchPort {
  private readonly logger = new StructuredLogger("smtp-email-adapter");
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    this.initTransporter();
  }

  private initTransporter(): void {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      try {
        const fs = require('fs');
        const path = require('path');
        const envCandidates = [
          path.resolve(process.cwd(), '.env'),
          path.resolve(process.cwd(), '..', '..', '.env'),
          'C:\\Nukkadnow\\nukkadnow-backend\\.env'
        ];
        for (const p of envCandidates) {
          if (fs.existsSync(p)) {
            const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
            for (const l of lines) {
              const tr = l.trim();
              if (!tr || tr.startsWith('#')) continue;
              const eq = tr.indexOf('=');
              if (eq !== -1) {
                const k = tr.slice(0, eq).trim();
                let v = tr.slice(eq + 1).trim();
                if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
                if (!process.env[k]) process.env[k] = v;
              }
            }
            break;
          }
        }
      } catch (e) {}
    }

    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || "587", 10);
    const user = process.env.SMTP_USER;
    const rawPass = process.env.SMTP_PASS;
    const pass = rawPass ? rawPass.replace(/\s+/g, "") : undefined;
    const secure = process.env.SMTP_SECURE === "true" || port === 465;

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: {
          user,
          pass,
        },
      });
      this.logger.info(`SMTP Transporter initialized for ${host}:${port} with user: ${user}`);
    } else {
      this.transporter = null;
      this.logger.warn("SMTP credentials not fully configured in environment. Email adapter operating in simulated mode.");
    }
  }

  /**
   * ChannelDispatchPort interface implementation
   */
  async send(recipient: string, message: string): Promise<ChannelDispatchResult> {
    const escapedMessage = String(message || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
    return this.sendEmail({
      to: recipient,
      subject: "NukkadNow Merchant Notification",
      text: message,
      html: `<div style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; color: #1e1e24;">
        <div style="background: linear-gradient(135deg, #2E1065 0%, #6D28D9 100%); padding: 16px; border-radius: 8px 8px 0 0; color: white;">
          <h2 style="margin: 0; font-size: 20px;">NukkadNow Merchant</h2>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: none; padding: 24px; border-radius: 0 0 8px 8px; background: #ffffff;">
          <p style="margin: 0 0 16px 0; font-size: 15px;">${escapedMessage}</p>
        </div>
      </div>`,
    });
  }

  /**
   * Rich HTML / Text email sender
   */
  async sendEmail(options: SendEmailOptions): Promise<ChannelDispatchResult> {
    // Re-check transporter if env was updated dynamically
    if (!this.transporter && process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      this.initTransporter();
    }

    const fromAddress = process.env.SMTP_FROM || process.env.EMAIL_FROM || process.env.SMTP_USER || "NukkadNow <no-reply@nukkadnow.com>";

    if (!this.transporter) {
      if (process.env.NODE_ENV === "production") {
        return { success: false, provider: "SMTP", error: "SMTP credentials not configured in production" };
      }
      console.log(` [EMAIL DISPATCH - DEV SIMULATION] Subject="${options.subject}" (body redacted)`);

      return {
        success: true,
        provider: "SIMULATED_EMAIL",
        providerRef: `sim_email_${Date.now()}`,
      };
    }

    try {
      const info = await this.transporter.sendMail({
        from: fromAddress,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      });

      this.logger.info(`Email dispatched successfully to ${options.to}`, { messageId: info.messageId });
      return {
        success: true,
        provider: "SMTP",
        providerRef: info.messageId,
      };
    } catch (error: any) {
      this.logger.error(`Failed to send email via SMTP to ${options.to}`, error);
      return {
        success: false,
        provider: "SMTP",
        error: error.message || "Failed to dispatch email",
      };
    }
  }
}
