export type AppointmentStatus =
  | "Completed"
  | "Checked in"
  | "Scheduled"
  | "Waiting"
  | "In consultation";

export interface Appointment {
  id: string;
  patient: string;
  initials: string;
  age?: number;
  time: string;
  reason: string;
  subtitle: string;
  visitCode?: string;
  communication: string;
  status: AppointmentStatus;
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

export interface PatientProfile {
  name: string;
  preferredLanguage: string;
  communicationPreference: string[];
  accessNeeds: string[];
}

export interface ConsultationNote {
  appointmentId: string;
  text: string;
  savedAt: string;
}
