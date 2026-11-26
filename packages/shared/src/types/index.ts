export type ApiUserRole = "PATIENT" | "DOCTOR" | "CLINIC_ADMIN";
export type ApiLanguageCode = "ENGLISH" | "SINHALA" | "TAMIL";
export type UiLanguageCode = "en" | "si" | "ta";
export type PatientLanguage = "English" | "Sinhala" | "Tamil";

export interface ApiAuthUser {
  id: string;
  email: string | null;
  phone: string | null;
  role: ApiUserRole;
  status: "PENDING_VERIFICATION" | "ACTIVE" | "SUSPENDED";
  verifiedAt: string | null;
}

export interface ApiPatientPreferences {
  id: string;
  patientId: string;
  preferredLanguage: ApiLanguageCode;
  languageCode?: UiLanguageCode;
  supportsWritten: boolean;
  supportsVisualPrompts: boolean;
  supportsSignInterpreter: boolean;
  largeText: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
  vibrateAlerts: boolean;
  disguiseEnabled: boolean;
}

export interface ApiClinicSummary {
  id: string;
  code: string;
  name: string;
  city: string;
  roleInClinic?: string;
}

export interface ApiPatientProfile {
  id: string;
  fullName: string;
  displayName: string;
  age: number | null;
  city: string | null;
  phone: string | null;
  preferences: ApiPatientPreferences | null;
}

export interface ApiDoctorProfile {
  id: string;
  fullName: string;
  licenseNumber: string;
  specialty: string;
  preferredLanguage: ApiLanguageCode;
  languageCode?: UiLanguageCode;
  notificationsEnabled: boolean;
  clinics: ApiClinicSummary[];
}

export interface ApiAdminProfile {
  id: string;
  fullName: string;
  preferredLanguage: ApiLanguageCode;
  languageCode?: UiLanguageCode;
  clinic: ApiClinicSummary & { address?: string };
}

export interface AuthSessionResponse {
  user: ApiAuthUser;
  patientProfile: ApiPatientProfile | null;
  doctorProfile: ApiDoctorProfile | null;
  adminProfile?: ApiAdminProfile | null;
  csrfToken?: string | null;
}

export class ApiError extends Error {
  status: number;
  reason?: string;
  constructor(status: number, message: string, reason?: string) {
    super(message);
    this.status = status;
    this.reason = reason;
  }
}

export type SharingAccessStatus = "ACTIVE" | "UNAPPROVED" | "REVOKED" | "EXPIRED";

export interface ApiSymptomItem {
  id: string;
  area: string;
  strength: string;
  duration: string;
  isPrivate: boolean;
}

export interface ApiMedicineItem {
  id: string;
  name: string;
  schedule: string;
}

export interface ApiHealthCard {
  id?: string;
  basicsSummary: string | null;
  visitReason: string | null;
  symptomsJson: ApiSymptomItem[];
  medicinesJson: ApiMedicineItem[];
  allergiesJson: string[];
  medicalHistoryNote: string | null;
}

export interface ApiSharingSnapshot {
  status: SharingAccessStatus;
  shareBasics: boolean;
  shareSymptoms: boolean;
  shareMedicines: boolean;
  shareHistory: boolean;
  sharePrivateNotes: boolean;
  durationMinutes: number;
  approvedAt: string | null;
  expiresAt: string | null;
  secondsRemaining: number;
  requestedMoreInfoAt: string | null;
  sharedCount: number;
}

export interface ApiSharedSummaryPayload {
  basics: string | null;
  visitReason: string | null;
  symptoms: ApiSymptomItem[];
  medicines: ApiMedicineItem[];
  allergies: string[];
  medicalHistory: string | null;
  privateNotesShared: false;
}

