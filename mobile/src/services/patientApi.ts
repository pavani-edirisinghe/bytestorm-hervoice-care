import {
  ApiError,
  buildConsultationWsUrl,
  createHttpClient,
  type ApiCarePlanRecord,
  type ApiClosureSummary,
  type ApiConsultationMessage,
  type ApiExamCommunicationEvent,
  type ApiHealthCard,
  type ApiLanguageCode,
  type ApiMedicineItem,
  type ApiPatientAppointment,
  type ApiPatientPreferences,
  type ApiPatientProfile,
  type ApiPatientSharingState,
  type ApiPrivateMomentDetail,
  type ApiPrivateMomentStage,
  type ApiSafetyAnswer,
  type ApiShowMeSession,
  type ApiSymptomItem,
  type ApiVisitPassCreated,
  type AuthSessionResponse,
} from "@hervoice/shared";

export * from "@hervoice/shared";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") ||
  "http://localhost:4000/api/v1";

export const DOCTOR_WEB_URL =
  import.meta.env.VITE_DOCTOR_WEB_URL?.replace(/\/$/, "") ||
  "http://localhost:5173";

const httpClient = createHttpClient(API_BASE_URL);

export const setOnUnauthorizedHandler = httpClient.setOnUnauthorizedHandler;

export function buildMobileConsultationWsUrl(appointmentId: string): string {
  return buildConsultationWsUrl(API_BASE_URL, appointmentId);
}

