import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from "@nestjs/common";
import { ServiceAuthenticator } from "@nukkadnow/security";

/**
 * M2 -- InternalAuthGuard (merchant-service)
 * Rejects any call that does not carry a valid HMAC token from the api-gateway.
 * Set INTERNAL_SERVICE_SECRET in .env (same value as in the gateway).
 * When the env var is unset (local dev) the guard passes through.
 */
@Injectable()
export class InternalAuthGuard implements CanActivate {
  private readonly secret = process.env.INTERNAL_SERVICE_SECRET ?? "";

  canActivate(context: ExecutionContext): boolean {
    if (!this.secret) return true; // local dev: no secret configured
    const req = context.switchToHttp().getRequest<{ headers: Record<string, string> }>();
    const token = req.headers["x-internal-token"];
    if (!token || !ServiceAuthenticator.verifyServiceToken(token, this.secret)) {
      throw new ForbiddenException("Missing or invalid internal service token");
    }
    return true;
  }
}
