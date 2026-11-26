import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { UserRole } from "@prisma/client";

export interface AuthenticatedPrincipal {
  sessionId: string;
  userId: string;
  email: string | null;
  phone: string | null;
  role: UserRole;
  patientProfileId?: string;
  doctorProfileId?: string;
  clinicAdminProfileId?: string;
  adminClinicId?: string;
  csrfTokenHash: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedPrincipal => {
    const request = ctx
      .switchToHttp()
      .getRequest<{ user: AuthenticatedPrincipal }>();
    return request.user;
  },
);