export const patientApi = {
  getMe() {
    return httpClient.apiRequest<AuthSessionResponse>("/auth/me", {}, true);
  },

  registerPatient(payload: {
    fullName: string;
    email?: string;
    phone?: string;
    password: string;
    preferredLanguage?: ApiLanguageCode;
    verificationChannel?: "EMAIL" | "PHONE";
  }) {
    return httpClient.apiRequest<{
      requiresVerification: boolean;
      channel: "EMAIL" | "PHONE";
      identifier: string;
      message: string;
      devVerificationCode?: string;
    }>("/auth/patient/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  verifyPatient(identifier: string, code: string) {
    return httpClient.apiRequest<AuthSessionResponse>("/auth/patient/verify", {
      method: "POST",
      body: JSON.stringify({ identifier, code }),
    });
  },

  loginPatient(identifier: string, password: string) {
    return httpClient.apiRequest<AuthSessionResponse>("/auth/patient/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    });
  },

  async logout() {
    try {
      await httpClient.apiRequest<{ ok: boolean }>(
        "/auth/logout",
        { method: "POST" },
        true,
      );
    } finally {
      httpClient.clearCsrfToken();
    }
  },

  getPatientMe() {
    return httpClient.apiRequest<ApiPatientProfile & { appointments?: unknown[] }>(
      "/patients/me",
    );
  },

  updatePatientMe(patch: {
    fullName?: string;
    displayName?: string;
    age?: number;
    city?: string;
    phone?: string;
  }) {
    return httpClient.apiRequest<ApiPatientProfile>("/patients/me", {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },

  updatePatientPreferences(patch: Partial<ApiPatientPreferences>) {
    return httpClient.apiRequest<ApiPatientPreferences>("/patients/me/preferences", {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },

  getPatientHealthCard() {
    return httpClient.apiRequest<{
      healthCard: ApiHealthCard | null;
      privateNotes: string;
      neverSharedByDefault: boolean;
    }>("/patients/me/health-card");
  },

  updatePatientHealthCard(patch: {
    basicsSummary?: string;
    visitReason?: string;
    symptoms?: ApiSymptomItem[];
    medicines?: ApiMedicineItem[];
    allergies?: string[];
    medicalHistoryNote?: string;
  }) {
    return httpClient.apiRequest<{ healthCard: ApiHealthCard; saved: boolean }>(
      "/patients/me/health-card",
      {
        method: "PATCH",
        body: JSON.stringify(patch),
      },
    );
  },

  updatePatientPrivateNotes(content: string) {
    return httpClient.apiRequest<{ saved: boolean; neverShared: boolean }>(
      "/patients/me/private-notes",
      {
        method: "PATCH",
        body: JSON.stringify({ content }),
      },
    );
  },

  getPatientAppointments() {
    return httpClient.apiRequest<ApiPatientAppointment[]>("/patients/me/appointments");
  },

  getPatientAppointmentSharing(appointmentId: string) {
    return httpClient.apiRequest<ApiPatientSharingState>(
      `/patients/me/appointments/${appointmentId}/sharing`,
    );
  },

  updatePatientAppointmentSharing(
    appointmentId: string,
    payload: {
      shareBasics: boolean;
      shareSymptoms: boolean;
      shareMedicines: boolean;
      shareHistory: boolean;
      sharePrivateNotes?: false;
      durationMinutes: number;
    },
  ) {
    return httpClient.apiRequest<ApiPatientSharingState>(
      `/patients/me/appointments/${appointmentId}/sharing`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
    );
  },

  createPatientVisitPass(appointmentId: string, ttlMinutes = 15) {
    return httpClient.apiRequest<ApiVisitPassCreated>(
      `/patients/me/appointments/${appointmentId}/visit-pass`,
      {
        method: "POST",
        body: JSON.stringify({ ttlMinutes }),
      },
    );
  },

  revokePatientAppointmentSharing(appointmentId: string) {
    return httpClient.apiRequest<ApiPatientSharingState>(
      `/patients/me/appointments/${appointmentId}/sharing/revoke`,
      {
        method: "POST",
      },
    );
  },

  getAppointmentPrivateMoment(appointmentId: string) {
    return httpClient.apiRequest<{ request: ApiPrivateMomentDetail | null }>(
      `/consultations/${appointmentId}/private-moments`,
    );
  },

  requestPrivateMoment(appointmentId: string) {
    return httpClient.apiRequest<{
      id: string;
      appointmentId: string;
      stage: ApiPrivateMomentStage;
      createdAt: string;
    }>(`/consultations/${appointmentId}/private-moments`, {
      method: "POST",
    });
  },

  submitPrivateMomentSafety(
    appointmentId: string,
    requestId: string,
    safetyAnswer: ApiSafetyAnswer,
  ) {
    return httpClient.apiRequest<{ id: string; stage: ApiPrivateMomentStage; saved: boolean }>(
      `/consultations/${appointmentId}/private-moments/${requestId}/safety`,
      {
        method: "PATCH",
        body: JSON.stringify({ safetyAnswer }),
      },
    );
  },

  listConsultationMessages(appointmentId: string, markRead = false) {
    return httpClient.apiRequest<{
      appointmentId: string;
      status: string;
      retentionPolicyDays: number;
      messages: ApiConsultationMessage[];
    }>(
      `/consultations/${appointmentId}/messages${markRead ? "?markRead=true" : ""}`,
    );
  },

  sendConsultationMessage(
    appointmentId: string,
    payload: { content: string; cardCode?: string; isQuickReply?: boolean },
  ) {
    return httpClient.apiRequest<ApiConsultationMessage>(
      `/consultations/${appointmentId}/messages`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
  },

  redactConsultationMessages(appointmentId: string) {
    return httpClient.apiRequest<{ deletedCount: number }>(
      `/consultations/${appointmentId}/messages`,
      {
        method: "DELETE",
      },
    );
  },

  getExamCommunication(appointmentId: string) {
    return httpClient.apiRequest<{
      event: ApiExamCommunicationEvent | null;
      isMedicalConsent: false;
      disclaimer: string;
    }>(`/consultations/${appointmentId}/exam-communication`);
  },

  respondExamCommunication(
    appointmentId: string,
    status: "YES" | "WAIT" | "STOP",
  ) {
    return httpClient.apiRequest<{
      event: ApiExamCommunicationEvent;
      isMedicalConsent: false;
    }>(`/consultations/${appointmentId}/exam-communication/respond`, {
      method: "POST",
      body: JSON.stringify({ status }),
    });
  },

  getShowMeState(appointmentId: string) {
    return httpClient.apiRequest<{
      session: ApiShowMeSession | null;
      isMedicalConsent: false;
    }>(`/consultations/${appointmentId}/show-me`);
  },

  submitShowMeResponse(
    appointmentId: string,
    payload: {
      sessionId?: string;
      questionKey: string;
      selectedChoice: string;
      isCorrect: boolean;
      clarificationShown?: boolean;
    },
  ) {
    return httpClient.apiRequest<{
      session: ApiShowMeSession;
      isMedicalConsent: false;
    }>(`/consultations/${appointmentId}/show-me/responses`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getCarePlan(appointmentId: string) {
    return httpClient.apiRequest<{
      appointmentId: string;
      visitCode: string;
      scheduledFor: string;
      doctorName: string;
      clinicName: string;
      carePlan: ApiCarePlanRecord | null;
    }>(`/consultations/${appointmentId}/care-plan`);
  },

  updatePatientCarePreferences(
    appointmentId: string,
    payload: { vibrateReminders?: boolean; markSavedToPhone?: boolean },
  ) {
    return httpClient.apiRequest<{ carePlan: ApiCarePlanRecord }>(
      `/consultations/${appointmentId}/care-plan/patient-preferences`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
    );
  },

  getClosureSummary(appointmentId: string) {
    return httpClient.apiRequest<ApiClosureSummary>(
      `/consultations/${appointmentId}/closure-summary`,
    );
  },
};

export { ApiError };
