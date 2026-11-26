import { Global, Inject, Injectable, Logger, Module } from "@nestjs/common";
import { AuditOutcome, Prisma, UserRole } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

const SENSITIVE_META_KEYS = new Set([
  "password",
  "passwordhash",
  "token",
  "privatenotes",
  "encryptedcontent",
  "symptoms",
  "clinicalnotes",
  "medicalhistorynote",
  "authorization",
  "cookie",
]);

function sanitizeMetadata(
  input?: Record<string, unknown>,
): Prisma.InputJsonValue | undefined {
  if (!input) return undefined;
  const safe: Record<string, string | number | boolean | null> = {};
  for (const [k, v] of Object.entries(input)) {
    if (SENSITIVE_META_KEYS.has(k.toLowerCase())) {
      safe[k] = "[REDACTED]";
    } else if (
      typeof v === "string" ||
      typeof v === "number" ||
      typeof v === "boolean" ||
      v === null
    ) {
      safe[k] = v;
    } else {
      safe[k] = "[OMITTED]";
    }
  }
  return safe;
}

export interface AuditEventInput {
  actorUserId?: string;
  actorRole?: UserRole;
  action: string;
  resourceType: string;
  resourceId?: string;
  clinicId?: string;
  outcome: AuditOutcome;
  ipAddress?: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async record(event: AuditEventInput): Promise<void> {
    const safeMeta = sanitizeMetadata(event.metadata);
    try {
      await this.prisma.auditLog.create({
        data: {
          actorUserId: event.actorUserId ?? null,
          actorRole: event.actorRole ?? null,
          action: event.action,
          resourceType: event.resourceType,
          resourceId: event.resourceId ?? null,
          clinicId: event.clinicId ?? null,
          outcome: event.outcome,
          ipAddress: event.ipAddress ?? null,
          metadataSafeJson: safeMeta,
        },
      });
    } catch (err) {
      this.logger.warn(
        JSON.stringify({
          event: "audit_write_failed",
          action: event.action,
          error: err instanceof Error ? err.message : "unknown",
        }),
      );
    }

    this.logger.log(
      JSON.stringify({
        type: "audit",
        action: event.action,
        resourceType: event.resourceType,
        resourceId: event.resourceId ?? null,
        outcome: event.outcome,
        actorRole: event.actorRole ?? "ANONYMOUS",
      }),
    );
  }
}

@Global()
@Module({
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
