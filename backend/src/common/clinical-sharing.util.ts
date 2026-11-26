import type {
  AppointmentStatus,
  LanguageCode,
} from "@prisma/client";
import { toUiLanguageCode } from "./language.util";

export type SharingAccessStatus = "ACTIVE" | "UNAPPROVED" | "REVOKED" | "EXPIRED";

export interface SharingPermissionRecord {
  shareBasics: boolean;
  shareSymptoms: boolean;
  shareMedicines: boolean;
  shareHistory: boolean;
  sharePrivateNotes: boolean;
  isApproved: boolean;
  durationMinutes: number;
  approvedAt: Date | null;
  expiresAt: Date | null;
  revokedAt: Date | null;
  requestedMoreInfoAt: Date | null;
}

export interface TemporaryVisitGrantRecord {
  id: string;
  expiresAt: Date;
  redeemedAt: Date | null;
  sessionExpiresAt: Date | null;
  revokedAt: Date | null;
  openedAt: Date | null;
  createdAt: Date;
}

export interface HealthCardProjectionInput {
  patient: {
    id: string;
    fullName: string;
    displayName: string;
    age: number | null;
    city: string | null;
    communicationPreference: {
      preferredLanguage: LanguageCode;
      supportsWritten: boolean;
      supportsVisualPrompts: boolean;
      supportsSignInterpreter: boolean;
    } | null;
    healthCard: {
      basicsSummary: string | null;
      visitReason: string | null;
      symptomsJson: unknown;
      medicinesJson: unknown;
      allergiesJson: unknown;
      medicalHistoryNote: string | null;
    } | null;
  };
  appointment: {
    id: string;
    visitCode: string;
    status: AppointmentStatus;
    scheduledFor: Date;
    reason: string;
  };
  clinic: {
    id: string;
    code: string;
    name: string;
    city?: string;
  };
  permission: SharingPermissionRecord | null;
  activeGrant?: TemporaryVisitGrantRecord | null;
}

export function getSharingAccessState(
  permission: Pick<
    SharingPermissionRecord,
    "isApproved" | "revokedAt" | "expiresAt"
  > | null,
  now = new Date(),
): SharingAccessStatus {
  if (!permission || !permission.isApproved) {
    return permission?.revokedAt ? "REVOKED" : "UNAPPROVED";
  }
  if (permission.revokedAt) {
    return "REVOKED";
  }
  if (permission.expiresAt && permission.expiresAt.getTime() <= now.getTime()) {
    return "EXPIRED";
  }
  return "ACTIVE";
}

/**
 * Extracts raw opaque token from a web scan URL (`https://.../doctor/scan-code?t=...`,
 * `/doctor/scan-code?t=...`), custom URI (`hervoice://pass?t=...`), or plain pasted token.
 */
export function extractVisitPassToken(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return "";

  if (
    trimmed.startsWith("hervoice://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    try {
      const normalizedUrl = trimmed.startsWith("hervoice://")
        ? trimmed.replace("hervoice://", "https://hervoice.local/")
        : trimmed.startsWith("/")
          ? `https://hervoice.local${trimmed}`
          : trimmed;
      const parsed = new URL(normalizedUrl);
      const tokenParam = parsed.searchParams.get("t");
      if (tokenParam) {
        return tokenParam.trim();
      }
    } catch {
      // Fallback to raw trimmed input below
    }
  }
  return trimmed;
}

/**
 * Builds the doctor-facing approved patient summary and the patient's preview
 * from a single canonical filtering implementation.
 *
 * Security invariants:
 * - Private notes are NEVER included (`privateNotesShared` is always `false`).
 * - Symptoms marked `isPrivate: true` are ALWAYS filtered out server-side.
 * - Unapproved sections are omitted (`null` / `[]`), never merely hidden in UI.
 */
export function buildApprovedSummaryProjection(
  input: HealthCardProjectionInput,
  now = new Date(),
) {
  const perm = input.permission;
  const hc = input.patient.healthCard;
  const comm = input.patient.communicationPreference;

  const rawSymptoms = Array.isArray(hc?.symptomsJson)
    ? (hc.symptomsJson as Array<Record<string, unknown>>)
    : [];
  const rawMedicines = Array.isArray(hc?.medicinesJson) ? hc.medicinesJson : [];
  const rawAllergies = Array.isArray(hc?.allergiesJson) ? hc.allergiesJson : [];

  const shareBasics = Boolean(perm?.shareBasics);
  const shareSymptoms = Boolean(perm?.shareSymptoms);
  const shareMedicines = Boolean(perm?.shareMedicines);
  const shareHistory = Boolean(perm?.shareHistory);

  const effectiveExpiry =
    input.activeGrant?.sessionExpiresAt ?? perm?.expiresAt ?? null;
  const secondsRemaining = effectiveExpiry
    ? Math.max(0, Math.floor((effectiveExpiry.getTime() - now.getTime()) / 1000))
    : 0;

  return {
    clinic: input.clinic,
    appointment: {
      id: input.appointment.id,
      visitCode: input.appointment.visitCode,
      status: input.appointment.status,
      scheduledFor: input.appointment.scheduledFor,
      reason: shareSymptoms || shareBasics ? input.appointment.reason : null,
    },
    patient: {
      id: input.patient.id,
      fullName: input.patient.fullName,
      displayName: input.patient.displayName,
      age: shareBasics ? input.patient.age : null,
      city: shareBasics ? input.patient.city : null,
      communicationPreference: comm
        ? {
            preferredLanguage: comm.preferredLanguage,
            languageCode: toUiLanguageCode(comm.preferredLanguage),
            supportsWritten: comm.supportsWritten,
            supportsVisualPrompts: comm.supportsVisualPrompts,
            supportsSignInterpreter: comm.supportsSignInterpreter,
          }
        : null,
    },
    sharing: {
      status: getSharingAccessState(perm, now),
      shareBasics,
      shareSymptoms,
      shareMedicines,
      shareHistory,
      sharePrivateNotes: false,
      durationMinutes: perm?.durationMinutes ?? 60,
      approvedAt: perm?.approvedAt ?? null,
      expiresAt: effectiveExpiry,
      secondsRemaining,
      requestedMoreInfoAt: perm?.requestedMoreInfoAt ?? null,
      sharedCount: [shareBasics, shareSymptoms, shareMedicines, shareHistory].filter(
        Boolean,
      ).length,
    },
    sharedSummary: {
      basics: shareBasics
        ? (hc?.basicsSummary ??
            [
              input.patient.fullName,
              input.patient.age ? String(input.patient.age) : null,
              input.patient.city,
            ]
              .filter(Boolean)
              .join(" · "))
        : null,
      visitReason: shareSymptoms ? (hc?.visitReason ?? null) : null,
      symptoms: shareSymptoms
        ? rawSymptoms.filter((s) => s?.isPrivate !== true)
        : [],
      medicines: shareMedicines ? rawMedicines : [],
      allergies: shareMedicines ? rawAllergies : [],
      medicalHistory: shareHistory ? (hc?.medicalHistoryNote ?? null) : null,
      privateNotesShared: false,
    },
  };
}
