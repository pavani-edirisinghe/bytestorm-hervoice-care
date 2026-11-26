import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { AuditService } from "../audit/audit.module";
import { AuthService } from "../auth/auth.service";
import type { CreateDoctorInvitationDto } from "../auth/dto/auth.dto";
import { CryptoService } from "../common/crypto/crypto.service";
import type { AuthenticatedPrincipal } from "../common/decorators/auth-user.decorator";
import { toUiLanguageCode } from "../common/language.util";
import { MailService } from "../mail/mail.module";
import { PrismaService } from "../prisma/prisma.service";
import type {
  UpdateAdminPreferenceDto,
  UpdateDoctorMembershipStatusDto,
} from "./dto/admin.dto";

export type ComputedInviteStatus =
  | "PENDING"
  | "ACCEPTED"
  | "EXPIRED"
  | "REVOKED";

@Injectable()
export class AdminService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(CryptoService) private readonly crypto: CryptoService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(MailService) private readonly mail: MailService,
    @Inject(AuthService) private readonly authService: AuthService,
  ) {}

  private computeInviteStatus(invite: {
    acceptedAt: Date | null;
    revokedAt: Date | null;
    expiresAt: Date;
  }): ComputedInviteStatus {
    if (invite.revokedAt !== null) return "REVOKED";
    if (invite.acceptedAt !== null) return "ACCEPTED";
    if (invite.expiresAt.getTime() <= Date.now()) return "EXPIRED";
    return "PENDING";
  }

  private async requireAdminScope(principal: AuthenticatedPrincipal) {
    const adminProfile = await this.prisma.clinicAdminProfile.findUnique({
      where: { userId: principal.userId },
      include: {
        clinic: true,
        user: { select: { id: true, email: true, status: true } },
      },
    });
    if (!adminProfile) {
      throw new ForbiddenException(
        "Clinic administrator is not assigned to a verified clinic.",
      );
    }
    return adminProfile;
  }

  async getOverview(principal: AuthenticatedPrincipal) {
    const admin = await this.requireAdminScope(principal);

    const [memberships, invitations, recentAudits] = await Promise.all([
      this.prisma.clinicMembership.findMany({
        where: { clinicId: admin.clinicId },
        select: { isActive: true },
      }),
      this.prisma.doctorInvitation.findMany({
        where: { clinicId: admin.clinicId },
        select: { acceptedAt: true, revokedAt: true, expiresAt: true },
      }),
      this.prisma.auditLog.findMany({
        where: {
          clinicId: admin.clinicId,
          action: {
            in: [
              "CLINIC_ADMIN_LOGIN",
              "DOCTOR_INVITATION_CREATED",
              "DOCTOR_INVITATION_RESENT",
              "DOCTOR_INVITATION_REVOKED",
              "DOCTOR_INVITE_ACCEPTED",
              "DOCTOR_INVITE_VERIFICATION_FAILED",
              "DOCTOR_MEMBERSHIP_UPDATED",
              "CROSS_CLINIC_DOCTOR_MANAGE_DENIED",
              "CROSS_CLINIC_INVITATION_DENIED",
            ],
          },
        },
        orderBy: { createdAt: "desc" },
        take: 15,
        select: {
          id: true,
          action: true,
          outcome: true,
          resourceType: true,
          createdAt: true,
        },
      }),
    ]);

    const inviteCounts = {
      pending: 0,
      accepted: 0,
      expired: 0,
      revoked: 0,
      total: invitations.length,
    };

    for (const inv of invitations) {
      const status = this.computeInviteStatus(inv);
      if (status === "PENDING") inviteCounts.pending += 1;
      else if (status === "ACCEPTED") inviteCounts.accepted += 1;
      else if (status === "EXPIRED") inviteCounts.expired += 1;
      else inviteCounts.revoked += 1;
    }

    const activeDoctors = memberships.filter((m) => m.isActive).length;
    const suspendedDoctors = memberships.length - activeDoctors;

    return {
      admin: {
        id: admin.id,
        fullName: admin.fullName,
        email: admin.user.email,
        preferredLanguage: admin.preferredLanguage,
        languageCode: toUiLanguageCode(admin.preferredLanguage),
      },
      clinic: {
        id: admin.clinic.id,
        code: admin.clinic.code,
        name: admin.clinic.name,
        city: admin.clinic.city,
        address: admin.clinic.address,
        phone: admin.clinic.phone,
      },
      stats: {
        totalDoctors: memberships.length,
        activeDoctors,
        suspendedDoctors,
        invitations: inviteCounts,
      },
      mail: {
        provider: this.mail.getMailProvider(),
        devMailboxAvailable: this.mail.isDevMailboxAvailable(),
      },
      recentAudits,
    };
  }

  async updatePreferences(
    principal: AuthenticatedPrincipal,
    dto: UpdateAdminPreferenceDto,
    ipAddress?: string,
  ) {
    const admin = await this.requireAdminScope(principal);
    const updated = await this.prisma.clinicAdminProfile.update({
      where: { id: admin.id },
      data: { preferredLanguage: dto.preferredLanguage },
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "ADMIN_PREFERENCES_UPDATED",
      resourceType: "CLINIC_ADMIN_PROFILE",
      resourceId: admin.id,
      clinicId: admin.clinicId,
      outcome: "SUCCESS",
      ipAddress,
    });

    return {
      preferredLanguage: updated.preferredLanguage,
      languageCode: toUiLanguageCode(updated.preferredLanguage),
    };
  }

  async listDoctors(principal: AuthenticatedPrincipal) {
    const admin = await this.requireAdminScope(principal);

    const memberships = await this.prisma.clinicMembership.findMany({
      where: { clinicId: admin.clinicId },
      include: {
        doctor: {
          include: {
            user: {
              select: { email: true, status: true, verifiedAt: true },
            },
            _count: {
              select: { appointments: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return {
      clinicId: admin.clinicId,
      doctors: memberships.map((m) => ({
        membershipId: m.id,
        doctorId: m.doctor.id,
        fullName: m.doctor.fullName,
        email: m.doctor.user.email,
        licenseNumber: m.doctor.licenseNumber,
        specialty: m.doctor.specialty,
        roleInClinic: m.roleInClinic,
        isActive: m.isActive,
        accountStatus: m.doctor.user.status,
        verifiedAt: m.verifiedAt,
        createdAt: m.createdAt,
        appointmentCount: m.doctor._count.appointments,
      })),
    };
  }

  async updateDoctorMembershipStatus(
    principal: AuthenticatedPrincipal,
    membershipId: string,
    dto: UpdateDoctorMembershipStatusDto,
    ipAddress?: string,
  ) {
    const admin = await this.requireAdminScope(principal);

    const membership = await this.prisma.clinicMembership.findUnique({
      where: { id: membershipId },
      include: {
        doctor: {
          include: {
            user: { select: { id: true, email: true, status: true } },
          },
        },
      },
    });

    if (!membership) {
      throw new NotFoundException("Clinic doctor membership not found.");
    }

    if (membership.clinicId !== admin.clinicId) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "CROSS_CLINIC_DOCTOR_MANAGE_DENIED",
        resourceType: "CLINIC_MEMBERSHIP",
        resourceId: membershipId,
        clinicId: admin.clinicId,
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException(
        "You cannot manage doctors belonging to another clinic.",
      );
    }

    const updated = await this.prisma.clinicMembership.update({
      where: { id: membershipId },
      data: {
        isActive: dto.isActive,
        ...(dto.roleInClinic ? { roleInClinic: dto.roleInClinic } : {}),
        ...(dto.isActive && !membership.verifiedAt ? { verifiedAt: new Date() } : {}),
      },
    });

    if (!dto.isActive) {
      const remainingActive = await this.prisma.clinicMembership.count({
        where: { doctorId: membership.doctorId, isActive: true },
      });
      if (remainingActive === 0) {
        await this.prisma.session.updateMany({
          where: {
            userId: membership.doctor.userId,
            revokedAt: null,
          },
          data: { revokedAt: new Date() },
        });
      }
    }

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "DOCTOR_MEMBERSHIP_UPDATED",
      resourceType: "CLINIC_MEMBERSHIP",
      resourceId: membershipId,
      clinicId: admin.clinicId,
      outcome: "SUCCESS",
      ipAddress,
      metadata: {
        isActive: updated.isActive,
        roleInClinic: updated.roleInClinic,
      },
    });

    return {
      membershipId: updated.id,
      doctorId: membership.doctorId,
      isActive: updated.isActive,
      roleInClinic: updated.roleInClinic,
    };
  }

  async listInvitations(principal: AuthenticatedPrincipal) {
    const admin = await this.requireAdminScope(principal);

    const invitations = await this.prisma.doctorInvitation.findMany({
      where: { clinicId: admin.clinicId },
      include: {
        invitedBy: { select: { email: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return {
      clinicId: admin.clinicId,
      invitations: invitations.map((inv) => ({
        id: inv.id,
        clinicId: inv.clinicId,
        email: inv.email,
        fullName: inv.fullName,
        licenseNumber: inv.licenseNumber,
        specialty: inv.specialty,
        roleInClinic: inv.roleInClinic,
        identityVerifiedByAdmin: inv.identityVerifiedByAdmin,
        verificationNote: inv.verificationNote,
        status: this.computeInviteStatus(inv),
        lastSentAt: inv.lastSentAt,
        resendCount: inv.resendCount,
        expiresAt: inv.expiresAt,
        acceptedAt: inv.acceptedAt,
        revokedAt: inv.revokedAt,
        createdAt: inv.createdAt,
        invitedByEmail: inv.invitedBy.email,
      })),
    };
  }

  async createInvitation(
    principal: AuthenticatedPrincipal,
    dto: CreateDoctorInvitationDto,
    meta: { ipAddress?: string; userAgent?: string },
  ) {
    return this.authService.createDoctorInvitation(principal, dto, meta);
  }

  async resendInvitation(
    principal: AuthenticatedPrincipal,
    invitationId: string,
    ipAddress?: string,
  ) {
    const admin = await this.requireAdminScope(principal);

    const invite = await this.prisma.doctorInvitation.findUnique({
      where: { id: invitationId },
      include: { clinic: true },
    });

    if (!invite) {
      throw new NotFoundException("Doctor invitation not found.");
    }

    if (invite.clinicId !== admin.clinicId) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "CROSS_CLINIC_INVITATION_DENIED",
        resourceType: "DOCTOR_INVITATION",
        resourceId: invitationId,
        clinicId: admin.clinicId,
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException(
        "You cannot manage invitations belonging to another clinic.",
      );
    }

    if (invite.revokedAt !== null) {
      throw new BadRequestException("Revoked invitations cannot be resent.");
    }
    if (invite.acceptedAt !== null) {
      throw new BadRequestException("Accepted invitations cannot be resent.");
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: invite.email },
      select: { id: true },
    });
    if (existingUser) {
      throw new BadRequestException(
        "A doctor account already exists for this email address.",
      );
    }

    const rawInviteToken = this.crypto.generateOpaqueToken(32);
    const expiresAt = new Date(Date.now() + 72 * 3600 * 1000);

    const updated = await this.prisma.doctorInvitation.update({
      where: { id: invite.id },
      data: {
        inviteTokenHash: this.crypto.hmacHash(rawInviteToken),
        expiresAt,
        lastSentAt: new Date(),
        resendCount: { increment: 1 },
      },
    });

    const activationUrl = `${this.mail.getFrontendBaseUrl()}/doctor/accept-invite?token=${encodeURIComponent(
      rawInviteToken,
    )}`;

    const emailResult = await this.mail.sendDoctorInvitationEmail({
      clinicId: invite.clinicId,
      clinicName: invite.clinic.name,
      clinicCode: invite.clinic.code,
      toEmail: invite.email,
      doctorName: invite.fullName,
      specialty: invite.specialty,
      roleInClinic: invite.roleInClinic,
      activationUrl,
      expiresAt,
      isResend: true,
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "DOCTOR_INVITATION_RESENT",
      resourceType: "DOCTOR_INVITATION",
      resourceId: invite.id,
      clinicId: admin.clinicId,
      outcome: "SUCCESS",
      ipAddress,
      metadata: {
        resendCount: updated.resendCount,
        mailProvider: emailResult.provider,
      },
    });

    return {
      invitationId: updated.id,
      status: "PENDING",
      expiresAt: updated.expiresAt,
      lastSentAt: updated.lastSentAt,
      resendCount: updated.resendCount,
      mailProvider: emailResult.provider,
      devMailboxAvailable: this.mail.isDevMailboxAvailable(),
    };
  }

  async revokeInvitation(
    principal: AuthenticatedPrincipal,
    invitationId: string,
    ipAddress?: string,
  ) {
    const admin = await this.requireAdminScope(principal);

    const invite = await this.prisma.doctorInvitation.findUnique({
      where: { id: invitationId },
    });

    if (!invite) {
      throw new NotFoundException("Doctor invitation not found.");
    }

    if (invite.clinicId !== admin.clinicId) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "CROSS_CLINIC_INVITATION_DENIED",
        resourceType: "DOCTOR_INVITATION",
        resourceId: invitationId,
        clinicId: admin.clinicId,
        outcome: "DENIED",
        ipAddress,
      });
      throw new ForbiddenException(
        "You cannot revoke invitations belonging to another clinic.",
      );
    }

    if (invite.acceptedAt !== null) {
      throw new BadRequestException(
        "Accepted invitations cannot be revoked. Manage the doctor membership status instead.",
      );
    }
    if (invite.revokedAt !== null) {
      throw new BadRequestException("Invitation is already revoked.");
    }

    const updated = await this.prisma.doctorInvitation.update({
      where: { id: invite.id },
      data: {
        revokedAt: new Date(),
        revokedByUserId: principal.userId,
      },
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "DOCTOR_INVITATION_REVOKED",
      resourceType: "DOCTOR_INVITATION",
      resourceId: invite.id,
      clinicId: admin.clinicId,
      outcome: "SUCCESS",
      ipAddress,
    });

    return {
      invitationId: updated.id,
      status: "REVOKED",
      revokedAt: updated.revokedAt,
    };
  }

  async listDevEmails(principal: AuthenticatedPrincipal) {
    const admin = await this.requireAdminScope(principal);
    return {
      provider: this.mail.getMailProvider(),
      emails: this.mail.getDevEmailsForClinic(admin.clinicId),
    };
  }
}
