import {
  ForbiddenException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { AuditService } from "../audit/audit.module";
import {
  buildApprovedSummaryProjection,
  extractVisitPassToken,
  getSharingAccessState,
} from "../common/clinical-sharing.util";
import { CryptoService } from "../common/crypto/crypto.service";
import type { AuthenticatedPrincipal } from "../common/decorators/auth-user.decorator";
import { toUiLanguageCode } from "../common/language.util";
import { PrismaService } from "../prisma/prisma.service";
import type {
  RedeemVisitPassDto,
  UpdateDoctorPreferenceDto,
} from "./dto/doctors.dto";

@Injectable()
export class DoctorsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(CryptoService) private readonly crypto: CryptoService,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  private async getVerifiedClinicIds(doctorProfileId: string): Promise<string[]> {
    const memberships = await this.prisma.clinicMembership.findMany({
      where: { doctorId: doctorProfileId, isActive: true },
      select: { clinicId: true },
    });
    return memberships.map((m) => m.clinicId);
  }

  async getMyProfile(principal: AuthenticatedPrincipal) {
    if (!principal.doctorProfileId) {
      throw new NotFoundException("Doctor profile not found.");
    }
    const profile = await this.prisma.doctorProfile.findUnique({
      where: { id: principal.doctorProfileId },
      include: {
        clinicMemberships: {
          where: { isActive: true },
          include: {
            clinic: {
              select: { id: true, code: true, name: true, city: true },
            },
          },
        },
      },
    });
    if (!profile) {
      throw new NotFoundException("Doctor profile not found.");
    }

    return {
      id: profile.id,
      fullName: profile.fullName,
      licenseNumber: profile.licenseNumber,
      specialty: profile.specialty,
      preferredLanguage: profile.preferredLanguage,
      languageCode: toUiLanguageCode(profile.preferredLanguage),
      notificationsEnabled: profile.notificationsEnabled,
      clinics: profile.clinicMemberships.map((m) => ({
        id: m.clinic.id,
        code: m.clinic.code,
        name: m.clinic.name,
        city: m.clinic.city,
        roleInClinic: m.roleInClinic,
      })),
    };
  }

  async updatePreferences(
    principal: AuthenticatedPrincipal,
    dto: UpdateDoctorPreferenceDto,
    ipAddress?: string,
  ) {
    if (!principal.doctorProfileId) {
      throw new NotFoundException("Doctor profile not found.");
    }
    await this.prisma.doctorProfile.update({
      where: { id: principal.doctorProfileId },
      data: {
        ...(dto.preferredLanguage !== undefined
          ? { preferredLanguage: dto.preferredLanguage }
          : {}),
        ...(dto.notificationsEnabled !== undefined
          ? { notificationsEnabled: dto.notificationsEnabled }
          : {}),
      },
    });
    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "DOCTOR_PREFERENCES_UPDATED",
      resourceType: "DOCTOR_PROFILE",
      resourceId: principal.doctorProfileId,
      outcome: "SUCCESS",
      ipAddress,
    });
    return this.getMyProfile(principal);
  }

  async getAuthorizedAppointments(principal: AuthenticatedPrincipal) {
    if (!principal.doctorProfileId) {
      throw new ForbiddenException("Doctor profile required.");
    }
    const clinicIds = await this.getVerifiedClinicIds(principal.doctorProfileId);
    if (clinicIds.length === 0) {
      return [];
    }

    const now = new Date();
    const appointments = await this.prisma.appointment.findMany({
      where: {
        doctorId: principal.doctorProfileId,
        clinicId: { in: clinicIds },
      },
      orderBy: { scheduledFor: "asc" },
      include: {
        clinic: { select: { id: true, code: true, name: true } },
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
          },
        },
        sharingPermission: true,
        visitGrants: {
          where: { revokedAt: null },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            id: true,
            expiresAt: true,
            redeemedAt: true,
            sessionExpiresAt: true,
            revokedAt: true,
          },
        },
      },
    });

    // Explicitly map without health card contents or private notes until pass redemption
    return appointments.map((a) => {
      const perm = a.sharingPermission;
      const sharingStatus = getSharingAccessState(perm, now);
      const latestGrant = a.visitGrants[0] ?? null;
      const hasActiveRedeemedPass = Boolean(
        sharingStatus === "ACTIVE" &&
          latestGrant &&
          !latestGrant.revokedAt &&
          latestGrant.redeemedAt &&
          latestGrant.sessionExpiresAt &&
          latestGrant.sessionExpiresAt.getTime() > now.getTime(),
      );
      const sharedCount = perm
        ? [
            perm.shareBasics,
            perm.shareSymptoms,
            perm.shareMedicines,
            perm.shareHistory,
          ].filter(Boolean).length
        : 0;

      return {
        id: a.id,
        visitCode: a.visitCode,
        scheduledFor: a.scheduledFor,
        reason:
          sharingStatus === "ACTIVE" &&
          (perm?.shareBasics || perm?.shareSymptoms)
            ? a.reason
            : null,
        status: a.status,
        clinic: a.clinic,
        sharingStatus,
        hasActiveRedeemedPass,
        approvedSectionsCount: sharingStatus === "ACTIVE" ? sharedCount : 0,
        patient: {
          id: a.patient.id,
          fullName: a.patient.fullName,
          displayName: a.patient.displayName,
          age: sharingStatus === "ACTIVE" && perm?.shareBasics ? a.patient.age : null,
          communicationPreference: a.patient.communicationPreference
            ? {
                ...a.patient.communicationPreference,
                languageCode: toUiLanguageCode(
                  a.patient.communicationPreference.preferredLanguage,
                ),
              }
            : null,
        },
        sharingPermission: perm
          ? {
              shareBasics: perm.shareBasics,
              shareSymptoms: perm.shareSymptoms,
              shareMedicines: perm.shareMedicines,
              shareHistory: perm.shareHistory,
              sharePrivateNotes: false,
              isApproved: perm.isApproved,
              durationMinutes: perm.durationMinutes,
              expiresAt: perm.expiresAt,
              revokedAt: perm.revokedAt,
              requestedMoreInfoAt: perm.requestedMoreInfoAt,
            }
          : null,
      };
    });
  }

  private async verifyActiveDoctorAppointmentAccess(
    principal: AuthenticatedPrincipal,
    whereTarget: { appointmentId: string } | { patientId: string },
    unauthorizedAuditAction: string,
    unauthorizedResourceType: string,
    unauthorizedResourceId: string,
    ipAddress?: string,
  ) {
    if (!principal.doctorProfileId) {
      throw new ForbiddenException("Doctor profile required.");
    }

    const clinicIds = await this.getVerifiedClinicIds(principal.doctorProfileId);
    if (clinicIds.length === 0) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "DOCTOR_READ_PATIENT_NO_CLINIC",
        resourceType: unauthorizedResourceType,
        resourceId: unauthorizedResourceId,
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException("Doctor has no verified active clinic.");
    }

    const now = new Date();
    const assignment = await this.prisma.appointment.findFirst({
      where: {
        ...("appointmentId" in whereTarget
          ? { id: whereTarget.appointmentId }
          : { patientId: whereTarget.patientId }),
        doctorId: principal.doctorProfileId,
        clinicId: { in: clinicIds },
      },
      include: {
        sharingPermission: true,
        visitGrants: {
          where: {
            revokedAt: null,
            redeemedAt: { not: null },
          },
          orderBy: { redeemedAt: "desc" },
          take: 1,
        },
        clinic: { select: { id: true, name: true, code: true, city: true } },
        patient: {
          select: {
            id: true,
            fullName: true,
            displayName: true,
            age: true,
            city: true,
            communicationPreference: true,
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
            // IMPORTANT: privateNote is NEVER selected or joined for doctors.
          },
        },
      },
    });

    if (!assignment) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: unauthorizedAuditAction,
        resourceType: unauthorizedResourceType,
        resourceId: unauthorizedResourceId,
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException({
        message: "You are not assigned to this patient in an authorized clinic.",
        reason: "UNAUTHORIZED_ASSIGNMENT",
      });
    }

    const sharingStatus = getSharingAccessState(assignment.sharingPermission, now);
    if (sharingStatus !== "ACTIVE") {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "DOCTOR_READ_SHARING_BLOCKED",
        resourceType: "APPOINTMENT",
        resourceId: assignment.id,
        clinicId: assignment.clinicId,
        outcome: "DENIED",
        metadata: { reason: sharingStatus },
        ipAddress,
      });
      throw new ForbiddenException({
        message: "Patient sharing is not currently active for this visit.",
        reason: sharingStatus,
      });
    }

    const activeGrant = assignment.visitGrants[0] ?? null;
    if (!activeGrant || !activeGrant.redeemedAt) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "DOCTOR_READ_PASS_REQUIRED",
        resourceType: "APPOINTMENT",
        resourceId: assignment.id,
        clinicId: assignment.clinicId,
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException({
        message:
          "Scan or enter the patient's temporary Visit Pass to open the approved summary.",
        reason: "PASS_REQUIRED",
      });
    }

    if (
      activeGrant.sessionExpiresAt &&
      activeGrant.sessionExpiresAt.getTime() <= now.getTime()
    ) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "DOCTOR_READ_SESSION_EXPIRED",
        resourceType: "TEMPORARY_VISIT_GRANT",
        resourceId: activeGrant.id,
        clinicId: assignment.clinicId,
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException({
        message: "This temporary Visit Pass session has expired.",
        reason: "EXPIRED",
      });
    }

    return { assignment, activeGrant, now };
  }

  async getApprovedAppointmentSummary(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    ipAddress?: string,
  ) {
    const { assignment, activeGrant, now } =
      await this.verifyActiveDoctorAppointmentAccess(
        principal,
        { appointmentId },
        "DOCTOR_READ_UNAUTHORIZED_APPOINTMENT",
        "APPOINTMENT",
        appointmentId,
        ipAddress,
      );

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "DOCTOR_READ_APPROVED_SUMMARY",
      resourceType: "APPOINTMENT",
      resourceId: assignment.id,
      clinicId: assignment.clinicId,
      outcome: "SUCCESS",
      ipAddress,
    });

    return buildApprovedSummaryProjection(
      {
        patient: assignment.patient,
        appointment: {
          id: assignment.id,
          visitCode: assignment.visitCode,
          status: assignment.status,
          scheduledFor: assignment.scheduledFor,
          reason: assignment.reason,
        },
        clinic: assignment.clinic,
        permission: assignment.sharingPermission,
        activeGrant,
      },
      now,
    );
  }

  async getAuthorizedPatientRecord(
    principal: AuthenticatedPrincipal,
    patientId: string,
    ipAddress?: string,
  ) {
    const { assignment, activeGrant, now } =
      await this.verifyActiveDoctorAppointmentAccess(
        principal,
        { patientId },
        "DOCTOR_READ_UNAUTHORIZED_PATIENT",
        "PATIENT_PROFILE",
        patientId,
        ipAddress,
      );

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "DOCTOR_READ_AUTHORIZED_PATIENT",
      resourceType: "PATIENT_PROFILE",
      resourceId: patientId,
      clinicId: assignment.clinicId,
      outcome: "SUCCESS",
      ipAddress,
    });

    return buildApprovedSummaryProjection(
      {
        patient: assignment.patient,
        appointment: {
          id: assignment.id,
          visitCode: assignment.visitCode,
          status: assignment.status,
          scheduledFor: assignment.scheduledFor,
          reason: assignment.reason,
        },
        clinic: assignment.clinic,
        permission: assignment.sharingPermission,
        activeGrant,
      },
      now,
    );
  }

  async redeemVisitPass(
    principal: AuthenticatedPrincipal,
    dto: RedeemVisitPassDto,
    ipAddress?: string,
  ) {
    if (!principal.doctorProfileId) {
      throw new ForbiddenException("Doctor profile required.");
    }

    const clinicIds = await this.getVerifiedClinicIds(principal.doctorProfileId);
    if (clinicIds.length === 0) {
      throw new ForbiddenException("Doctor has no verified active clinic.");
    }

    const now = new Date();
    const tenMinutesAgo = new Date(now.getTime() - 10 * 60_000);
    const recentFailures = await this.prisma.auditLog.count({
      where: {
        actorUserId: principal.userId,
        action: "VISIT_PASS_REDEEM_FAILED",
        createdAt: { gte: tenMinutesAgo },
      },
    });

    if (recentFailures >= 8) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "VISIT_PASS_RATE_LIMITED",
        resourceType: "TEMPORARY_VISIT_GRANT",
        outcome: "DENIED",
        ipAddress,
      });
      throw new HttpException(
        {
          message:
            "Too many invalid Visit Pass attempts. Please wait a few minutes and try again.",
          reason: "RATE_LIMITED",
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const rawToken = extractVisitPassToken(dto.token);
    if (rawToken.length < 6) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "VISIT_PASS_REDEEM_FAILED",
        resourceType: "TEMPORARY_VISIT_GRANT",
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException({
        message: "Invalid Visit Pass token format.",
        reason: "INVALID_TOKEN",
      });
    }

    const grantCodeHash = this.crypto.hmacHash(rawToken);
    const grant = await this.prisma.temporaryVisitGrant.findUnique({
      where: { grantCodeHash },
      include: {
        appointment: {
          include: {
            sharingPermission: true,
            clinic: { select: { id: true, code: true, name: true } },
          },
        },
      },
    });

    if (!grant) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "VISIT_PASS_REDEEM_FAILED",
        resourceType: "TEMPORARY_VISIT_GRANT",
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException({
        message: "Visit Pass token is invalid or unrecognized.",
        reason: "INVALID_TOKEN",
      });
    }

    if (
      grant.doctorId !== principal.doctorProfileId ||
      !clinicIds.includes(grant.appointment.clinicId)
    ) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "VISIT_PASS_REDEEM_UNAUTHORIZED",
        resourceType: "TEMPORARY_VISIT_GRANT",
        resourceId: grant.id,
        clinicId: grant.appointment.clinicId,
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException({
        message:
          "You are not authorized to open this patient's Visit Pass at this clinic.",
        reason: "UNAUTHORIZED_DOCTOR",
      });
    }

    if (grant.revokedAt) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "VISIT_PASS_REDEEM_REVOKED",
        resourceType: "TEMPORARY_VISIT_GRANT",
        resourceId: grant.id,
        clinicId: grant.appointment.clinicId,
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException({
        message: "This Visit Pass was stopped or revoked by the patient.",
        reason: "REVOKED",
      });
    }

    if (grant.redeemedAt) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "VISIT_PASS_REPLAY_BLOCKED",
        resourceType: "TEMPORARY_VISIT_GRANT",
        resourceId: grant.id,
        clinicId: grant.appointment.clinicId,
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException({
        message:
          "This one-time Visit Pass has already been used. Ask the patient to generate a fresh QR pass.",
        reason: "ALREADY_REDEEMED",
      });
    }

    if (grant.expiresAt.getTime() <= now.getTime()) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "VISIT_PASS_EXPIRED",
        resourceType: "TEMPORARY_VISIT_GRANT",
        resourceId: grant.id,
        clinicId: grant.appointment.clinicId,
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException({
        message:
          "This Visit Pass QR code has expired. Ask the patient to refresh it.",
        reason: "EXPIRED",
      });
    }

    const perm = grant.appointment.sharingPermission;
    const sharingStatus = getSharingAccessState(perm, now);
    if (sharingStatus !== "ACTIVE" || !perm) {
      throw new ForbiddenException({
        message: "Patient sharing is no longer active for this visit.",
        reason: sharingStatus,
      });
    }

    const redeemed = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.temporaryVisitGrant.updateMany({
        where: {
          id: grant.id,
          redeemedAt: null,
          revokedAt: null,
        },
        data: {
          redeemedAt: now,
          openedAt: now,
          redeemedByDoctorId: principal.doctorProfileId!,
          sessionExpiresAt: perm.expiresAt,
        },
      });

      if (updated.count !== 1) {
        return false;
      }

      if (grant.appointment.status === "SCHEDULED") {
        await tx.appointment.update({
          where: { id: grant.appointmentId },
          data: { status: "CHECKED_IN" },
        });
      }
      return true;
    });

    if (!redeemed) {
      throw new ForbiddenException({
        message: "This one-time Visit Pass has already been redeemed.",
        reason: "ALREADY_REDEEMED",
      });
    }

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "VISIT_PASS_REDEEMED",
      resourceType: "TEMPORARY_VISIT_GRANT",
      resourceId: grant.id,
      clinicId: grant.appointment.clinicId,
      outcome: "SUCCESS",
      ipAddress,
    });

    return this.getApprovedAppointmentSummary(
      principal,
      grant.appointmentId,
      ipAddress,
    );
  }

  async requestMoreInformation(
    principal: AuthenticatedPrincipal,
    appointmentId: string,
    ipAddress?: string,
  ) {
    if (!principal.doctorProfileId) {
      throw new ForbiddenException("Doctor profile required.");
    }
    const clinicIds = await this.getVerifiedClinicIds(principal.doctorProfileId);
    const appointment = await this.prisma.appointment.findFirst({
      where: {
        id: appointmentId,
        doctorId: principal.doctorProfileId,
        clinicId: { in: clinicIds },
      },
      select: { id: true, clinicId: true, patientId: true },
    });
    if (!appointment) {
      throw new ForbiddenException(
        "You are not authorized to request information for this appointment.",
      );
    }

    const now = new Date();
    await this.prisma.sharingPermission.upsert({
      where: { appointmentId },
      update: { requestedMoreInfoAt: now },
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
        requestedMoreInfoAt: now,
      },
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "DOCTOR_REQUESTED_MORE_INFO",
      resourceType: "APPOINTMENT",
      resourceId: appointmentId,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
      ipAddress,
    });

    return { requested: true, requestedMoreInfoAt: now };
  }
}
