import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { AuditService } from "../audit/audit.module";
import {
  buildApprovedSummaryProjection,
  getSharingAccessState,
} from "../common/clinical-sharing.util";
import { CryptoService } from "../common/crypto/crypto.service";
import { toUiLanguageCode } from "../common/language.util";
import type { AuthenticatedPrincipal } from "../common/decorators/auth-user.decorator";
import { PrismaService } from "../prisma/prisma.service";
import type {
  CreateVisitPassDto,
  UpdateCommunicationPreferenceDto,
  UpdateHealthCardDto,
  UpdatePatientProfileDto,
  UpdatePrivateNotesDto,
  UpdateSharingPermissionDto,
} from "./dto/patients.dto";

@Injectable()
export class PatientsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(CryptoService) private readonly crypto: CryptoService,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  private assertOwnsPatient(
    principal: AuthenticatedPrincipal,
    requestedPatientId: string,
  ) {
    if (
      !principal.patientProfileId ||
      principal.patientProfileId !== requestedPatientId
    ) {
      throw new ForbiddenException(
        "You are only authorized to access your own patient profile.",
      );
    }
  }

  async getMyProfile(principal: AuthenticatedPrincipal) {
    if (!principal.patientProfileId) {
      throw new NotFoundException("Patient profile not found.");
    }
    const profile = await this.prisma.patientProfile.findUnique({
      where: { id: principal.patientProfileId },
      include: {
        communicationPreference: true,
        appointments: {
          orderBy: { scheduledFor: "asc" },
          include: {
            doctor: { select: { id: true, fullName: true, specialty: true } },
            clinic: { select: { id: true, code: true, name: true, city: true } },
            sharingPermission: true,
          },
        },
      },
    });
    if (!profile) {
      throw new NotFoundException("Patient profile not found.");
    }
    return {
      id: profile.id,
      fullName: profile.fullName,
      displayName: profile.displayName,
      age: profile.age,
      city: profile.city,
      phone: profile.phone,
      preferences: profile.communicationPreference
        ? {
            ...profile.communicationPreference,
            languageCode: toUiLanguageCode(
              profile.communicationPreference.preferredLanguage,
            ),
          }
        : null,
      appointments: profile.appointments.map((a) => ({
        id: a.id,
        visitCode: a.visitCode,
        scheduledFor: a.scheduledFor,
        reason: a.reason,
        status: a.status,
        doctor: a.doctor,
        clinic: a.clinic,
        sharingPermission: a.sharingPermission
          ? {
              shareBasics: a.sharingPermission.shareBasics,
              shareSymptoms: a.sharingPermission.shareSymptoms,
              shareMedicines: a.sharingPermission.shareMedicines,
              shareHistory: a.sharingPermission.shareHistory,
              sharePrivateNotes: false,
              durationMinutes: a.sharingPermission.durationMinutes,
            }
          : null,
      })),
    };
  }

  async getByIdChecked(
    principal: AuthenticatedPrincipal,
    patientId: string,
    ipAddress?: string,
  ) {
    if (principal.patientProfileId !== patientId) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "PATIENT_READ_BY_ID",
        resourceType: "PATIENT_PROFILE",
        resourceId: patientId,
        outcome: "DENIED",
        ipAddress,
      });
      this.assertOwnsPatient(principal, patientId);
    }
    return this.getMyProfile(principal);
  }

  async updateMyProfile(
    principal: AuthenticatedPrincipal,
    dto: UpdatePatientProfileDto,
    ipAddress?: string,
  ) {
    if (!principal.patientProfileId) {
      throw new NotFoundException("Patient profile not found.");
    }
    await this.prisma.patientProfile.update({
      where: { id: principal.patientProfileId },
      data: {
        ...(dto.fullName !== undefined ? { fullName: dto.fullName.trim() } : {}),
        ...(dto.displayName !== undefined
          ? { displayName: dto.displayName.trim() }
          : {}),
        ...(dto.age !== undefined ? { age: dto.age } : {}),
        ...(dto.city !== undefined ? { city: dto.city.trim() } : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone.trim() } : {}),
      },
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "PATIENT_PROFILE_UPDATED",
      resourceType: "PATIENT_PROFILE",
      resourceId: principal.patientProfileId,
      outcome: "SUCCESS",
      ipAddress,
    });

    return this.getMyProfile(principal);
  }

  async updateMyPreferences(
    principal: AuthenticatedPrincipal,
    dto: UpdateCommunicationPreferenceDto,
    ipAddress?: string,
  ) {
    if (!principal.patientProfileId) {
      throw new NotFoundException("Patient profile not found.");
    }

    const updated = await this.prisma.communicationPreference.upsert({
      where: { patientId: principal.patientProfileId },
      update: { ...dto },
      create: {
        patientId: principal.patientProfileId,
        ...dto,
      },
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "PATIENT_PREFERENCES_UPDATED",
      resourceType: "COMMUNICATION_PREFERENCE",
      resourceId: updated.id,
      outcome: "SUCCESS",
      ipAddress,
    });

    return {
      ...updated,
      languageCode: toUiLanguageCode(updated.preferredLanguage),
    };
  }

  async getMyHealthCard(principal: AuthenticatedPrincipal) {
    if (!principal.patientProfileId) {
      throw new NotFoundException("Patient profile not found.");
    }
    const [card, privateNote] = await Promise.all([
      this.prisma.healthCard.findUnique({
        where: { patientId: principal.patientProfileId },
      }),
      this.prisma.healthCardPrivateNote.findUnique({
        where: { patientId: principal.patientProfileId },
      }),
    ]);

    return {
      healthCard: card,
      privateNotes: privateNote
        ? this.crypto.decryptAtRest(privateNote.encryptedContent)
        : "",
      neverSharedByDefault: true,
    };
  }

  async updateMyPrivateNotes(
    principal: AuthenticatedPrincipal,
    dto: UpdatePrivateNotesDto,
    ipAddress?: string,
  ) {
    if (!principal.patientProfileId) {
      throw new NotFoundException("Patient profile not found.");
    }
    const encryptedContent = this.crypto.encryptAtRest(dto.content);
    await this.prisma.healthCardPrivateNote.upsert({
      where: { patientId: principal.patientProfileId },
      update: { encryptedContent, neverShared: true },
      create: {
        patientId: principal.patientProfileId,
        encryptedContent,
        neverShared: true,
      },
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "PATIENT_PRIVATE_NOTES_UPDATED",
      resourceType: "HEALTH_CARD_PRIVATE_NOTE",
      resourceId: principal.patientProfileId,
      outcome: "SUCCESS",
      ipAddress,
    });

    return { saved: true, neverShared: true };
  }

  async updateMyHealthCard(
    principal: AuthenticatedPrincipal,
    dto: UpdateHealthCardDto,
    ipAddress?: string,
  ) {
    if (!principal.patientProfileId) {
      throw new NotFoundException("Patient profile not found.");
    }

    const updateData: Record<string, unknown> = {};
    if (dto.basicsSummary !== undefined) {
      updateData.basicsSummary = dto.basicsSummary;
    }
    if (dto.visitReason !== undefined) {
      updateData.visitReason = dto.visitReason;
    }
    if (dto.symptoms !== undefined) {
      updateData.symptomsJson = dto.symptoms;
    }
    if (dto.medicines !== undefined) {
      updateData.medicinesJson = dto.medicines;
    }
    if (dto.allergies !== undefined) {
      updateData.allergiesJson = dto.allergies;
    }
    if (dto.medicalHistoryNote !== undefined) {
      updateData.medicalHistoryNote = dto.medicalHistoryNote;
    }

    const card = await this.prisma.healthCard.upsert({
      where: { patientId: principal.patientProfileId },
      update: updateData,
      create: {
        patientId: principal.patientProfileId,
        basicsSummary: dto.basicsSummary ?? null,
        visitReason: dto.visitReason ?? null,
        symptomsJson: (dto.symptoms ?? []) as unknown as object,
        medicinesJson: (dto.medicines ?? []) as unknown as object,
        allergiesJson: (dto.allergies ?? []) as unknown as object,
        medicalHistoryNote: dto.medicalHistoryNote ?? null,
      },
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "PATIENT_HEALTH_CARD_UPDATED",
      resourceType: "HEALTH_CARD",
      resourceId: card.id,
      outcome: "SUCCESS",
      ipAddress,
    });

    return { healthCard: card, saved: true };
  }

  async getMyAppointments(principal: AuthenticatedPrincipal) {
    if (!principal.patientProfileId) {
      throw new NotFoundException("Patient profile not found.");
    }
    const now = new Date();
    const appointments = await this.prisma.appointment.findMany({
      where: { patientId: principal.patientProfileId },
      orderBy: { scheduledFor: "asc" },
      include: {
        clinic: { select: { id: true, code: true, name: true, city: true } },
        doctor: { select: { id: true, fullName: true, specialty: true } },
        sharingPermission: true,
        visitGrants: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            id: true,
            expiresAt: true,
            redeemedAt: true,
            sessionExpiresAt: true,
            revokedAt: true,
            createdAt: true,
          },
        },
      },
    });

    return appointments.map((appt) => {
      const perm = appt.sharingPermission;
      const latestGrant = appt.visitGrants[0] ?? null;
      const status = getSharingAccessState(perm, now);
      const hasActiveToken = Boolean(
        latestGrant &&
          !latestGrant.revokedAt &&
          !latestGrant.redeemedAt &&
          latestGrant.expiresAt.getTime() > now.getTime(),
      );
      const hasActiveRedeemedSession = Boolean(
        latestGrant &&
          !latestGrant.revokedAt &&
          latestGrant.redeemedAt &&
          latestGrant.sessionExpiresAt &&
          latestGrant.sessionExpiresAt.getTime() > now.getTime(),
      );

      return {
        id: appt.id,
        visitCode: appt.visitCode,
        scheduledFor: appt.scheduledFor,
        reason: appt.reason,
        status: appt.status,
        clinic: appt.clinic,
        doctor: appt.doctor,
        sharingStatus: status,
        sharing: perm
          ? {
              shareBasics: perm.shareBasics,
              shareSymptoms: perm.shareSymptoms,
              shareMedicines: perm.shareMedicines,
              shareHistory: perm.shareHistory,
              sharePrivateNotes: false,
              isApproved: perm.isApproved,
              durationMinutes: perm.durationMinutes,
              approvedAt: perm.approvedAt,
              expiresAt: perm.expiresAt,
              revokedAt: perm.revokedAt,
              requestedMoreInfoAt: perm.requestedMoreInfoAt,
            }
          : null,
        visitPass: {
          hasActiveToken,
          hasActiveRedeemedSession,
          tokenExpiresAt: latestGrant?.expiresAt ?? null,
          redeemedAt: latestGrant?.redeemedAt ?? null,
          sessionExpiresAt: latestGrant?.sessionExpiresAt ?? null,
          revokedAt: latestGrant?.revokedAt ?? null,
        },
      };
    });
  }

  private async loadOwnedAppointment(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    ipAddress?: string,
  ) {
    if (!principal.patientProfileId) {
      throw new NotFoundException("Patient profile not found.");
    }

    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        clinic: { select: { id: true, code: true, name: true, city: true } },
        doctor: { select: { id: true, fullName: true, specialty: true } },
        sharingPermission: true,
        visitGrants: {
          orderBy: { createdAt: "desc" },
          take: 5,
          select: {
            id: true,
            expiresAt: true,
            redeemedAt: true,
            sessionExpiresAt: true,
            revokedAt: true,
            openedAt: true,
            createdAt: true,
          },
        },
        patient: {
          select: {
            id: true,
            fullName: true,
            displayName: true,
            age: true,
            city: true,
            communicationPreference: {
              select: {
                preferredLanguage: true,
                supportsWritten: true,
                supportsVisualPrompts: true,
                supportsSignInterpreter: true,
              },
            },
            healthCard: {
              select: {
                basicsSummary: true,
                visitReason: true,
                symptomsJson: true,
                medicinesJson: true,
                allergiesJson: true,
                medicalHistoryNote: true,
              },
            },
          },
        },
      },
    });

    if (!appointment) {
      throw new NotFoundException("Appointment not found.");
    }

    if (appointment.patientId !== principal.patientProfileId) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "PATIENT_CROSS_OWNERSHIP_DENIED",
        resourceType: "APPOINTMENT",
        resourceId: appointmentId,
        clinicId: appointment.clinicId,
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException(
        "You are only authorized to manage sharing for your own appointments.",
      );
    }

    return appointment;
  }

  async getAppointmentSharingState(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
  ) {
    const now = new Date();
    const appointment = await this.loadOwnedAppointment(
      principal,
      appointmentId,
    );
    const perm = appointment.sharingPermission;
    const latestGrant = appointment.visitGrants[0] ?? null;

    const trackedResourceIds = [
      appointment.id,
      ...(perm ? [perm.id] : []),
      ...appointment.visitGrants.map((g) => g.id),
    ];

    const history = await this.prisma.auditLog.findMany({
      where: {
        resourceId: { in: trackedResourceIds },
        action: {
          in: [
            "SHARING_PERMISSION_UPDATED",
            "VISIT_PASS_CREATED",
            "VISIT_PASS_REDEEMED",
            "SHARING_REVOKED_IMMEDIATELY",
            "DOCTOR_REQUESTED_MORE_INFO",
            "DOCTOR_READ_APPROVED_SUMMARY",
          ],
        },
      },
      orderBy: { createdAt: "desc" },
      take: 12,
      select: {
        id: true,
        action: true,
        outcome: true,
        createdAt: true,
      },
    });

    const projection = buildApprovedSummaryProjection(
      {
        patient: appointment.patient,
        appointment: {
          id: appointment.id,
          visitCode: appointment.visitCode,
          status: appointment.status,
          scheduledFor: appointment.scheduledFor,
          reason: appointment.reason,
        },
        clinic: appointment.clinic,
        permission: perm,
        activeGrant: latestGrant,
      },
      now,
    );

    const hasActiveToken = Boolean(
      latestGrant &&
        !latestGrant.revokedAt &&
        !latestGrant.redeemedAt &&
        latestGrant.expiresAt.getTime() > now.getTime(),
    );

    return {
      appointmentId: appointment.id,
      visitCode: appointment.visitCode,
      scheduledFor: appointment.scheduledFor,
      status: appointment.status,
      clinic: appointment.clinic,
      doctor: appointment.doctor,
      sharing: projection.sharing,
      preview: projection.sharedSummary,
      visitPass: {
        hasActiveToken,
        tokenExpiresAt: latestGrant?.expiresAt ?? null,
        redeemedAt: latestGrant?.redeemedAt ?? null,
        sessionExpiresAt: latestGrant?.sessionExpiresAt ?? null,
        revokedAt: latestGrant?.revokedAt ?? null,
      },
      history,
    };
  }

  async updateAppointmentSharing(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    dto: UpdateSharingPermissionDto,
    ipAddress?: string,
  ) {
    const appointment = await this.loadOwnedAppointment(
      principal,
      appointmentId,
      ipAddress,
    );
    const now = new Date();
    const hasAnyCategory =
      dto.shareBasics ||
      dto.shareSymptoms ||
      dto.shareMedicines ||
      dto.shareHistory;

    const expiresAt = hasAnyCategory
      ? new Date(now.getTime() + dto.durationMinutes * 60_000)
      : null;

    const savedPermission = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.sharingPermission.upsert({
        where: { appointmentId },
        update: {
          shareBasics: dto.shareBasics,
          shareSymptoms: dto.shareSymptoms,
          shareMedicines: dto.shareMedicines,
          shareHistory: dto.shareHistory,
          sharePrivateNotes: false,
          isApproved: hasAnyCategory,
          durationMinutes: dto.durationMinutes,
          approvedAt: hasAnyCategory ? now : null,
          expiresAt,
          revokedAt: hasAnyCategory ? null : now,
        },
        create: {
          appointmentId,
          patientId: appointment.patientId,
          shareBasics: dto.shareBasics,
          shareSymptoms: dto.shareSymptoms,
          shareMedicines: dto.shareMedicines,
          shareHistory: dto.shareHistory,
          sharePrivateNotes: false,
          isApproved: hasAnyCategory,
          durationMinutes: dto.durationMinutes,
          approvedAt: hasAnyCategory ? now : null,
          expiresAt,
          revokedAt: hasAnyCategory ? null : now,
        },
      });

      if (!hasAnyCategory) {
        await tx.temporaryVisitGrant.updateMany({
          where: { appointmentId, revokedAt: null },
          data: { revokedAt: now },
        });
      } else {
        await tx.temporaryVisitGrant.updateMany({
          where: {
            appointmentId,
            revokedAt: null,
            redeemedAt: { not: null },
          },
          data: { sessionExpiresAt: expiresAt },
        });
      }

      return updated;
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: hasAnyCategory
        ? "SHARING_PERMISSION_UPDATED"
        : "SHARING_REVOKED_IMMEDIATELY",
      resourceType: "SHARING_PERMISSION",
      resourceId: savedPermission.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      metadata: {
        isApproved: hasAnyCategory,
        durationMinutes: dto.durationMinutes,
        shareBasics: dto.shareBasics,
        shareSymptoms: dto.shareSymptoms,
        shareMedicines: dto.shareMedicines,
        shareHistory: dto.shareHistory,
      },
      ipAddress,
    });

    return this.getAppointmentSharingState(principal, appointmentId);
  }

  async createVisitPass(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    dto: CreateVisitPassDto,
    ipAddress?: string,
  ) {
    const appointment = await this.loadOwnedAppointment(
      principal,
      appointmentId,
      ipAddress,
    );
    const now = new Date();
    const sharingStatus = getSharingAccessState(
      appointment.sharingPermission,
      now,
    );

    if (sharingStatus !== "ACTIVE" || !appointment.sharingPermission) {
      throw new ForbiddenException({
        message:
          "Approve at least one sharing category before creating a Visit Pass.",
        reason: sharingStatus,
      });
    }

    const perm = appointment.sharingPermission;
    const rawToken = this.crypto.generateOpaqueToken(24);
    const grantCodeHash = this.crypto.hmacHash(rawToken);
    const requestedTtlMs =
      Math.min(dto.ttlMinutes ?? 15, perm.durationMinutes) * 60_000;
    const candidateExpiry = new Date(now.getTime() + requestedTtlMs);
    const tokenExpiresAt =
      perm.expiresAt && perm.expiresAt.getTime() < candidateExpiry.getTime()
        ? perm.expiresAt
        : candidateExpiry;

    const grant = await this.prisma.$transaction(async (tx) => {
      await tx.temporaryVisitGrant.updateMany({
        where: { appointmentId, revokedAt: null },
        data: { revokedAt: now },
      });

      return tx.temporaryVisitGrant.create({
        data: {
          appointmentId,
          patientId: appointment.patientId,
          doctorId: appointment.doctorId,
          grantCodeHash,
          expiresAt: tokenExpiresAt,
        },
      });
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "VISIT_PASS_CREATED",
      resourceType: "TEMPORARY_VISIT_GRANT",
      resourceId: grant.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      ipAddress,
    });

    return {
      grantId: grant.id,
      visitCode: appointment.visitCode,
      token: rawToken,
      qrPayload: `hervoice://pass?t=${rawToken}`,
      tokenExpiresAt: grant.expiresAt,
      permissionExpiresAt: perm.expiresAt,
    };
  }

  async revokeAppointmentSharing(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    ipAddress?: string,
  ) {
    const appointment = await this.loadOwnedAppointment(
      principal,
      appointmentId,
      ipAddress,
    );
    const now = new Date();

    const permission = await this.prisma.$transaction(async (tx) => {
      const updatedPerm = await tx.sharingPermission.upsert({
        where: { appointmentId },
        update: {
          isApproved: false,
          revokedAt: now,
        },
        create: {
          appointmentId,
          patientId: appointment.patientId,
          shareBasics: false,
          shareSymptoms: false,
          shareMedicines: false,
          shareHistory: false,
          sharePrivateNotes: false,
          isApproved: false,
          durationMinutes: 60,
          revokedAt: now,
        },
      });

      await tx.temporaryVisitGrant.updateMany({
        where: { appointmentId, revokedAt: null },
        data: { revokedAt: now },
      });

      return updatedPerm;
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "SHARING_REVOKED_IMMEDIATELY",
      resourceType: "SHARING_PERMISSION",
      resourceId: permission.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      ipAddress,
    });

    return this.getAppointmentSharingState(principal, appointmentId);
  }
}
