import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from "@nestjs/common";
import { ServiceAuthenticator } from "./service-auth";

/**
 * M2 -- InternalAuthGuard
 *
 * Apply to any endpoint that must only be reached by the api-gateway,
 * not by external callers who happen to know the internal network address.
 *
 * Usage:
 *   @UseGuards(InternalAuthGuard)
 *   @Get('some/internal/route')
 *
 * Requires INTERNAL_SERVICE_SECRET env var on the downstream service.
 * When the env var is unset (local dev with no secret configured) the guard
 * passes through so development is not blocked -- set the var in all other envs.
 */
@Injectable()
export class InternalAuthGuard implements CanActivate {
  private readonly secret = process.env.INTERNAL_SERVICE_SECRET ?? "";

  canActivate(context: ExecutionContext): boolean {
    // If no secret is configured (local dev), skip the check.
    if (!this.secret) return true;

    const request = context.switchToHttp().getRequest<{ headers: Record<string, string> }>();
    const token = request.headers["x-internal-token"];

    if (!token) {
      throw new ForbiddenException("Missing internal service token");
    }

    const valid = ServiceAuthenticator.verifyServiceToken(token, this.secret);
    if (!valid) {
      throw new ForbiddenException("Invalid or expired internal service token");
    }

    return true;
  }
}
