import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { UserRole } from "@prisma/client";
import { AuditService } from "../audit/audit.module";
import type { AuthenticatedPrincipal } from "../common/decorators/auth-user.decorator";
import { PrismaService } from "../prisma/prisma.service";
import type {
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
import { ConsultationsGateway } from "./consultations.gateway";

interface AuthorizeOptions {
  allowCompleted?: boolean;
  denyDoctorWhenCompleted?: boolean;
  requiredRole?: UserRole;
  denyAuditAction?: string;
}

@Injectable()
export class ConsultationsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(ConsultationsGateway)
    private readonly gateway: ConsultationsGateway,
  ) {}

  private async authorizeParticipant(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    options: AuthorizeOptions = {},
    ipAddress?: string,
  ) {
    if (options.requiredRole && principal.role !== options.requiredRole) {
      throw new ForbiddenException({
        message: "Insufficient role for this consultation action.",
        reason: "ROLE_FORBIDDEN",
      });
    }

    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        clinic: { select: { id: true, code: true, name: true, city: true } },
        patient: {
          select: {
            id: true,
            userId: true,
            fullName: true,
            displayName: true,
          },
        },
        doctor: {
          select: {
            id: true,
            userId: true,
            fullName: true,
            specialty: true,
          },
        },
      },
    });

    if (!appointment) {
      throw new NotFoundException("Appointment not found.");
    }

    let isAuthorized = false;
    if (principal.role === UserRole.PATIENT) {
      isAuthorized = Boolean(
        principal.patientProfileId &&
          appointment.patientId === principal.patientProfileId,
      );
    } else if (
      principal.role === UserRole.DOCTOR &&
      principal.doctorProfileId &&
      appointment.doctorId === principal.doctorProfileId
    ) {
      const membership = await this.prisma.clinicMembership.findFirst({
        where: {
          doctorId: principal.doctorProfileId,
          clinicId: appointment.clinicId,
          isActive: true,
        },
        select: { id: true },
      });
      isAuthorized = Boolean(membership);
    }

    if (!isAuthorized) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: options.denyAuditAction ?? "CONSULTATION_ACCESS_DENIED",
        resourceType: "APPOINTMENT",
        resourceId: appointment.id,
        clinicId: appointment.clinicId,
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException({
        message: "You are not authorized to access this consultation.",
        reason: "UNAUTHORIZED_CONSULTATION",
      });
    }

    const isClosed =
      appointment.status === "COMPLETED" || appointment.status === "CANCELLED";

    if (
      isClosed &&
      (!options.allowCompleted ||
        (options.denyDoctorWhenCompleted && principal.role === UserRole.DOCTOR))
    ) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "CONSULTATION_ACCESS_AFTER_CLOSE_DENIED",
        resourceType: "APPOINTMENT",
        resourceId: appointment.id,
        clinicId: appointment.clinicId,
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException({
        message: "This consultation session has already ended.",
        reason: "SESSION_CLOSED",
      });
    }

    return appointment;
  }

  /* ────────────────────────────────────────────────────────────────────────────
   * STEP 2: Real Private Moment Requests
   * Notifications never expose sensitive reasons or answers.
   * ────────────────────────────────────────────────────────────────────────── */

  async listDoctorPrivateMomentAlerts(principal: AuthenticatedPrincipal) {
    if (principal.role !== UserRole.DOCTOR || !principal.doctorProfileId) {
      throw new ForbiddenException("Doctor profile required.");
    }

    const memberships = await this.prisma.clinicMembership.findMany({
      where: { doctorId: principal.doctorProfileId, isActive: true },
      select: { clinicId: true },
    });
    const clinicIds = memberships.map((m) => m.clinicId);
    if (clinicIds.length === 0) return [];

    const items = await this.prisma.privateMomentRequest.findMany({
      where: {
        doctorId: principal.doctorProfileId,
        stage: { in: ["REQUESTED", "ARRANGING", "ALONE"] },
        appointment: {
          clinicId: { in: clinicIds },
          status: { notIn: ["COMPLETED", "CANCELLED"] },
        },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        appointmentId: true,
        stage: true,
        acknowledgedAt: true,
        createdAt: true,
        appointment: { select: { visitCode: true } },
        patient: { select: { displayName: true } },
      },
    });

    // Strict minimization: notifications only include safe status metadata
    return items.map((item) => ({
      id: item.id,
      appointmentId: item.appointmentId,
      visitCode: item.appointment.visitCode,
      patientDisplayName: item.patient.displayName,
      stage: item.stage,
      statusLabel:
        item.stage === "REQUESTED"
          ? "PENDING"
          : item.stage === "ARRANGING"
            ? "ACKNOWLEDGED"
            : "ALONE",
      requestedAt: item.createdAt,
      acknowledgedAt: item.acknowledgedAt,
    }));
  }

  async getAppointmentPrivateMoment(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: true, denyDoctorWhenCompleted: false },
      ipAddress,
    );

    const request = await this.prisma.privateMomentRequest.findFirst({
      where: { appointmentId: appointment.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        appointmentId: true,
        stage: true,
        safetyAnswer: true,
        acknowledgedAt: true,
        completedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!request) {
      return { request: null };
    }

    const canRevealSafetyAnswer =
      principal.role === UserRole.PATIENT || request.stage === "ALONE";

    return {
      request: {
        id: request.id,
        appointmentId: request.appointmentId,
        stage: request.stage,
        safetyAnswer: canRevealSafetyAnswer ? request.safetyAnswer : null,
        acknowledgedAt: request.acknowledgedAt,
        completedAt: request.completedAt,
        createdAt: request.createdAt,
      },
    };
  }

  async requestPrivateMoment(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: false, requiredRole: UserRole.PATIENT },
      ipAddress,
    );

    const existingOpen = await this.prisma.privateMomentRequest.findFirst({
      where: {
        appointmentId: appointment.id,
        stage: { in: ["REQUESTED", "ARRANGING", "ALONE"] },
      },
      orderBy: { createdAt: "desc" },
    });

    const created =
      existingOpen ??
      (await this.prisma.privateMomentRequest.create({
        data: {
          appointmentId: appointment.id,
          patientId: appointment.patientId,
          doctorId: appointment.doctorId,
          stage: "REQUESTED",
        },
      }));

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "PRIVATE_MOMENT_REQUESTED",
      resourceType: "PRIVATE_MOMENT_REQUEST",
      resourceId: created.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      ipAddress,
    });

    // Safe event payload (no sensitive content in real-time alert)
    this.gateway.emitToAppointment(appointment.id, "private_moment.updated", {
      id: created.id,
      stage: created.stage,
      createdAt: created.createdAt,
    });

    return {
      id: created.id,
      appointmentId: created.appointmentId,
      stage: created.stage,
      createdAt: created.createdAt,
    };
  }

  async updatePrivateMomentStage(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    requestId: string,
    dto: UpdatePrivateMomentStageDto,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: false, requiredRole: UserRole.DOCTOR },
      ipAddress,
    );

    const existing = await this.prisma.privateMomentRequest.findFirst({
      where: { id: requestId, appointmentId: appointment.id },
    });
    if (!existing) {
      throw new NotFoundException("Private Moment request not found.");
    }

    const now = new Date();
    const updated = await this.prisma.privateMomentRequest.update({
      where: { id: existing.id },
      data: {
        stage: dto.stage,
        acknowledgedAt: existing.acknowledgedAt ?? now,
        ...(dto.stage === "COMPLETED" ? { completedAt: now } : {}),
      },
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: `PRIVATE_MOMENT_${dto.stage}`,
      resourceType: "PRIVATE_MOMENT_REQUEST",
      resourceId: updated.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      ipAddress,
    });

    this.gateway.emitToAppointment(appointment.id, "private_moment.updated", {
      id: updated.id,
      stage: updated.stage,
      acknowledgedAt: updated.acknowledgedAt,
      completedAt: updated.completedAt,
    });

    return {
      id: updated.id,
      appointmentId: updated.appointmentId,
      stage: updated.stage,
      acknowledgedAt: updated.acknowledgedAt,
      completedAt: updated.completedAt,
    };
  }

  async submitSafetyAnswer(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    requestId: string,
    dto: SubmitSafetyAnswerDto,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: false, requiredRole: UserRole.PATIENT },
      ipAddress,
    );

    const existing = await this.prisma.privateMomentRequest.findFirst({
      where: { id: requestId, appointmentId: appointment.id },
    });
    if (!existing) {
      throw new NotFoundException("Private Moment request not found.");
    }

    const updated = await this.prisma.privateMomentRequest.update({
      where: { id: existing.id },
      data: { safetyAnswer: dto.safetyAnswer },
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "PRIVATE_MOMENT_SAFETY_RECORDED",
      resourceType: "PRIVATE_MOMENT_REQUEST",
      resourceId: updated.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      ipAddress,
    });

    // Notify room that safety state updated without embedding sensitive answer in WS notification
    this.gateway.emitToAppointment(appointment.id, "private_moment.updated", {
      id: updated.id,
      stage: updated.stage,
      hasSafetyResponse: true,
    });

    return {
      id: updated.id,
      stage: updated.stage,
      saved: true,
    };
  }

  /* ────────────────────────────────────────────────────────────────────────────
   * STEP 3: Real Patient–Doctor Messaging
   * Original clinical/patient wording preserved verbatim; audit logs never log body.
   * ────────────────────────────────────────────────────────────────────────── */

  async listMessages(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    markRead = false,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      {
        allowCompleted: true,
        denyDoctorWhenCompleted: true,
        denyAuditAction: "DOCTOR_READ_MESSAGES_DENIED",
      },
      ipAddress,
    );

    const otherSenderRole =
      principal.role === UserRole.DOCTOR ? "PATIENT" : "DOCTOR";
    if (markRead && appointment.status !== "COMPLETED") {
      await this.prisma.consultationMessage.updateMany({
        where: {
          appointmentId: appointment.id,
          senderRole: otherSenderRole,
          readAt: null,
        },
        data: { readAt: new Date() },
      });
    }

    const messages = await this.prisma.consultationMessage.findMany({
      where: { appointmentId: appointment.id },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        appointmentId: true,
        senderRole: true,
        content: true,
        cardCode: true,
        isQuickReply: true,
        deliveredAt: true,
        readAt: true,
        createdAt: true,
      },
    });

    return {
      appointmentId: appointment.id,
      status: appointment.status,
      retentionPolicyDays: appointment.retentionPolicyDays,
      messages: messages.map((m) => ({
        ...m,
        senderLabel:
          m.senderRole === "DOCTOR"
            ? appointment.doctor.fullName
            : appointment.patient.displayName,
        deliveryStatus: m.readAt ? "READ" : "DELIVERED",
      })),
    };
  }

  async sendMessage(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    dto: SendConsultationMessageDto,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: false },
      ipAddress,
    );

    const trimmedContent = dto.content.trim();
    if (!trimmedContent) {
      throw new ForbiddenException("Message cannot be empty.");
    }

    const senderRole =
      principal.role === UserRole.DOCTOR ? "DOCTOR" : "PATIENT";
    const now = new Date();

    const created = await this.prisma.$transaction(async (tx) => {
      if (
        appointment.status === "SCHEDULED" ||
        appointment.status === "CHECKED_IN" ||
        appointment.status === "WAITING"
      ) {
        await tx.appointment.update({
          where: { id: appointment.id },
          data: {
            status: "IN_CONSULTATION",
            consultationStartedAt: appointment.consultationStartedAt ?? now,
          },
        });
      }

      return tx.consultationMessage.create({
        data: {
          appointmentId: appointment.id,
          senderUserId: principal.userId,
          senderRole,
          content: trimmedContent,
          cardCode: dto.cardCode ?? null,
          isQuickReply: Boolean(dto.isQuickReply),
          deliveredAt: now,
        },
        select: {
          id: true,
          appointmentId: true,
          senderRole: true,
          content: true,
          cardCode: true,
          isQuickReply: true,
          deliveredAt: true,
          readAt: true,
          createdAt: true,
        },
      });
    });

    const formatted = {
      ...created,
      senderLabel:
        senderRole === "DOCTOR"
          ? appointment.doctor.fullName
          : appointment.patient.displayName,
      deliveryStatus: "DELIVERED" as const,
    };

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "CONSULTATION_MESSAGE_SENT",
      resourceType: "CONSULTATION_MESSAGE",
      resourceId: created.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      metadata: {
        senderRole,
        hasCardCode: Boolean(created.cardCode),
        isQuickReply: created.isQuickReply,
      },
      ipAddress,
    });

    this.gateway.emitToAppointment(appointment.id, "message.created", formatted);
    return formatted;
  }

  async redactMyVisitMessages(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: true, requiredRole: UserRole.PATIENT },
      ipAddress,
    );

    const deleted = await this.prisma.consultationMessage.deleteMany({
      where: { appointmentId: appointment.id },
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "PATIENT_REDACTED_VISIT_MESSAGES",
      resourceType: "APPOINTMENT",
      resourceId: appointment.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      metadata: { count: deleted.count },
      ipAddress,
    });

    return { deletedCount: deleted.count };
  }

  /* ────────────────────────────────────────────────────────────────────────────
   * STEP 4: Examination Communication (YES / WAIT / STOP — NOT medical consent)
   * ────────────────────────────────────────────────────────────────────────── */

  async getExamCommunicationState(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: true, denyDoctorWhenCompleted: true },
      ipAddress,
    );

    const latest = await this.prisma.examCommunicationEvent.findFirst({
      where: { appointmentId: appointment.id },
      orderBy: { createdAt: "desc" },
    });

    return {
      event: latest,
      isMedicalConsent: false,
      disclaimer:
        "Communication aid only (YES / WAIT / STOP). Not legally or clinically sufficient informed medical consent.",
    };
  }

  async triggerExamPrompt(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    dto: TriggerExamCommunicationDto,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: false, requiredRole: UserRole.DOCTOR },
      ipAddress,
    );

    const event = await this.prisma.examCommunicationEvent.create({
      data: {
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        promptCode: dto.promptCode ?? "GENTLE_ABDOMINAL_CHECK",
        status: "WAITING",
      },
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "EXAM_COMMUNICATION_PROMPT_SENT",
      resourceType: "EXAM_COMMUNICATION_EVENT",
      resourceId: event.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      metadata: { promptCode: event.promptCode, isMedicalConsent: false },
      ipAddress,
    });

    this.gateway.emitToAppointment(
      appointment.id,
      "exam_communication.updated",
      event,
    );

    return {
      event,
      isMedicalConsent: false,
    };
  }

  async respondExamPrompt(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    dto: RespondExamCommunicationDto,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: false, requiredRole: UserRole.PATIENT },
      ipAddress,
    );

    const now = new Date();
    const latestWaiting = await this.prisma.examCommunicationEvent.findFirst({
      where: { appointmentId: appointment.id },
      orderBy: { createdAt: "desc" },
    });

    const event = latestWaiting
      ? await this.prisma.examCommunicationEvent.update({
          where: { id: latestWaiting.id },
          data: { status: dto.status, respondedAt: now },
        })
      : await this.prisma.examCommunicationEvent.create({
          data: {
            appointmentId: appointment.id,
            patientId: appointment.patientId,
            doctorId: appointment.doctorId,
            promptCode: "GENTLE_ABDOMINAL_CHECK",
            status: dto.status,
            respondedAt: now,
          },
        });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: `EXAM_COMMUNICATION_${dto.status}`,
      resourceType: "EXAM_COMMUNICATION_EVENT",
      resourceId: event.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      metadata: { isMedicalConsent: false },
      ipAddress,
    });

    this.gateway.emitToAppointment(
      appointment.id,
      "exam_communication.updated",
      event,
    );

    return {
      event,
      isMedicalConsent: false,
    };
  }

  /* ────────────────────────────────────────────────────────────────────────────
   * STEP 5: Show-Me Check (Understanding verification — NOT medical consent)
   * ────────────────────────────────────────────────────────────────────────── */

  async getShowMeState(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: true, denyDoctorWhenCompleted: true },
      ipAddress,
    );

    const session = await this.prisma.showMeCheckSession.findFirst({
      where: { appointmentId: appointment.id },
      orderBy: { startedAt: "desc" },
      include: {
        responses: {
          orderBy: { respondedAt: "asc" },
        },
      },
    });

    return {
      session,
      isMedicalConsent: false,
    };
  }

  async startShowMeSession(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    dto: StartShowMeSessionDto,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: false, requiredRole: UserRole.DOCTOR },
      ipAddress,
    );

    const session = await this.prisma.showMeCheckSession.create({
      data: {
        appointmentId: appointment.id,
        doctorId: appointment.doctorId,
        patientId: appointment.patientId,
        topic: dto.topic,
        optionKeysJson: (dto.optionKeys ?? []) as unknown as object,
        status: "WAITING",
      },
      include: { responses: true },
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "SHOW_ME_SESSION_STARTED",
      resourceType: "SHOW_ME_CHECK_SESSION",
      resourceId: session.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      metadata: { topic: session.topic, isMedicalConsent: false },
      ipAddress,
    });

    this.gateway.emitToAppointment(appointment.id, "show_me.updated", session);

    return {
      session,
      isMedicalConsent: false,
    };
  }

  async submitShowMeResponse(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    dto: SubmitShowMeResponseDto,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: false, requiredRole: UserRole.PATIENT },
      ipAddress,
    );

    let session = dto.sessionId
      ? await this.prisma.showMeCheckSession.findFirst({
          where: { id: dto.sessionId, appointmentId: appointment.id },
        })
      : await this.prisma.showMeCheckSession.findFirst({
          where: { appointmentId: appointment.id },
          orderBy: { startedAt: "desc" },
        });

    if (!session) {
      session = await this.prisma.showMeCheckSession.create({
        data: {
          appointmentId: appointment.id,
          doctorId: appointment.doctorId,
          patientId: appointment.patientId,
          topic: "NEXT_VISIT",
          status: "WAITING",
        },
      });
    }

    const nextStatus = dto.clarificationShown
      ? "NOT_SURE"
      : dto.isCorrect
        ? dto.questionKey === "q2"
          ? "COMPLETED"
          : "MATCHED"
        : "WRONG";

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.showMeCheckResponse.create({
        data: {
          appointmentId: appointment.id,
          sessionId: session.id,
          patientId: appointment.patientId,
          questionKey: dto.questionKey,
          selectedChoice: dto.selectedChoice,
          isCorrect: dto.isCorrect,
          clarificationShown: Boolean(dto.clarificationShown),
        },
      });

      return tx.showMeCheckSession.update({
        where: { id: session.id },
        data: {
          status: nextStatus,
          ...(nextStatus === "COMPLETED" ? { completedAt: new Date() } : {}),
        },
        include: { responses: { orderBy: { respondedAt: "asc" } } },
      });
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "SHOW_ME_RESPONSE_RECORDED",
      resourceType: "SHOW_ME_CHECK_SESSION",
      resourceId: updated.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      metadata: {
        questionKey: dto.questionKey,
        status: updated.status,
        isMedicalConsent: false,
      },
      ipAddress,
    });

    this.gateway.emitToAppointment(appointment.id, "show_me.updated", updated);
    return {
      session: updated,
      isMedicalConsent: false,
    };
  }

  async updateShowMeStatus(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    sessionId: string,
    dto: UpdateShowMeStatusDto,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: false, requiredRole: UserRole.DOCTOR },
      ipAddress,
    );

    const existing = await this.prisma.showMeCheckSession.findFirst({
      where: { id: sessionId, appointmentId: appointment.id },
    });
    if (!existing) {
      throw new NotFoundException("Show-Me check session not found.");
    }

    const updated = await this.prisma.showMeCheckSession.update({
      where: { id: existing.id },
      data: {
        status: dto.status,
        ...(dto.reexplainSteps !== undefined
          ? { reexplainStepsJson: dto.reexplainSteps as unknown as object }
          : {}),
        ...(dto.status === "COMPLETED" ? { completedAt: new Date() } : {}),
      },
      include: { responses: { orderBy: { respondedAt: "asc" } } },
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: `SHOW_ME_DOCTOR_${dto.status}`,
      resourceType: "SHOW_ME_CHECK_SESSION",
      resourceId: updated.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      ipAddress,
    });

    this.gateway.emitToAppointment(appointment.id, "show_me.updated", updated);
    return {
      session: updated,
      isMedicalConsent: false,
    };
  }

  /* ────────────────────────────────────────────────────────────────────────────
   * STEP 6: Real Care Plan & Visit Summary
   * Original clinician wording preserved; no automated clinical advice.
   * ────────────────────────────────────────────────────────────────────────── */

  async getCarePlan(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: true, denyDoctorWhenCompleted: true },
      ipAddress,
    );

    const carePlan = await this.prisma.carePlanAndSummary.findUnique({
      where: { appointmentId: appointment.id },
    });

    return {
      appointmentId: appointment.id,
      visitCode: appointment.visitCode,
      scheduledFor: appointment.scheduledFor,
      doctorName: appointment.doctor.fullName,
      clinicName: appointment.clinic.name,
      carePlan,
    };
  }

  async saveCarePlan(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    dto: SaveCarePlanDto,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: false, requiredRole: UserRole.DOCTOR },
      ipAddress,
    );

    const now = new Date();
    const sharedWithPatientAt = dto.shareWithPatient ? now : undefined;

    const carePlan = await this.prisma.carePlanAndSummary.upsert({
      where: { appointmentId: appointment.id },
      update: {
        findings: dto.findings,
        actionsSummary: dto.actionsSummary,
        medicinesPlanJson: dto.medicinesPlan as unknown as object,
        warningSigns: dto.warningSigns,
        followUpAt: dto.followUpAt ? new Date(dto.followUpAt) : null,
        nextVisitLabel: dto.nextVisitLabel ?? null,
        clinicName: dto.clinicName ?? appointment.clinic.name,
        vibrateReminders: dto.vibrateReminders,
        dayBeforeReminder: dto.dayBeforeReminder,
        ...(sharedWithPatientAt ? { sharedWithPatientAt } : {}),
      },
      create: {
        appointmentId: appointment.id,
        doctorId: appointment.doctorId,
        patientId: appointment.patientId,
        findings: dto.findings,
        actionsSummary: dto.actionsSummary,
        medicinesPlanJson: dto.medicinesPlan as unknown as object,
        warningSigns: dto.warningSigns,
        followUpAt: dto.followUpAt ? new Date(dto.followUpAt) : null,
        nextVisitLabel: dto.nextVisitLabel ?? null,
        clinicName: dto.clinicName ?? appointment.clinic.name,
        vibrateReminders: dto.vibrateReminders,
        dayBeforeReminder: dto.dayBeforeReminder,
        sharedWithPatientAt: dto.shareWithPatient ? now : null,
      },
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: dto.shareWithPatient
        ? "CARE_PLAN_SHARED_WITH_PATIENT"
        : "CARE_PLAN_SAVED",
      resourceType: "CARE_PLAN_AND_SUMMARY",
      resourceId: carePlan.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      ipAddress,
    });

    this.gateway.emitToAppointment(appointment.id, "care_plan.updated", carePlan);
    return { carePlan };
  }

  async updatePatientCarePreferences(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    dto: UpdatePatientCarePreferencesDto,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: true, requiredRole: UserRole.PATIENT },
      ipAddress,
    );

    const existing = await this.prisma.carePlanAndSummary.findUnique({
      where: { appointmentId: appointment.id },
    });
    if (!existing) {
      throw new NotFoundException("Care plan has not been created yet.");
    }

    const updated = await this.prisma.carePlanAndSummary.update({
      where: { id: existing.id },
      data: {
        ...(dto.vibrateReminders !== undefined
          ? { vibrateReminders: dto.vibrateReminders }
          : {}),
        ...(dto.markSavedToPhone ? { patientSavedAt: new Date() } : {}),
      },
    });

    return { carePlan: updated };
  }

  /* ────────────────────────────────────────────────────────────────────────────
   * STEP 7: Session Closure & Access Revocation
   * Revokes grants & WS channels while retaining records per retention policy.
   * ────────────────────────────────────────────────────────────────────────── */

  async closeConsultation(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: true, requiredRole: UserRole.DOCTOR },
      ipAddress,
    );

    const now = new Date();
    const closedAppointment = await this.prisma.$transaction(async (tx) => {
      const updatedAppt = await tx.appointment.update({
        where: { id: appointment.id },
        data: {
          status: "COMPLETED",
          consultationStartedAt: appointment.consultationStartedAt ?? now,
          consultationEndedAt: appointment.consultationEndedAt ?? now,
        },
      });

      await tx.sharingPermission.updateMany({
        where: { appointmentId: appointment.id },
        data: {
          isApproved: false,
          revokedAt: now,
        },
      });

      await tx.temporaryVisitGrant.updateMany({
        where: { appointmentId: appointment.id, revokedAt: null },
        data: {
          revokedAt: now,
          sessionExpiresAt: now,
        },
      });

      await tx.privateMomentRequest.updateMany({
        where: {
          appointmentId: appointment.id,
          stage: { in: ["REQUESTED", "ARRANGING", "ALONE"] },
        },
        data: {
          stage: "COMPLETED",
          completedAt: now,
        },
      });

      return updatedAppt;
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "CONSULTATION_SESSION_CLOSED",
      resourceType: "APPOINTMENT",
      resourceId: appointment.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      metadata: {
        retentionPolicyDays: closedAppointment.retentionPolicyDays,
        grantsRevoked: true,
        recordsAutoDeleted: false,
      },
      ipAddress,
    });

    this.gateway.closeAppointmentRoom(appointment.id);

    return {
      closed: true,
      appointmentId: closedAppointment.id,
      status: closedAppointment.status,
      consultationEndedAt: closedAppointment.consultationEndedAt,
      sharingRevoked: true,
      retentionPolicyDays: closedAppointment.retentionPolicyDays,
      recordsPreserved: true,
    };
  }

  async getSessionClosureSummary(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    ipAddress?: string,
  ) {
    const appointment = await this.authorizeParticipant(
      principal,
      appointmentId,
      { allowCompleted: true, denyDoctorWhenCompleted: false },
      ipAddress,
    );

    const [
      perm,
      latestExam,
      latestShowMe,
      carePlan,
      messageCount,
      latestGrant,
    ] = await Promise.all([
      this.prisma.sharingPermission.findUnique({
        where: { appointmentId: appointment.id },
      }),
      this.prisma.examCommunicationEvent.findFirst({
        where: { appointmentId: appointment.id },
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.showMeCheckSession.findFirst({
        where: { appointmentId: appointment.id },
        orderBy: { startedAt: "desc" },
      }),
      this.prisma.carePlanAndSummary.findUnique({
        where: { appointmentId: appointment.id },
        select: {
          id: true,
          nextVisitLabel: true,
          clinicName: true,
          medicinesPlanJson: true,
          sharedWithPatientAt: true,
          updatedAt: true,
        },
      }),
      this.prisma.consultationMessage.count({
        where: { appointmentId: appointment.id },
      }),
      this.prisma.temporaryVisitGrant.findFirst({
        where: { appointmentId: appointment.id },
        orderBy: { createdAt: "desc" },
        select: { openedAt: true, redeemedAt: true, revokedAt: true },
      }),
    ]);

    return {
      appointmentId: appointment.id,
      visitCode: appointment.visitCode,
      status: appointment.status,
      consultationStartedAt: appointment.consultationStartedAt,
      consultationEndedAt: appointment.consultationEndedAt,
      retentionPolicyDays: appointment.retentionPolicyDays,
      recordsPreserved: true,
      messageCount,
      sharingSummary: perm
        ? {
            shareBasics: perm.shareBasics,
            shareSymptoms: perm.shareSymptoms,
            shareMedicines: perm.shareMedicines,
            shareHistory: perm.shareHistory,
            sharePrivateNotes: false,
            revokedAt: perm.revokedAt,
            openedAt: latestGrant?.openedAt ?? latestGrant?.redeemedAt ?? null,
          }
        : null,
      latestExamCommunication: latestExam
        ? {
            status: latestExam.status,
            promptCode: latestExam.promptCode,
            respondedAt: latestExam.respondedAt,
            createdAt: latestExam.createdAt,
            isMedicalConsent: false,
          }
        : null,
      latestShowMeSession: latestShowMe
        ? {
            topic: latestShowMe.topic,
            status: latestShowMe.status,
            completedAt: latestShowMe.completedAt,
            isMedicalConsent: false,
          }
        : null,
      carePlan,
    };
  }
}
