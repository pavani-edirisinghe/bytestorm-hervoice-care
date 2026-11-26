import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request } from "express";
import { PrismaService } from "../../prisma/prisma.service";
import { CryptoService } from "../crypto/crypto.service";
import type { AuthenticatedPrincipal } from "../decorators/auth-user.decorator";

export const SESSION_COOKIE_NAME = "hervoice_sid";
export const CSRF_COOKIE_NAME = "hervoice_csrf";

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(CryptoService) private readonly crypto: CryptoService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<
      Request & { user?: AuthenticatedPrincipal }
    >();
    const rawSessionToken = req.cookies?.[SESSION_COOKIE_NAME] as
      | string
      | undefined;

    if (!rawSessionToken) {
      throw new UnauthorizedException("Authentication session required.");
    }

    const tokenHash = this.crypto.hmacHash(rawSessionToken);
    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            patientProfile: { select: { id: true } },
            doctorProfile: { select: { id: true } },
            clinicAdminProfile: { select: { id: true, clinicId: true } },
          },
        },
      },
    });

    if (
      !session ||
      session.revokedAt !== null ||
      session.expiresAt.getTime() <= Date.now()
    ) {
      throw new UnauthorizedException("Session expired or invalid.");
    }

    if (session.user.status !== "ACTIVE") {
      throw new UnauthorizedException("Account is not active.");
    }

    req.user = {
      sessionId: session.id,
      userId: session.user.id,
      email: session.user.email,
      phone: session.user.phone,
      role: session.user.role,
      patientProfileId: session.user.patientProfile?.id,
      doctorProfileId: session.user.doctorProfile?.id,
      clinicAdminProfileId: session.user.clinicAdminProfile?.id,
      adminClinicId: session.user.clinicAdminProfile?.clinicId,
      csrfTokenHash: session.csrfTokenHash,
    };

    return true;
  }
}