export interface ApiPatientAppointment {
  id: string;
  visitCode: string;
  scheduledFor: string;
  reason: string;
  status: string;
  clinic: ApiClinicSummary;
  doctor: {
    id: string;
    fullName: string;
    specialty: string;
  };
  sharingStatus: SharingAccessStatus;
  sharing: {
    shareBasics: boolean;
    shareSymptoms: boolean;
    shareMedicines: boolean;
    shareHistory: boolean;
    sharePrivateNotes: false;
    isApproved: boolean;
    durationMinutes: number;
    approvedAt: string | null;
    expiresAt: string | null;
    revokedAt: string | null;
    requestedMoreInfoAt: string | null;
  } | null;
  visitPass: {
    hasActiveToken: boolean;
    hasActiveRedeemedSession: boolean;
    tokenExpiresAt: string | null;
    redeemedAt: string | null;
    sessionExpiresAt: string | null;
    revokedAt: string | null;
  };
}

export interface ApiPatientSharingState {
  appointmentId: string;
  visitCode: string;
  scheduledFor: string;
  status: string;
  clinic: ApiClinicSummary;
  doctor: {
    id: string;
    fullName: string;
    specialty: string;
  };
  sharing: ApiSharingSnapshot;
  preview: ApiSharedSummaryPayload;
  visitPass: {
    hasActiveToken: boolean;
    tokenExpiresAt: string | null;
    redeemedAt: string | null;
    sessionExpiresAt: string | null;
    revokedAt: string | null;
  };
  history: Array<{
    id: string;
    action: string;
    outcome: string;
    createdAt: string;
  }>;
}

export interface ApiVisitPassCreated {
  grantId: string;
  visitCode: string;
  token: string;
  qrPayload: string;
  tokenExpiresAt: string;
  permissionExpiresAt: string | null;
}

export interface ApiDoctorAppointment {
  id: string;
  visitCode: string;
  scheduledFor: string;
  reason: string | null;
  status: string;
  clinic: { id: string; code: string; name: string };
  sharingStatus: SharingAccessStatus;
  hasActiveRedeemedPass: boolean;
  approvedSectionsCount: number;
  patient: {
    id: string;
    fullName: string;
    displayName: string;
    age: number | null;
    communicationPreference: {
      preferredLanguage: ApiLanguageCode;
      languageCode?: UiLanguageCode;
      supportsWritten: boolean;
      supportsVisualPrompts: boolean;
      supportsSignInterpreter: boolean;
    } | null;
  };
  sharingPermission: {
    shareBasics: boolean;
    shareSymptoms: boolean;
    shareMedicines: boolean;
    shareHistory: boolean;
    sharePrivateNotes: false;
    isApproved: boolean;
    durationMinutes: number;
    expiresAt: string | null;
    revokedAt: string | null;
    requestedMoreInfoAt: string | null;
  } | null;
}

export interface ApiDoctorApprovedSummary {
  clinic: { id: string; code: string; name: string; city?: string };
  appointment: {
    id: string;
    visitCode: string;
    status: string;
    scheduledFor: string;
    reason: string | null;
  };
  patient: {
    id: string;
    fullName: string;
    displayName: string;
    age: number | null;
    city: string | null;
    communicationPreference: {
      preferredLanguage: ApiLanguageCode;
      languageCode?: UiLanguageCode;
      supportsWritten: boolean;
      supportsVisualPrompts: boolean;
      supportsSignInterpreter: boolean;
    } | null;
  };
  sharing: ApiSharingSnapshot;
  sharedSummary: ApiSharedSummaryPayload;
}

export type ApiPrivateMomentStage = "REQUESTED" | "ARRANGING" | "ALONE" | "COMPLETED";
export type ApiSafetyAnswer = "SAFE" | "NOT_SURE" | "NEEDS_HELP";

export interface ApiDoctorPrivateMomentAlert {
  id: string;
  appointmentId: string;
  visitCode: string;
  patientDisplayName: string;
  stage: ApiPrivateMomentStage;
  statusLabel: "PENDING" | "ACKNOWLEDGED" | "ALONE";
  requestedAt: string;
  acknowledgedAt: string | null;
}

