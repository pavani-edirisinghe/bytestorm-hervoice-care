import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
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
  RespondExamCommunicationDto,
  SaveCarePlanDto,
  SendConsultationMessageDto,
  StartShowMeSessionDto,
  SubmitSafetyAnswerDto,
  SubmitShowMeResponseDto,
  TriggerExamCommunicationDto,
  UpdatePatientCarePreferencesDto,
  UpdatePrivateMomentStageDto,
  UpdateShowMeStatusDto,
} from "./consultations.dto";
import { ConsultationsService } from "./consultations.service";

@UseGuards(SessionAuthGuard, RolesGuard, CsrfGuard)
@Controller("consultations")
export class ConsultationsController {
  constructor(
    @Inject(ConsultationsService)
    private readonly consultationsService: ConsultationsService,
  ) {}

  /* ── Private Moment Alerts (Doctor Inbox) ───────────────────────────────── */

  @Roles(UserRole.DOCTOR)
  @Get("doctor/private-moments")
  async listDoctorPrivateMoments(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.consultationsService.listDoctorPrivateMomentAlerts(user);
  }

  /* ── Private Moment Per Appointment ─────────────────────────────────────── */

  @Roles(UserRole.PATIENT, UserRole.DOCTOR)
  @Get(":appointmentId/private-moments")
  async getPrivateMoment(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Req() req: Request,
  ) {
    return this.consultationsService.getAppointmentPrivateMoment(
      user,
      appointmentId,
      req.ip,
    );
  }

  @Roles(UserRole.PATIENT)
  @Post(":appointmentId/private-moments")
  async requestPrivateMoment(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Req() req: Request,
  ) {
    return this.consultationsService.requestPrivateMoment(
      user,
      appointmentId,
      req.ip,
    );
  }

