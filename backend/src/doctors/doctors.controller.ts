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
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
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
import { DoctorsService } from "./doctors.service";
import {
  RedeemVisitPassDto,
  UpdateDoctorPreferenceDto,
} from "./dto/doctors.dto";

@UseGuards(SessionAuthGuard, RolesGuard, CsrfGuard)
@Roles(UserRole.DOCTOR)
@Controller("doctors")
export class DoctorsController {
  constructor(
    @Inject(DoctorsService) private readonly doctorsService: DoctorsService,
  ) {}

  @Get("me")
  async getMe(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.doctorsService.getMyProfile(user);
  }

  @Patch("me/preferences")
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      expectedType: UpdateDoctorPreferenceDto,
    }),
  )
  async updatePreferences(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body() dto: UpdateDoctorPreferenceDto,
    @Req() req: Request,
  ) {
    return this.doctorsService.updatePreferences(user, dto, req.ip);
  }

  @Get("me/appointments")
  async getAppointments(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.doctorsService.getAuthorizedAppointments(user);
  }

  @Get("me/appointments/:appointmentId/approved-summary")
  async getApprovedSummary(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Req() req: Request,
  ) {
    return this.doctorsService.getApprovedAppointmentSummary(
      user,
      appointmentId,
      req.ip,
    );
  }

  @Post("me/appointments/:appointmentId/request-more-info")
  @HttpCode(HttpStatus.OK)
  async requestMoreInfo(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Req() req: Request,
  ) {
    return this.doctorsService.requestMoreInformation(
      user,
      appointmentId,
      req.ip,
    );
  }

  @Post("me/visit-pass/redeem")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      expectedType: RedeemVisitPassDto,
    }),
  )
  async redeemVisitPass(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body() dto: RedeemVisitPassDto,
    @Req() req: Request,
  ) {
    return this.doctorsService.redeemVisitPass(user, dto, req.ip);
  }

  @Get("me/patients/:patientId")
  async getAuthorizedPatient(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("patientId") patientId: string,
    @Req() req: Request,
  ) {
    return this.doctorsService.getAuthorizedPatientRecord(
      user,
      patientId,
      req.ip,
    );
  }
}