export interface ApiPrivateMomentDetail {
  id: string;
  appointmentId: string;
  stage: ApiPrivateMomentStage;
  safetyAnswer: ApiSafetyAnswer | null;
  acknowledgedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface ApiConsultationMessage {
  id: string;
  appointmentId: string;
  senderRole: "PATIENT" | "DOCTOR";
  senderLabel: string;
  content: string;
  cardCode: string | null;
  isQuickReply: boolean;
  deliveredAt: string;
  readAt: string | null;
  deliveryStatus: "DELIVERED" | "READ";
  createdAt: string;
}

export interface ApiExamCommunicationEvent {
  id: string;
  appointmentId: string;
  promptCode: string;
  status: "WAITING" | "YES" | "WAIT" | "STOP";
  respondedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiShowMeResponseRecord {
  id: string;
  questionKey: string;
  selectedChoice: string;
  isCorrect: boolean;
  clarificationShown: boolean;
  respondedAt: string;
}

export interface ApiShowMeSession {
  id: string;
  appointmentId: string;
  topic: "NEXT_VISIT" | "MEDICINE" | "INSTRUCTION";
  optionKeysJson: string[];
  reexplainStepsJson: string[];
  status: "WAITING" | "MATCHED" | "WRONG" | "NOT_SURE" | "REEXPLAIN" | "COMPLETED";
  startedAt: string;
  completedAt: string | null;
  responses: ApiShowMeResponseRecord[];
}

export interface ApiCarePlanMedicine {
  id: string;
  timeOfDay: string;
  instruction: string;
}

export interface ApiCarePlanRecord {
  id: string;
  appointmentId: string;
  findings: string;
  actionsSummary: string;
  medicinesPlanJson: ApiCarePlanMedicine[];
  warningSigns: string;
  followUpAt: string | null;
  nextVisitLabel: string | null;
  clinicName: string | null;
  vibrateReminders: boolean;
  dayBeforeReminder: boolean;
  sharedWithPatientAt: string | null;
  patientSavedAt: string | null;
  updatedAt: string;
}

export interface ApiClosureSummary {
  appointmentId: string;
  visitCode: string;
  status: string;
  consultationStartedAt: string | null;
  consultationEndedAt: string | null;
  retentionPolicyDays: number;
  recordsPreserved: boolean;
  messageCount: number;
  sharingSummary: {
    shareBasics: boolean;
    shareSymptoms: boolean;
    shareMedicines: boolean;
    shareHistory: boolean;
    sharePrivateNotes: false;
    revokedAt: string | null;
    openedAt: string | null;
  } | null;
  latestExamCommunication: {
    status: "WAITING" | "YES" | "WAIT" | "STOP";
    promptCode: string;
    respondedAt: string | null;
    createdAt: string;
    isMedicalConsent: false;
  } | null;
  latestShowMeSession: {
    topic: string;
    status: string;
    completedAt: string | null;
    isMedicalConsent: false;
  } | null;
  carePlan: {
    id: string;
    nextVisitLabel: string | null;
    clinicName: string | null;
    medicinesPlanJson: ApiCarePlanMedicine[];
    sharedWithPatientAt: string | null;
    updatedAt: string;
  } | null;
}

export type ApiInviteStatus = "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";

export interface ApiAdminOverview {
  admin: {
    id: string;
    fullName: string;
    email: string | null;
    preferredLanguage: ApiLanguageCode;
    languageCode?: UiLanguageCode;
  };
  clinic: ApiClinicSummary & { address: string; phone: string | null };
  stats: {
    totalDoctors: number;
    activeDoctors: number;
    suspendedDoctors: number;
    invitations: {
      pending: number;
      accepted: number;
      expired: number;
      revoked: number;
      total: number;
    };
  };
  mail: {
    provider: "smtp" | "dev_inbox";
    devMailboxAvailable: boolean;
  };
  recentAudits: Array<{
    id: string;
    action: string;
    outcome: string;
    resourceType: string;
    createdAt: string;
  }>;
}

export interface ApiAdminDoctorRow {
  membershipId: string;
  doctorId: string;
  fullName: string;
  email: string | null;
  licenseNumber: string;
  specialty: string;
  roleInClinic: string;
  isActive: boolean;
  accountStatus: string;
  verifiedAt: string | null;
  createdAt: string;
  appointmentCount: number;
}

export interface ApiAdminInvitationRow {
  id: string;
  clinicId: string;
  email: string;
  fullName: string;
  licenseNumber: string;
  specialty: string;
  roleInClinic: string;
  identityVerifiedByAdmin: boolean;
  verificationNote: string | null;
  status: ApiInviteStatus;
  lastSentAt: string;
  resendCount: number;
  expiresAt: string;
  acceptedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
  invitedByEmail: string | null;
}

export interface ApiDevEmailMessage {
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

export interface ApiInvitationPreview {
  valid: boolean;
  status: "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED" | "INVALID" | "UNVERIFIED";
  clinicName?: string;
  clinicCode?: string;
  clinicCity?: string;
  fullName?: string;
  emailMasked?: string;
  specialty?: string;
  roleInClinic?: string;
  expiresAt?: string;
}

export interface ApiAcceptInviteResult {
  activated: boolean;
  email: string;
  fullName: string;
  specialty: string;
  clinicName: string;
  clinicCode: string;
  roleInClinic: string;
  redirectTo: string;
}

// Shared consultation & clinical workflow UI domain types
export type AppointmentStatus =
  | "Completed"
  | "Checked in"
  | "Scheduled"
  | "Waiting"
  | "In consultation";

export interface Appointment {
  id: string;
  appointmentId?: string;
  patient: string;
  initials: string;
  age?: number;
  time: string;
  reason: string;
  subtitle: string;
  visitCode?: string;
  communication: string;
  status: AppointmentStatus;
  sharingStatus?: SharingAccessStatus;
  hasActiveRedeemedPass?: boolean;
  approvedSectionsCount?: number;
}

export type PrivateMomentStage = "requested" | "arranging" | "alone";
export type SafetyAnswer = "safe" | "not_sure" | "needs_help";

export interface PrivateMomentAlert {
  id: string;
  patientId: string;
  patientName: string;
  requestedAt: string;
  message: string;
  acknowledged: boolean;
  stage: PrivateMomentStage;
  safetyAnswer: SafetyAnswer;
  safetyBlurred: boolean;
  confidentialNote: string;
}

export interface VisitCodeLookupResult {
  status: "valid" | "invalid" | "expired";
  code: string;
  patientName?: string;
  appointmentId?: string;
  sharedSectionsCount?: number;
  durationMinutes?: number;
  message: string;
}

export interface ConsultationMessage {
  id: string;
  sender: "doctor" | "patient";
  senderLabel: string;
  timestamp: string;
  text: string;
  isQuickReply?: boolean;
  cardTitle?: string;
  cardCode?: string | null;
  deliveryStatus?: "DELIVERED" | "READ";
}

export type ExamConsentState = "not_sent" | "waiting" | "yes" | "wait" | "stop";
export type ShowMeTopic = "Next visit" | "Medicine" | "Instruction";
export type ShowMeStatus =
  | "ready"
  | "waiting"
  | "matched"
  | "wrong"
  | "not_sure"
  | "reexplain";

export interface CarePlanState {
  findings: string;
  actionsSummary: string;
  warningSigns: string;
  nextVisitLabel: string;
  clinicName: string;
  medicines: {
    id: string;
    timeOfDay: string;
    instruction: string;
  }[];
  vibrateAndFlash: boolean;
  dayBeforeReminder: boolean;
  sentToPatient: boolean;
}

export interface ConsultationNote {
  appointmentId: string;
  text: string;
  savedAt: string;
}

export type RealtimeChannelState =
  | "idle"
  | "connecting"
  | "connected"
  | "polling"
  | "closed";

export interface ConsultationWsEvent {
  type: string;
  appointmentId: string;
  payload?: unknown;
  timestamp?: string;
}
