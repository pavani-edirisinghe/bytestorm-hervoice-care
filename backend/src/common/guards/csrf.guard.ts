import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from "@nestjs/common";
import type { Request } from "express";
import { CryptoService } from "../crypto/crypto.service";
import type { AuthenticatedPrincipal } from "../decorators/auth-user.decorator";
import { CSRF_COOKIE_NAME } from "./session-auth.guard";

const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(@Inject(CryptoService) private readonly crypto: CryptoService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<
      Request & { user?: AuthenticatedPrincipal }
    >();
    if (!UNSAFE_METHODS.has(req.method.toUpperCase())) {
      return true;
    }

    const headerToken = req.header("x-csrf-token");
    const cookieToken = req.cookies?.[CSRF_COOKIE_NAME] as string | undefined;

    if (!headerToken || !cookieToken) {
      throw new ForbiddenException("Missing CSRF protection token.");
    }

    const headerHash = this.crypto.hmacHash(headerToken);
    const cookieHash = this.crypto.hmacHash(cookieToken);

    if (!this.crypto.timingSafeEqualHex(headerHash, cookieHash)) {
      throw new ForbiddenException("Invalid CSRF token.");
    }

    if (
      req.user &&
      !this.crypto.timingSafeEqualHex(headerHash, req.user.csrfTokenHash)
    ) {
      throw new ForbiddenException("CSRF token does not match active session.");
    }

    return true;
  }
}
