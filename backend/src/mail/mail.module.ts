import {
  ForbiddenException,
  Global,
  Inject,
  Injectable,
  Logger,
  Module,
  ServiceUnavailableException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as crypto from "node:crypto";
import * as nodemailer from "nodemailer";

export interface SendDoctorInviteEmailInput {
  clinicId: string;
  clinicName: string;
  clinicCode: string;
  toEmail: string;
  doctorName: string;
  specialty: string;
  roleInClinic: string;
  activationUrl: string;
  expiresAt: Date;
  isResend?: boolean;
}

export interface DevEmailMessage {
  id: string;
  clinicId: string;
  toEmail: string;
  subject: string;
  textBody: string;
  htmlBody: string;
  activationUrl: string;
  sentAt: string;
  isResend: boolean;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly devOutbox: DevEmailMessage[] = [];

  constructor(
    @Inject(ConfigService) private readonly config: ConfigService,
  ) {}

  isProduction(): boolean {
    return (this.config.get<string>("NODE_ENV") ?? "development") === "production";
  }

  getMailProvider(): "smtp" | "dev_inbox" {
    const configured = (this.config.get<string>("MAIL_PROVIDER") ?? "").trim().toLowerCase();
    if (this.isProduction()) {
      return "smtp";
    }
    return configured === "smtp" ? "smtp" : "dev_inbox";
  }

  isDevMailboxAvailable(): boolean {
    return !this.isProduction() && this.getMailProvider() === "dev_inbox";
  }

  getFrontendBaseUrl(): string {
    return (
      this.config.get<string>("FRONTEND_URL")?.replace(/\/$/, "") ||
      "http://localhost:5173"
    );
  }

  async sendDoctorInvitationEmail(input: SendDoctorInviteEmailInput): Promise<{
    delivered: boolean;
    provider: "smtp" | "dev_inbox";
    messageId: string;
  }> {
    const provider = this.getMailProvider();
    const subject = input.isResend
      ? `[Resent] Activate your HerVoice Care clinician account — ${input.clinicName}`
      : `Activate your HerVoice Care clinician account — ${input.clinicName}`;

    const expiresText = input.expiresAt.toISOString();
    const textBody = [
      `Hello ${input.doctorName},`,
      "",
      `A clinic administrator at ${input.clinicName} (${input.clinicCode}) has verified your credentials and invited you to join HerVoice Care (${input.specialty} · ${input.roleInClinic}).`,
      "",
      "Activate your clinician account using this single-use link:",
      input.activationUrl,
      "",
      `Important: You will be asked to confirm your verified medical license number before setting your password. This link expires on ${expiresText}.`,
      "",
      "If you did not expect this invitation, please contact the clinic administrator.",
    ].join("\n");

    const htmlBody = `
      <div style="font-family: 'DM Sans', Arial, sans-serif; color: #103b34; background: #f6f9f4; padding: 24px;">
        <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #cedfd7; border-radius: 16px; padding: 28px;">
          <h2 style="margin: 0 0 12px; color: #084a40;">HerVoice Care — Clinician Invitation</h2>
          <p style="margin: 0 0 12px;">Hello <strong>${escapeHtml(input.doctorName)}</strong>,</p>
          <p style="margin: 0 0 16px; color: #49645b;">
            A clinic administrator at <strong>${escapeHtml(input.clinicName)}</strong> (${escapeHtml(input.clinicCode)}) verified your registration for
            <strong>${escapeHtml(input.specialty)}</strong> (${escapeHtml(input.roleInClinic)}).
          </p>
          <p style="margin: 20px 0;">
            <a href="${escapeHtml(input.activationUrl)}" style="display: inline-block; background: #084a40; color: #ffffff; text-decoration: none; font-weight: 700; padding: 12px 20px; border-radius: 12px;">
              Verify Identity &amp; Activate Account
            </a>
          </p>
          <p style="margin: 0 0 8px; font-size: 13px; color: #49645b;">
            You will be asked to confirm your medical license number before choosing your password.
          </p>
          <p style="margin: 0; font-size: 12px; color: #5d706a;">
            Single-use link expires: ${escapeHtml(expiresText)}
          </p>
        </div>
      </div>
    `;

    if (provider === "smtp") {
      const host = this.config.get<string>("SMTP_HOST")?.trim();
      if (!host) {
        throw new ServiceUnavailableException(
          "SMTP mail delivery is selected, but SMTP_HOST is not configured.",
        );
      }
      const port = Number(this.config.get<string>("SMTP_PORT") ?? "587");
      const secure =
        (this.config.get<string>("SMTP_SECURE") ?? "false").toLowerCase() === "true";
      const user = this.config.get<string>("SMTP_USER")?.trim();
      const pass = this.config.get<string>("SMTP_PASS");
      const from =
        this.config.get<string>("MAIL_FROM")?.trim() ||
        "HerVoice Care <no-reply@hervoice.local>";

      const transporter = nodemailer.createTransport({
        host,
        port: Number.isFinite(port) ? port : 587,
        secure,
        ...(user && pass ? { auth: { user, pass } } : {}),
      });

      const info = await transporter.sendMail({
        from,
        to: input.toEmail,
        subject,
        text: textBody,
        html: htmlBody,
      });

      this.logger.log(
        JSON.stringify({
          type: "smtp_mail_sent",
          clinicId: input.clinicId,
          recipientDomain: input.toEmail.split("@")[1] ?? "unknown",
          messageId: info.messageId,
          isResend: Boolean(input.isResend),
        }),
      );

      return {
        delivered: true,
        provider: "smtp",
        messageId: info.messageId,
      };
    }

    if (this.isProduction()) {
      throw new ServiceUnavailableException(
        "Development email inbox is disabled in production.",
      );
    }

    const messageId = `devmail-${crypto.randomUUID()}`;
    this.devOutbox.unshift({
      id: messageId,
      clinicId: input.clinicId,
      toEmail: input.toEmail,
      subject,
      textBody,
      htmlBody,
      activationUrl: input.activationUrl,
      sentAt: new Date().toISOString(),
      isResend: Boolean(input.isResend),
    });
    if (this.devOutbox.length > 50) {
      this.devOutbox.length = 50;
    }

    // Never log the raw invite token or activation URL even in dev logs.
    this.logger.log(
      JSON.stringify({
        type: "dev_mail_queued",
        clinicId: input.clinicId,
        recipientDomain: input.toEmail.split("@")[1] ?? "unknown",
        messageId,
        isResend: Boolean(input.isResend),
      }),
    );

    return {
      delivered: true,
      provider: "dev_inbox",
      messageId,
    };
  }

  getDevEmailsForClinic(clinicId: string): DevEmailMessage[] {
    if (this.isProduction()) {
      throw new ForbiddenException("Development mailbox is disabled in production.");
    }
    return this.devOutbox.filter((msg) => msg.clinicId === clinicId);
  }
}

@Global()
@Module({
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
