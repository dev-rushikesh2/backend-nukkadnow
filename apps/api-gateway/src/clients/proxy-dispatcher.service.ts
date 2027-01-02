import { Injectable, ServiceUnavailableException, GatewayTimeoutException, HttpException } from "@nestjs/common";
import { StructuredLogger } from "@nukkadnow/observability";
import { ServiceAuthenticator } from "@nukkadnow/security";
import * as crypto from "crypto";

const DEFAULT_TIMEOUT_MS = 10_000; // 10 s — overridable per call

// M2: All gateway→service calls carry a signed HMAC token.
// Set INTERNAL_SERVICE_SECRET in .env (min 32 chars, different from JWT_SECRET).
// Downstream services verify this with InternalAuthGuard.
const INTERNAL_SECRET = process.env.INTERNAL_SERVICE_SECRET ?? "";

@Injectable()
export class ProxyDispatcherService {
  private readonly logger = new StructuredLogger("proxy-dispatcher");

  async dispatch<T>(
    serviceUrl: string,
    path: string,
    options: RequestInit & { timeoutMs?: number } = {}
  ): Promise<T> {
    const { timeoutMs = DEFAULT_TIMEOUT_MS, ...fetchOptions } = options;
    const targetUrl = `${serviceUrl}${path}`;
    const correlationId = (options.headers as Record<string, string>)?.["x-correlation-id"] ?? crypto.randomUUID();
    const startTime = Date.now();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(targetUrl, {
        ...fetchOptions,
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          "x-correlation-id": correlationId,
          // M2: signed HMAC token -- downstream InternalAuthGuard verifies it.
          ...(INTERNAL_SECRET
            ? { "x-internal-token": ServiceAuthenticator.generateServiceToken("api-gateway", INTERNAL_SECRET) }
            : {}),
          ...(fetchOptions.headers as Record<string, string> ?? {}),
        },
      });

      clearTimeout(timer);
      const durationMs = Date.now() - startTime;
      this.logger.debug(`Proxied ${fetchOptions.method ?? "GET"} ${targetUrl}`, {
        status: response.status,
        durationMs,
        correlationId,
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(async () => {
          await response.body?.cancel().catch(() => {});
          return {
            message: response.statusText,
            statusCode: response.status,
          };
        });
        throw new HttpException(
          {
            ...errorBody,
            statusCode: response.status,
            message: errorBody.message ?? response.statusText,
            correlationId,
          },
          response.status
        );
      }

      if (response.status === 204 || response.headers.get("content-length") === "0") {
        await response.body?.cancel().catch(() => {});
        return undefined as T;
      }

      return (await response.json()) as T;
    } catch (error: any) {
      clearTimeout(timer);
      const durationMs = Date.now() - startTime;

      if (error?.name === "AbortError") {
        this.logger.error(`Timeout after ${timeoutMs}ms calling ${targetUrl}`, {
          correlationId,
          durationMs,
        });
        throw new GatewayTimeoutException(
          `Downstream service did not respond within ${timeoutMs}ms`
        );
      }

      if (error?.status) {
        // Re-throw structured downstream error preserving status
        throw error;
      }

      this.logger.error(`Network failure calling ${targetUrl}`, {
        error: error?.message,
        correlationId,
        durationMs,
      });
      throw new ServiceUnavailableException(
        "A required downstream service is temporarily unavailable"
      );
    }
  }
}
