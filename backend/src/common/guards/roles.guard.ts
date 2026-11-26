import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { UserRole } from "@prisma/client";
import { AuditService } from "../../audit/audit.module";
import type { AuthenticatedPrincipal } from "../decorators/auth-user.decorator";
import { ROLES_KEY } from "../decorators/roles.decorator";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const req = context.switchToHttp().getRequest<{
      user?: AuthenticatedPrincipal;
      ip?: string;
      path?: string;
    }>();
    const user = req.user;

    if (!user || !requiredRoles.includes(user.role)) {
      await this.audit.record({
        actorUserId: user?.userId,
        actorRole: user?.role,
        action: "ROLE_AUTHORIZATION_CHECK",
        resourceType: "ROUTE",
        resourceId: req.path,
        outcome: "DENIED",
        ipAddress: req.ip,
      });
      throw new ForbiddenException("Insufficient role permissions.");
    }

    return true;
  }
}
