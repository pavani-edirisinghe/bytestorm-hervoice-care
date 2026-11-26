import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
  ValidationPipe,
} from "@nestjs/common";
import { UserRole } from "@prisma/client";
import type { Request } from "express";
import { CreateDoctorInvitationDto } from "../auth/dto/auth.dto";
import {
  CurrentUser,
  type AuthenticatedPrincipal,
} from "../common/decorators/auth-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { CsrfGuard } from "../common/guards/csrf.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { SessionAuthGuard } from "../common/guards/session-auth.guard";
import { AdminService } from "./admin.service";
import {
  UpdateAdminPreferenceDto,
  UpdateDoctorMembershipStatusDto,
} from "./dto/admin.dto";

@UseGuards(SessionAuthGuard, RolesGuard, CsrfGuard)
@Roles(UserRole.CLINIC_ADMIN)
@Controller("admin")
export class AdminController {
  constructor(
    @Inject(AdminService) private readonly adminService: AdminService,
  ) {}

  @Get("clinic/overview")
  async getOverview(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.adminService.getOverview(user);
  }

  @Patch("me/preferences")
  async updatePreferences(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: UpdateAdminPreferenceDto,
      }),
    )
    dto: UpdateAdminPreferenceDto,
    @Req() req: Request,
  ) {
    return this.adminService.updatePreferences(user, dto, req.ip);
  }

  @Get("doctors")
  async listDoctors(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.adminService.listDoctors(user);
  }

  @Patch("doctors/:membershipId/status")
  async updateDoctorStatus(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("membershipId") membershipId: string,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: UpdateDoctorMembershipStatusDto,
      }),
    )
    dto: UpdateDoctorMembershipStatusDto,
    @Req() req: Request,
  ) {
    return this.adminService.updateDoctorMembershipStatus(
      user,
      membershipId,
      dto,
      req.ip,
    );
  }

  @Get("invitations")
  async listInvitations(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.adminService.listInvitations(user);
  }

  @Post("invitations")
  async createInvitation(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: CreateDoctorInvitationDto,
      }),
    )
    dto: CreateDoctorInvitationDto,
    @Req() req: Request,
  ) {
    return this.adminService.createInvitation(user, dto, {
      ipAddress: req.ip,
      userAgent: req.header("user-agent"),
    });
  }

  @Post("invitations/:invitationId/resend")
  @HttpCode(HttpStatus.OK)
  async resendInvitation(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("invitationId") invitationId: string,
    @Req() req: Request,
  ) {
    return this.adminService.resendInvitation(user, invitationId, req.ip);
  }

  @Post("invitations/:invitationId/revoke")
  @HttpCode(HttpStatus.OK)
  async revokeInvitation(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("invitationId") invitationId: string,
    @Req() req: Request,
  ) {
    return this.adminService.revokeInvitation(user, invitationId, req.ip);
  }

  @Get("dev-emails")
  async listDevEmails(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.adminService.listDevEmails(user);
  }
}
