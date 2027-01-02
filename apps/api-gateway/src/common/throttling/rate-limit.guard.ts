import { Injectable, CanActivate, ExecutionContext, HttpException, HttpStatus, Logger, OnModuleDestroy } from "@nestjs/common";
import { Request } from "express";
import Redis from "ioredis";

/**
 * Redis-backed rate limiter — 100 requests / 60 s per IP per path.
 *
 * Why Redis instead of in-memory Map:
 *   The in-memory store is per-process. With 3+ gateway pods each pod tracks
 *   its own counter, so the effective limit becomes 300 req/min — attackers
 *   simply spread requests across pods. Redis gives one shared counter across
 *   all pods, enforcing a true 100 req/min limit regardless of pod count.
 *
 * Falls back to in-memory if Redis is unavailable (graceful degradation).
 */

interface FallbackRecord { count: number; resetAt: number; }

@Injectable()
export class RateLimitGuard implements CanActivate, OnModuleDestroy {
  private readonly logger = new Logger(RateLimitGuard.name);
  private readonly windowMs = 60_000;      // 1 minute
  private readonly defaultMaxRequests = 120;
  private readonly strictAuthMaxRequests = 10;
  private redis: Redis | null = null;
  private redisOk = false;
  private cleanupTimer: NodeJS.Timeout;

  // Fallback in-memory store (used only when Redis is down)
  private readonly fallback = new Map<string, FallbackRecord>();
  private readonly maxFallbackSize = 50_000;

  constructor() {
    const url = process.env.REDIS_URL || "redis://localhost:6379";
    try {
      this.redis = new Redis(url, {
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        connectTimeout: 2_000,
        lazyConnect: true,
      });
      this.redis.on("ready", () => { this.redisOk = true; });
      this.redis.on("error", () => { this.redisOk = false; });
      this.redis.connect().catch(() => { this.redisOk = false; });
    } catch {
      this.logger.warn("RateLimitGuard: Redis unavailable — using in-memory fallback");
    }

    // Evict expired fallback entries every 60 s
    this.cleanupTimer = setInterval(() => {
      const now = Date.now();
      for (const [k, r] of this.fallback.entries()) {
        if (now > r.resetAt) this.fallback.delete(k);
      }
    }, 60_000);
    this.cleanupTimer.unref();
  }

  private getLimitForPath(path: string): number {
    const lower = (path || "").toLowerCase();
    if (
      lower.includes("/auth/login") ||
      lower.includes("/auth/otp") ||
      lower.includes("/auth/mfa") ||
      lower.includes("/verify-pin") ||
      lower.includes("/onboarding/draft") ||
      lower.includes("/onboarding/submit") ||
      lower.includes("/onboarding/register")
    ) {
      return this.strictAuthMaxRequests;
    }
    return this.defaultMaxRequests;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    // Use the TCP-layer remote address as the rate-limit key.
    // req.ip follows Express trust-proxy and can be spoofed by a client sending
    // X-Forwarded-For unless the reverse proxy is explicitly trusted.
    // Only use req.ip (which reads X-Forwarded-For) when TRUST_PROXY=1 is set
    // by an operator who has verified their load balancer strips/overwrites the header.
    const trustProxy = process.env.TRUST_PROXY === "1";
    const ip = (trustProxy ? req.ip : req.socket?.remoteAddress) || req.socket?.remoteAddress || "0.0.0.0";
    const key = `rl:${ip}:${req.path}`;
    const maxRequests = this.getLimitForPath(req.path);

    if (this.redisOk && this.redis) {
      return this.checkRedis(key, maxRequests);
    }
    return this.checkFallback(key, maxRequests);
  }

  private async checkRedis(key: string, maxRequests: number): Promise<boolean> {
    try {
      const pipeline = this.redis!.pipeline();
      pipeline.incr(key);
      pipeline.pttl(key);
      const [[, count], [, ttl]] = (await pipeline.exec()) as [[null, number], [null, number]];

      if (ttl < 0) {
        // Key just created — set expiry
        await this.redis!.pexpire(key, this.windowMs);
      }

      if (count > maxRequests) {
        const retryMs = ttl > 0 ? ttl : this.windowMs;
        throw new HttpException(
          { statusCode: 429, code: "RATE_LIMIT_EXCEEDED", message: "Too many requests. Please slow down.", retryAfterMs: retryMs },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      return true;
    } catch (err) {
      if (err instanceof HttpException) throw err;
      // Redis error mid-request — fall through to in-memory
      this.redisOk = false;
      return this.checkFallback(key, maxRequests);
    }
  }

  private checkFallback(key: string, maxRequests: number): boolean {
    const now = Date.now();
    if (this.fallback.size >= this.maxFallbackSize) this.fallback.clear();

    const rec = this.fallback.get(key);
    if (!rec || now > rec.resetAt) {
      this.fallback.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }
    if (rec.count >= maxRequests) {
      throw new HttpException(
        { statusCode: 429, code: "RATE_LIMIT_EXCEEDED", message: "Too many requests. Please slow down.", retryAfterMs: rec.resetAt - now },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    rec.count++;
    return true;
  }

  async onModuleDestroy() {
    clearInterval(this.cleanupTimer);
    await this.redis?.quit().catch(() => {});
  }
}
