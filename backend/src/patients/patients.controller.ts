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
  Put,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import { UserRole } from "@prisma/client";
import type { Request } from "express";
import {
  CurrentUser,
  type AuthenticatedPrincipal,
} from "../common/decorators/auth-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { CsrfGuard } from "../common/guards/csrf.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { SessionAuthGuard } from "../common/guards/session-auth.guard";
import {
  CreateVisitPassDto,
  UpdateCommunicationPreferenceDto,
  UpdateHealthCardDto,
  UpdatePatientProfileDto,
  UpdatePrivateNotesDto,
  UpdateSharingPermissionDto,
} from "./dto/patients.dto";
import { PatientsService } from "./patients.service";

@UseGuards(SessionAuthGuard, RolesGuard, CsrfGuard)
@Roles(UserRole.PATIENT)
@Controller("patients")
export class PatientsController {
  constructor(
    @Inject(PatientsService) private readonly patientsService: PatientsService,
  ) {}

  @Get("me")
  async getMe(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.patientsService.getMyProfile(user);
  }

  @Patch("me")
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      expectedType: UpdatePatientProfileDto,
    }),
  )
  async updateMe(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body() dto: UpdatePatientProfileDto,
    @Req() req: Request,
  ) {
    return this.patientsService.updateMyProfile(user, dto, req.ip);
  }

  @Patch("me/preferences")
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      expectedType: UpdateCommunicationPreferenceDto,
    }),
  )
  async updatePreferences(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body() dto: UpdateCommunicationPreferenceDto,
    @Req() req: Request,
  ) {
    return this.patientsService.updateMyPreferences(user, dto, req.ip);
  }

  @Get("me/health-card")
  async getHealthCard(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.patientsService.getMyHealthCard(user);
  }

  @Patch("me/health-card")
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      expectedType: UpdateHealthCardDto,
    }),
  )
  async updateHealthCard(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body() dto: UpdateHealthCardDto,
    @Req() req: Request,
  ) {
    return this.patientsService.updateMyHealthCard(user, dto, req.ip);
  }

  @Patch("me/private-notes")
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      expectedType: UpdatePrivateNotesDto,
    }),
  )
  async updatePrivateNotes(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body() dto: UpdatePrivateNotesDto,
    @Req() req: Request,
  ) {
    return this.patientsService.updateMyPrivateNotes(user, dto, req.ip);
  }

  @Get("me/appointments")
  async getAppointments(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.patientsService.getMyAppointments(user);
  }

  @Get("me/appointments/:appointmentId/sharing")
  async getAppointmentSharing(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
  ) {
    return this.patientsService.getAppointmentSharingState(user, appointmentId);
  }

  @Put("me/appointments/:appointmentId/sharing")
  async updateAppointmentSharing(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: UpdateSharingPermissionDto,
      }),
    )
    dto: UpdateSharingPermissionDto,
    @Req() req: Request,
  ) {
    return this.patientsService.updateAppointmentSharing(
      user,
      appointmentId,
      dto,
      req.ip,
    );
  }

  @Post("me/appointments/:appointmentId/visit-pass")
  async createVisitPass(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: CreateVisitPassDto,
      }),
    )
    dto: CreateVisitPassDto,
    @Req() req: Request,
  ) {
    return this.patientsService.createVisitPass(user, appointmentId, dto, req.ip);
  }

  @Post("me/appointments/:appointmentId/sharing/revoke")
  @HttpCode(HttpStatus.OK)
  async revokeAppointmentSharing(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Req() req: Request,
  ) {
    return this.patientsService.revokeAppointmentSharing(
      user,
      appointmentId,
      req.ip,
    );
  }

  @Get(":id")
  async getPatientById(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("id") id: string,
    @Req() req: Request,
  ) {
    return this.patientsService.getByIdChecked(user, id, req.ip);
  }
}
