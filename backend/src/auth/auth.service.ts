import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  AccountStatus,
  LanguageCode,
  UserRole,
  VerificationChannel,
  VerificationPurpose,
} from "@prisma/client";
import type { Response } from "express";
import { AuditService } from "../audit/audit.module";
import { CryptoService } from "../common/crypto/crypto.service";
import { toUiLanguageCode } from "../common/language.util";
import type { AuthenticatedPrincipal } from "../common/decorators/auth-user.decorator";
import {
  CSRF_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from "../common/guards/session-auth.guard";
import { MailService } from "../mail/mail.module";
import { PrismaService } from "../prisma/prisma.service";
import type {
  AcceptDoctorInviteDto,
  CreateDoctorInvitationDto,
  LoginDto,
  PatientRegisterDto,
  VerifyPatientAccountDto,
} from "./dto/auth.dto";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

export interface SessionMeta {
  ipAddress?: string;
  userAgent?: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(CryptoService) private readonly crypto: CryptoService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(ConfigService) private readonly config: ConfigService,
    @Inject(MailService) private readonly mail: MailService,
  ) {}

  private maskEmail(email: string): string {
    const [local, domain] = email.split("@");
    if (!local || !domain) return "***";
    const visible = local.slice(0, Math.min(2, local.length));
    return `${visible}***@${domain}`;
  }

  private normalizeEmail(email?: string): string | undefined {
    const trimmed = email?.trim().toLowerCase();
    return trimmed ? trimmed : undefined;
  }

  private normalizePhone(phone?: string): string | undefined {
    const cleaned = phone?.replace(/[\s-]/g, "").trim();
    return cleaned ? cleaned : undefined;
  }

  private isSecureCookie(): boolean {
    return (
      (this.config.get<string>("COOKIE_SECURE") ?? "false").toLowerCase() ===
      "true"
    );
  }

  private sessionTtlMs(): number {
    const hours = Number(this.config.get<string>("SESSION_TTL_HOURS") ?? "12");
    return (Number.isFinite(hours) && hours > 0 ? hours : 12) * 3600 * 1000;
  }

  private attachAuthCookies(
    res: Response,
    rawSessionToken: string,
    rawCsrfToken: string,
    expiresAt: Date,
  ) {
    const secure = this.isSecureCookie();
    res.cookie(SESSION_COOKIE_NAME, rawSessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      expires: expiresAt,
    });
    // CSRF cookie must be readable by the SPA so it can mirror into X-CSRF-Token header.
    res.cookie(CSRF_COOKIE_NAME, rawCsrfToken, {
      httpOnly: false,
      sameSite: "lax",
      secure,
      path: "/",
      expires: expiresAt,
    });
  }

  clearAuthCookies(res: Response) {
    const secure = this.isSecureCookie();
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
    });
    res.clearCookie(CSRF_COOKIE_NAME, {
      httpOnly: false,
      sameSite: "lax",
      secure,
      path: "/",
    });
  }

  private async createUserSession(
    userId: string,
    res: Response,
    meta: SessionMeta,
  ): Promise<string> {
    const rawSessionToken = this.crypto.generateOpaqueToken(32);
    const rawCsrfToken = this.crypto.generateOpaqueToken(24);
    const expiresAt = new Date(Date.now() + this.sessionTtlMs());

    await this.prisma.session.create({
      data: {
        userId,
        tokenHash: this.crypto.hmacHash(rawSessionToken),
        csrfTokenHash: this.crypto.hmacHash(rawCsrfToken),
        expiresAt,
        ipAddress: meta.ipAddress ?? null,
        userAgent: meta.userAgent ?? null,
      },
    });

    this.attachAuthCookies(res, rawSessionToken, rawCsrfToken, expiresAt);
    return rawCsrfToken;
  }

  async registerPatient(dto: PatientRegisterDto, meta: SessionMeta) {
    const email = this.normalizeEmail(dto.email);
    const phone = this.normalizePhone(dto.phone);

    if (!email && !phone) {
      throw new BadRequestException(
        "Provide either a valid email address or phone number.",
      );
    }

    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [
          ...(email ? [{ email }] : []),
          ...(phone ? [{ phone }] : []),
        ],
      },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException(
        "An account with this email or phone already exists.",
      );
    }

    const passwordHash = await this.crypto.hashPassword(dto.password);
    const channel =
      dto.verificationChannel ??
      (email ? VerificationChannel.EMAIL : VerificationChannel.PHONE);
    const target = channel === VerificationChannel.EMAIL ? (email ?? phone!) : (phone ?? email!);
    const rawCode = this.crypto.generateSixDigitCode();
    const codeHash = this.crypto.hmacHash(rawCode);
    const displayName = dto.fullName.trim().split(/\s+/)[0] || "Patient";

    // Role is ALWAYS hardcoded to PATIENT server-side; never trusted from client input.
    const createdUser = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: email ?? null,
          phone: phone ?? null,
          passwordHash,
          role: UserRole.PATIENT,
          status: AccountStatus.PENDING_VERIFICATION,
        },
      });

      const patient = await tx.patientProfile.create({
        data: {
          userId: user.id,
          fullName: dto.fullName.trim(),
          displayName,
          age: dto.age ?? null,
          city: dto.city?.trim() ?? null,
          phone: dto.phone?.trim() ?? null,
        },
      });

      await tx.communicationPreference.create({
        data: {
          patientId: patient.id,
          preferredLanguage: dto.preferredLanguage ?? LanguageCode.ENGLISH,
        },
      });

      await tx.healthCard.create({
        data: {
          patientId: patient.id,
          basicsSummary: `${dto.fullName.trim()}${dto.age ? ` · ${dto.age}` : ""}${dto.city ? ` · ${dto.city.trim()}` : ""}`,
        },
      });

      await tx.healthCardPrivateNote.create({
        data: {
          patientId: patient.id,
          encryptedContent: this.crypto.encryptAtRest(""),
          neverShared: true,
        },
      });

      await tx.verificationToken.create({
        data: {
          userId: user.id,
          channel,
          purpose: VerificationPurpose.ACCOUNT_ACTIVATION,
          target,
          codeHash,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
      });

      return user;
    });

    await this.audit.record({
      actorUserId: createdUser.id,
      actorRole: UserRole.PATIENT,
      action: "PATIENT_REGISTERED",
      resourceType: "USER",
      resourceId: createdUser.id,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      metadata: { channel },
    });

    const isDevLog =
      this.config.get<string>("NODE_ENV") !== "production" &&
      (this.config.get<string>("AUTH_VERIFICATION_MODE") ?? "dev_log") ===
        "dev_log";

    if (isDevLog) {
      this.logger.log(
        JSON.stringify({
          type: "dev_verification_dispatch",
          userId: createdUser.id,
          channel,
        }),
      );
    }

    return {
      requiresVerification: true,
      channel,
      identifier: target,
      message:
        "Account created. Verify your 6-digit activation code to sign in.",
      ...(isDevLog ? { devVerificationCode: rawCode } : {}),
    };
  }

  async verifyPatientAccount(
    dto: VerifyPatientAccountDto,
    res: Response,
    meta: SessionMeta,
  ) {
    const emailCandidate = this.normalizeEmail(dto.identifier);
    const phoneCandidate = this.normalizePhone(dto.identifier);

    const user = await this.prisma.user.findFirst({
      where: {
        role: UserRole.PATIENT,
        OR: [
          ...(emailCandidate ? [{ email: emailCandidate }] : []),
          ...(phoneCandidate ? [{ phone: phoneCandidate }] : []),
        ],
      },
      include: {
        verificationTokens: {
          where: {
            purpose: VerificationPurpose.ACCOUNT_ACTIVATION,
            consumedAt: null,
          },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!user || user.verificationTokens.length === 0) {
      throw new BadRequestException("Invalid or expired verification code.");
    }

    const token = user.verificationTokens[0];
    const submittedHash = this.crypto.hmacHash(dto.code.trim());
    const valid =
      token.expiresAt.getTime() > Date.now() &&
      this.crypto.timingSafeEqualHex(submittedHash, token.codeHash);

    if (!valid) {
      await this.audit.record({
        actorUserId: user.id,
        actorRole: user.role,
        action: "PATIENT_VERIFY_FAILED",
        resourceType: "VERIFICATION_TOKEN",
        resourceId: token.id,
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
      });
      throw new BadRequestException("Invalid or expired verification code.");
    }

    await this.prisma.$transaction([
      this.prisma.verificationToken.update({
        where: { id: token.id },
        data: { consumedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: {
          status: AccountStatus.ACTIVE,
          verifiedAt: new Date(),
        },
      }),
    ]);

    const csrfToken = await this.createUserSession(user.id, res, meta);
    await this.audit.record({
      actorUserId: user.id,
      actorRole: UserRole.PATIENT,
      action: "PATIENT_VERIFIED",
      resourceType: "USER",
      resourceId: user.id,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
    });

    const profile = await this.buildMeResponse(user.id);
    return { ...profile, csrfToken };
  }

  private async authenticateByRole(
    dto: LoginDto,
    expectedRole: UserRole,
    meta: SessionMeta,
  ) {
    const emailCandidate = this.normalizeEmail(dto.identifier);
    const phoneCandidate = this.normalizePhone(dto.identifier);

    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          ...(emailCandidate ? [{ email: emailCandidate }] : []),
          ...(phoneCandidate ? [{ phone: phoneCandidate }] : []),
        ],
      },
    });

    if (!user || user.role !== expectedRole) {
      await this.audit.record({
        action: `${expectedRole}_LOGIN_FAILED`,
        resourceType: "SESSION",
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
        metadata: { reason: "invalid_credentials_or_role" },
      });
      throw new UnauthorizedException("Invalid email/phone or password.");
    }

    if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
      await this.audit.record({
        actorUserId: user.id,
        actorRole: user.role,
        action: `${expectedRole}_LOGIN_LOCKED`,
        resourceType: "SESSION",
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
      });
      throw new ForbiddenException(
        "Account temporarily locked after repeated failed attempts. Try again in 15 minutes.",
      );
    }

    if (user.status === AccountStatus.PENDING_VERIFICATION) {
      throw new ForbiddenException(
        "Account verification required before sign in.",
      );
    }

    if (user.status !== AccountStatus.ACTIVE) {
      throw new ForbiddenException("Account is not active.");
    }

    const passwordOk = await this.crypto.verifyPassword(
      user.passwordHash,
      dto.password,
    );

    if (!passwordOk) {
      const nextAttempts = user.failedLoginAttempts + 1;
      const lockedUntil =
        nextAttempts >= MAX_FAILED_ATTEMPTS
          ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000)
          : null;

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: nextAttempts,
          lockedUntil,
        },
      });

      await this.audit.record({
        actorUserId: user.id,
        actorRole: user.role,
        action: `${expectedRole}_LOGIN_FAILED`,
        resourceType: "SESSION",
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
        metadata: { failedAttempts: nextAttempts },
      });

      throw new UnauthorizedException("Invalid email/phone or password.");
    }

    if (user.failedLoginAttempts > 0 || user.lockedUntil) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: 0, lockedUntil: null },
      });
    }

    return user;
  }

  async loginPatient(dto: LoginDto, res: Response, meta: SessionMeta) {
    const user = await this.authenticateByRole(dto, UserRole.PATIENT, meta);
    const csrfToken = await this.createUserSession(user.id, res, meta);

    await this.audit.record({
      actorUserId: user.id,
      actorRole: user.role,
      action: "PATIENT_LOGIN",
      resourceType: "SESSION",
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
    });

    const me = await this.buildMeResponse(user.id);
    return { ...me, csrfToken };
  }

  async loginDoctor(dto: LoginDto, res: Response, meta: SessionMeta) {
    const user = await this.authenticateByRole(dto, UserRole.DOCTOR, meta);

    const doctorProfile = await this.prisma.doctorProfile.findUnique({
      where: { userId: user.id },
      include: {
        clinicMemberships: {
          where: { isActive: true },
          include: { clinic: true },
        },
      },
    });

    if (!doctorProfile || doctorProfile.clinicMemberships.length === 0) {
      await this.audit.record({
        actorUserId: user.id,
        actorRole: UserRole.DOCTOR,
        action: "DOCTOR_LOGIN_NO_CLINIC_MEMBERSHIP",
        resourceType: "CLINIC_MEMBERSHIP",
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
      });
      throw new ForbiddenException(
        "No verified clinic membership found for this doctor account.",
      );
    }

    const csrfToken = await this.createUserSession(user.id, res, meta);
    await this.audit.record({
      actorUserId: user.id,
      actorRole: user.role,
      action: "DOCTOR_LOGIN",
      resourceType: "SESSION",
      clinicId: doctorProfile.clinicMemberships[0]?.clinicId,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
    });

    const me = await this.buildMeResponse(user.id);
    return { ...me, csrfToken };
  }

  async loginClinicAdmin(dto: LoginDto, res: Response, meta: SessionMeta) {
    const user = await this.authenticateByRole(dto, UserRole.CLINIC_ADMIN, meta);

    const adminProfile = await this.prisma.clinicAdminProfile.findUnique({
      where: { userId: user.id },
      include: { clinic: true },
    });

    if (!adminProfile) {
      await this.audit.record({
        actorUserId: user.id,
        actorRole: UserRole.CLINIC_ADMIN,
        action: "CLINIC_ADMIN_LOGIN_NO_CLINIC",
        resourceType: "CLINIC_ADMIN_PROFILE",
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
      });
      throw new ForbiddenException(
        "No verified clinic assignment found for this administrator account.",
      );
    }

    const csrfToken = await this.createUserSession(user.id, res, meta);
    await this.audit.record({
      actorUserId: user.id,
      actorRole: user.role,
      action: "CLINIC_ADMIN_LOGIN",
      resourceType: "SESSION",
      clinicId: adminProfile.clinicId,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
    });

    const me = await this.buildMeResponse(user.id);
    return { ...me, csrfToken };
  }

  async createDoctorInvitation(
    principal: AuthenticatedPrincipal,
    dto: CreateDoctorInvitationDto,
    meta: SessionMeta,
  ) {
    const email = this.normalizeEmail(dto.email);
    if (!email) {
      throw new BadRequestException("Valid email required.");
    }

    const adminProfile = await this.prisma.clinicAdminProfile.findUnique({
      where: { userId: principal.userId },
      include: { clinic: true },
    });

    if (!adminProfile) {
      throw new ForbiddenException(
        "Clinic administrator is not assigned to a verified clinic.",
      );
    }

    if (dto.clinicId && dto.clinicId !== adminProfile.clinicId) {
      await this.audit.record({
        actorUserId: principal.userId,
        actorRole: principal.role,
        action: "CROSS_CLINIC_INVITATION_DENIED",
        resourceType: "CLINIC",
        resourceId: dto.clinicId,
        clinicId: adminProfile.clinicId,
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
      });
      throw new ForbiddenException(
        "Clinic administrators can only invite doctors to their assigned clinic.",
      );
    }

    if (!dto.identityVerifiedByAdmin) {
      throw new BadRequestException(
        "Clinician identity and medical license verification confirmation is required.",
      );
    }

    const clinic = adminProfile.clinic;
    const normalizedLicense = dto.licenseNumber.trim().toUpperCase();

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existingUser) {
      throw new ConflictException("A user with this email already exists.");
    }

    const existingDoctorByLicense = await this.prisma.doctorProfile.findFirst({
      where: {
        licenseNumber: {
          equals: normalizedLicense,
          mode: "insensitive",
        },
      },
      select: { id: true },
    });
    if (existingDoctorByLicense) {
      throw new ConflictException(
        "A doctor with this medical license number is already registered.",
      );
    }

    const existingPendingInvite = await this.prisma.doctorInvitation.findFirst({
      where: {
        clinicId: clinic.id,
        acceptedAt: null,
        revokedAt: null,
        expiresAt: { gt: new Date() },
        OR: [
          { email },
          {
            licenseNumber: {
              equals: normalizedLicense,
              mode: "insensitive",
            },
          },
        ],
      },
      select: { id: true },
    });
    if (existingPendingInvite) {
      throw new ConflictException(
        "An active pending invitation already exists for this email or medical license number.",
      );
    }

    const rawInviteToken = this.crypto.generateOpaqueToken(32);
    const expiresAt = new Date(Date.now() + 72 * 3600 * 1000);
    const roleInClinic = dto.roleInClinic ?? "CLINICIAN";

    const invite = await this.prisma.doctorInvitation.create({
      data: {
        clinicId: clinic.id,
        email,
        fullName: dto.fullName.trim(),
        licenseNumber: dto.licenseNumber.trim(),
        specialty: dto.specialty.trim(),
        roleInClinic,
        identityVerifiedByAdmin: true,
        verificationNote: dto.verificationNote?.trim() || null,
        inviteTokenHash: this.crypto.hmacHash(rawInviteToken),
        invitedByUserId: principal.userId,
        lastSentAt: new Date(),
        expiresAt,
      },
    });

    const activationUrl = `${this.mail.getFrontendBaseUrl()}/doctor/accept-invite?token=${encodeURIComponent(
      rawInviteToken,
    )}`;

    const emailResult = await this.mail.sendDoctorInvitationEmail({
      clinicId: clinic.id,
      clinicName: clinic.name,
      clinicCode: clinic.code,
      toEmail: invite.email,
      doctorName: invite.fullName,
      specialty: invite.specialty,
      roleInClinic: invite.roleInClinic,
      activationUrl,
      expiresAt,
      isResend: false,
    });

    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "DOCTOR_INVITATION_CREATED",
      resourceType: "DOCTOR_INVITATION",
      resourceId: invite.id,
      clinicId: clinic.id,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      metadata: {
        roleInClinic: invite.roleInClinic,
        mailProvider: emailResult.provider,
        identityVerifiedByAdmin: true,
      },
    });

    return {
      invitationId: invite.id,
      clinicId: clinic.id,
      clinicName: clinic.name,
      clinicCode: clinic.code,
      email: invite.email,
      fullName: invite.fullName,
      specialty: invite.specialty,
      roleInClinic: invite.roleInClinic,
      status: "PENDING",
      expiresAt: invite.expiresAt,
      mailProvider: emailResult.provider,
      devMailboxAvailable: this.mail.isDevMailboxAvailable(),
    };
  }

  async previewDoctorInvitation(rawToken: string) {
    const trimmed = rawToken.trim();
    if (trimmed.length < 12) {
      return { valid: false, status: "INVALID" as const };
    }

    const inviteTokenHash = this.crypto.hmacHash(trimmed);
    const invite = await this.prisma.doctorInvitation.findUnique({
      where: { inviteTokenHash },
      include: {
        clinic: {
          select: { id: true, code: true, name: true, city: true },
        },
      },
    });

    if (!invite) {
      return { valid: false, status: "INVALID" as const };
    }

    if (invite.revokedAt !== null) {
      return {
        valid: false,
        status: "REVOKED" as const,
        clinicName: invite.clinic.name,
        clinicCode: invite.clinic.code,
        clinicCity: invite.clinic.city,
      };
    }

    if (invite.acceptedAt !== null) {
      return {
        valid: false,
        status: "ACCEPTED" as const,
        clinicName: invite.clinic.name,
        clinicCode: invite.clinic.code,
        clinicCity: invite.clinic.city,
      };
    }

    if (invite.expiresAt.getTime() <= Date.now()) {
      return {
        valid: false,
        status: "EXPIRED" as const,
        clinicName: invite.clinic.name,
        clinicCode: invite.clinic.code,
        clinicCity: invite.clinic.city,
      };
    }

    if (!invite.identityVerifiedByAdmin) {
      return {
        valid: false,
        status: "UNVERIFIED" as const,
        clinicName: invite.clinic.name,
        clinicCode: invite.clinic.code,
        clinicCity: invite.clinic.city,
      };
    }

    return {
      valid: true,
      status: "PENDING" as const,
      clinicName: invite.clinic.name,
      clinicCode: invite.clinic.code,
      clinicCity: invite.clinic.city,
      fullName: invite.fullName,
      emailMasked: this.maskEmail(invite.email),
      specialty: invite.specialty,
      roleInClinic: invite.roleInClinic,
      expiresAt: invite.expiresAt,
    };
  }

  async acceptDoctorInvite(dto: AcceptDoctorInviteDto, meta: SessionMeta) {
    const inviteTokenHash = this.crypto.hmacHash(dto.inviteToken.trim());
    const invite = await this.prisma.doctorInvitation.findUnique({
      where: { inviteTokenHash },
      include: { clinic: true },
    });

    if (!invite) {
      await this.audit.record({
        action: "DOCTOR_INVITE_ACCEPT_DENIED",
        resourceType: "DOCTOR_INVITATION",
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
        metadata: { reason: "INVITE_INVALID" },
      });
      throw new BadRequestException({
        message: "Invalid doctor invitation link or token.",
        reason: "INVITE_INVALID",
      });
    }

    if (invite.revokedAt !== null) {
      await this.audit.record({
        action: "DOCTOR_INVITE_ACCEPT_DENIED",
        resourceType: "DOCTOR_INVITATION",
        resourceId: invite.id,
        clinicId: invite.clinicId,
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
        metadata: { reason: "INVITE_REVOKED" },
      });
      throw new BadRequestException({
        message: "This invitation has been revoked by the clinic administrator.",
        reason: "INVITE_REVOKED",
      });
    }

    if (invite.acceptedAt !== null) {
      await this.audit.record({
        action: "DOCTOR_INVITE_ACCEPT_DENIED",
        resourceType: "DOCTOR_INVITATION",
        resourceId: invite.id,
        clinicId: invite.clinicId,
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
        metadata: { reason: "INVITE_ALREADY_USED" },
      });
      throw new BadRequestException({
        message: "This single-use invitation has already been activated.",
        reason: "INVITE_ALREADY_USED",
      });
    }

    if (invite.expiresAt.getTime() <= Date.now()) {
      await this.audit.record({
        action: "DOCTOR_INVITE_ACCEPT_DENIED",
        resourceType: "DOCTOR_INVITATION",
        resourceId: invite.id,
        clinicId: invite.clinicId,
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
        metadata: { reason: "INVITE_EXPIRED" },
      });
      throw new BadRequestException({
        message: "This invitation has expired. Ask your clinic administrator to resend it.",
        reason: "INVITE_EXPIRED",
      });
    }

    if (!invite.identityVerifiedByAdmin || !dto.confirmIdentityAndClinic) {
      throw new ForbiddenException({
        message: "Required clinic identity verification is incomplete.",
        reason: "VERIFICATION_REQUIRED",
      });
    }

    if (
      dto.licenseNumberConfirmation.trim().toUpperCase() !==
      invite.licenseNumber.trim().toUpperCase()
    ) {
      await this.audit.record({
        action: "DOCTOR_INVITE_VERIFICATION_FAILED",
        resourceType: "DOCTOR_INVITATION",
        resourceId: invite.id,
        clinicId: invite.clinicId,
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
        metadata: { reason: "LICENSE_MISMATCH" },
      });
      throw new ForbiddenException({
        message:
          "Entered medical license number does not match the verified clinic invitation record.",
        reason: "LICENSE_MISMATCH",
      });
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: invite.email },
      select: { id: true },
    });
    if (existingUser) {
      throw new ConflictException("Doctor account already exists.");
    }

    const existingLicense = await this.prisma.doctorProfile.findFirst({
      where: {
        licenseNumber: {
          equals: invite.licenseNumber.trim(),
          mode: "insensitive",
        },
      },
      select: { id: true },
    });
    if (existingLicense) {
      throw new ConflictException(
        "A doctor profile with this license number already exists.",
      );
    }

    const passwordHash = await this.crypto.hashPassword(dto.password);
    const now = new Date();

    const createdUser = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.doctorInvitation.updateMany({
        where: {
          id: invite.id,
          acceptedAt: null,
          revokedAt: null,
          expiresAt: { gt: now },
        },
        data: { acceptedAt: now },
      });

      if (updated.count !== 1) {
        throw new ConflictException("Invitation is no longer available.");
      }

      const user = await tx.user.create({
        data: {
          email: invite.email,
          passwordHash,
          role: UserRole.DOCTOR,
          status: AccountStatus.ACTIVE,
          verifiedAt: now,
        },
      });

      const doctorProfile = await tx.doctorProfile.create({
        data: {
          userId: user.id,
          fullName: invite.fullName,
          licenseNumber: invite.licenseNumber,
          specialty: invite.specialty,
          preferredLanguage: dto.preferredLanguage ?? LanguageCode.ENGLISH,
        },
      });

      await tx.clinicMembership.create({
        data: {
          doctorId: doctorProfile.id,
          clinicId: invite.clinicId,
          roleInClinic: invite.roleInClinic,
          isActive: true,
          verifiedAt: now,
        },
      });

      return user;
    });

    await this.audit.record({
      actorUserId: createdUser.id,
      actorRole: UserRole.DOCTOR,
      action: "DOCTOR_INVITE_ACCEPTED",
      resourceType: "DOCTOR_PROFILE",
      resourceId: invite.id,
      clinicId: invite.clinicId,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      metadata: {
        roleInClinic: invite.roleInClinic,
      },
    });

    return {
      activated: true,
      email: createdUser.email,
      fullName: invite.fullName,
      specialty: invite.specialty,
      clinicName: invite.clinic.name,
      clinicCode: invite.clinic.code,
      roleInClinic: invite.roleInClinic,
      redirectTo: "/doctor/sign-in",
    };
  }

  async logout(
    principal: AuthenticatedPrincipal,
    res: Response,
    meta: SessionMeta,
  ) {
    await this.prisma.session.update({
      where: { id: principal.sessionId },
      data: { revokedAt: new Date() },
    });
    this.clearAuthCookies(res);
    await this.audit.record({
      actorUserId: principal.userId,
      actorRole: principal.role,
      action: "LOGOUT",
      resourceType: "SESSION",
      resourceId: principal.sessionId,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
    });
    return { ok: true };
  }

  async buildMeResponse(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        verifiedAt: true,
        patientProfile: {
          include: {
            communicationPreference: true,
          },
        },
        doctorProfile: {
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
        },
        clinicAdminProfile: {
          include: {
            clinic: {
              select: { id: true, code: true, name: true, city: true, address: true },
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException("Account not found.");
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        verifiedAt: user.verifiedAt,
      },
      patientProfile: user.patientProfile
        ? {
            id: user.patientProfile.id,
            fullName: user.patientProfile.fullName,
            displayName: user.patientProfile.displayName,
            age: user.patientProfile.age,
            city: user.patientProfile.city,
            phone: user.patientProfile.phone,
            preferences: user.patientProfile.communicationPreference
              ? {
                  ...user.patientProfile.communicationPreference,
                  languageCode: toUiLanguageCode(
                    user.patientProfile.communicationPreference.preferredLanguage,
                  ),
                }
              : null,
          }
        : null,
      doctorProfile: user.doctorProfile
        ? {
            id: user.doctorProfile.id,
            fullName: user.doctorProfile.fullName,
            licenseNumber: user.doctorProfile.licenseNumber,
            specialty: user.doctorProfile.specialty,
            preferredLanguage: user.doctorProfile.preferredLanguage,
            languageCode: toUiLanguageCode(user.doctorProfile.preferredLanguage),
            notificationsEnabled: user.doctorProfile.notificationsEnabled,
            clinics: user.doctorProfile.clinicMemberships.map((m) => ({
              id: m.clinic.id,
              code: m.clinic.code,
              name: m.clinic.name,
              city: m.clinic.city,
              roleInClinic: m.roleInClinic,
            })),
          }
        : null,
      adminProfile: user.clinicAdminProfile
        ? {
            id: user.clinicAdminProfile.id,
            fullName: user.clinicAdminProfile.fullName,
            preferredLanguage: user.clinicAdminProfile.preferredLanguage,
            languageCode: toUiLanguageCode(user.clinicAdminProfile.preferredLanguage),
            clinic: user.clinicAdminProfile.clinic,
          }
        : null,
    };
  }

  async getSessionInfo(
    principal: AuthenticatedPrincipal,
    csrfCookieValue?: string,
  ) {
    const me = await this.buildMeResponse(principal.userId);
    return {
      ...me,
      csrfToken: csrfCookieValue ?? null,
    };
  }
}