  @Roles(UserRole.DOCTOR)
  @Patch(":appointmentId/private-moments/:requestId")
  async updatePrivateMomentStage(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Param("requestId") requestId: string,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: UpdatePrivateMomentStageDto,
      }),
    )
    dto: UpdatePrivateMomentStageDto,
    @Req() req: Request,
  ) {
    return this.consultationsService.updatePrivateMomentStage(
      user,
      appointmentId,
      requestId,
      dto,
      req.ip,
    );
  }

  @Roles(UserRole.PATIENT)
  @Patch(":appointmentId/private-moments/:requestId/safety")
  async submitSafetyAnswer(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Param("requestId") requestId: string,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: SubmitSafetyAnswerDto,
      }),
    )
    dto: SubmitSafetyAnswerDto,
    @Req() req: Request,
  ) {
    return this.consultationsService.submitSafetyAnswer(
      user,
      appointmentId,
      requestId,
      dto,
      req.ip,
    );
  }

  /* ── Patient–Doctor Messaging ───────────────────────────────────────────── */

  @Roles(UserRole.PATIENT, UserRole.DOCTOR)
  @Get(":appointmentId/messages")
  async listMessages(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Query("markRead") markRead?: string,
    @Req() req?: Request,
  ) {
    return this.consultationsService.listMessages(
      user,
      appointmentId,
      markRead === "true",
      req?.ip,
    );
  }

  @Roles(UserRole.PATIENT, UserRole.DOCTOR)
  @Post(":appointmentId/messages")
  async sendMessage(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: SendConsultationMessageDto,
      }),
    )
    dto: SendConsultationMessageDto,
    @Req() req: Request,
  ) {
    return this.consultationsService.sendMessage(
      user,
      appointmentId,
      dto,
      req.ip,
    );
  }

  @Roles(UserRole.PATIENT)
  @Delete(":appointmentId/messages")
  async redactMessages(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Req() req: Request,
  ) {
    return this.consultationsService.redactMyVisitMessages(
      user,
      appointmentId,
      req.ip,
    );
  }

  /* ── Examination Communication (YES / WAIT / STOP — NOT medical consent) ─── */

  @Roles(UserRole.PATIENT, UserRole.DOCTOR)
  @Get(":appointmentId/exam-communication")
  async getExamCommunication(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Req() req: Request,
  ) {
    return this.consultationsService.getExamCommunicationState(
      user,
      appointmentId,
      req.ip,
    );
  }

  @Roles(UserRole.DOCTOR)
  @Post(":appointmentId/exam-communication/prompt")
  async triggerExamPrompt(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: TriggerExamCommunicationDto,
      }),
    )
    dto: TriggerExamCommunicationDto,
    @Req() req: Request,
  ) {
    return this.consultationsService.triggerExamPrompt(
      user,
      appointmentId,
      dto,
      req.ip,
    );
  }

  @Roles(UserRole.PATIENT)
  @Post(":appointmentId/exam-communication/respond")
  @HttpCode(HttpStatus.OK)
  async respondExamPrompt(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: RespondExamCommunicationDto,
      }),
    )
    dto: RespondExamCommunicationDto,
    @Req() req: Request,
  ) {
    return this.consultationsService.respondExamPrompt(
      user,
      appointmentId,
      dto,
      req.ip,
    );
  }

  /* ── Show-Me Check (Understanding Verification — NOT medical consent) ───── */

  @Roles(UserRole.PATIENT, UserRole.DOCTOR)
  @Get(":appointmentId/show-me")
  async getShowMeState(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Req() req: Request,
  ) {
    return this.consultationsService.getShowMeState(
      user,
      appointmentId,
      req.ip,
    );
  }

  @Roles(UserRole.DOCTOR)
  @Post(":appointmentId/show-me/sessions")
  async startShowMeSession(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: StartShowMeSessionDto,
      }),
    )
    dto: StartShowMeSessionDto,
    @Req() req: Request,
  ) {
    return this.consultationsService.startShowMeSession(
      user,
      appointmentId,
      dto,
      req.ip,
    );
  }

  @Roles(UserRole.PATIENT)
  @Post(":appointmentId/show-me/responses")
  async submitShowMeResponse(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: SubmitShowMeResponseDto,
      }),
    )
    dto: SubmitShowMeResponseDto,
    @Req() req: Request,
  ) {
    return this.consultationsService.submitShowMeResponse(
      user,
      appointmentId,
      dto,
      req.ip,
    );
  }

  @Roles(UserRole.DOCTOR)
  @Patch(":appointmentId/show-me/sessions/:sessionId")
  async updateShowMeStatus(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Param("sessionId") sessionId: string,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: UpdateShowMeStatusDto,
      }),
    )
    dto: UpdateShowMeStatusDto,
    @Req() req: Request,
  ) {
    return this.consultationsService.updateShowMeStatus(
      user,
      appointmentId,
      sessionId,
      dto,
      req.ip,
    );
  }

  /* ── Care Plan & Visit Summary ──────────────────────────────────────────── */

  @Roles(UserRole.PATIENT, UserRole.DOCTOR)
  @Get(":appointmentId/care-plan")
  async getCarePlan(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Req() req: Request,
  ) {
    return this.consultationsService.getCarePlan(user, appointmentId, req.ip);
  }

  @Roles(UserRole.DOCTOR)
  @Put(":appointmentId/care-plan")
  async saveCarePlan(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: SaveCarePlanDto,
      }),
    )
    dto: SaveCarePlanDto,
    @Req() req: Request,
  ) {
    return this.consultationsService.saveCarePlan(
      user,
      appointmentId,
      dto,
      req.ip,
    );
  }

  @Roles(UserRole.PATIENT)
  @Patch(":appointmentId/care-plan/patient-preferences")
  async updatePatientCarePreferences(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        expectedType: UpdatePatientCarePreferencesDto,
      }),
    )
    dto: UpdatePatientCarePreferencesDto,
    @Req() req: Request,
  ) {
    return this.consultationsService.updatePatientCarePreferences(
      user,
      appointmentId,
      dto,
      req.ip,
    );
  }

  /* ── Session Closure ────────────────────────────────────────────────────── */

  @Roles(UserRole.DOCTOR)
  @Post(":appointmentId/close")
  @HttpCode(HttpStatus.OK)
  async closeConsultation(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Req() req: Request,
  ) {
    return this.consultationsService.closeConsultation(
      user,
      appointmentId,
      req.ip,
    );
  }

  @Roles(UserRole.PATIENT, UserRole.DOCTOR)
  @Get(":appointmentId/closure-summary")
  async getClosureSummary(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param("appointmentId") appointmentId: string,
    @Req() req: Request,
  ) {
    return this.consultationsService.getSessionClosureSummary(
      user,
      appointmentId,
      req.ip,
    );
  }
}
