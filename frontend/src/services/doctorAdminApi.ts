import {
  ApiError,
  buildConsultationWsUrl,
  createHttpClient,
  type ApiAcceptInviteResult,
  type ApiAdminDoctorRow,
  type ApiAdminInvitationRow,
  type ApiAdminOverview,
  type ApiCarePlanMedicine,
  type ApiCarePlanRecord,
  type ApiClosureSummary,
  type ApiConsultationMessage,
  type ApiDevEmailMessage,
  type ApiDoctorAppointment,
  type ApiDoctorApprovedSummary,
  type ApiDoctorPrivateMomentAlert,
  type ApiDoctorProfile,
  type ApiExamCommunicationEvent,
  type ApiInvitationPreview,
  type ApiLanguageCode,
  type ApiPrivateMomentDetail,
  type ApiShowMeSession,
  type AuthSessionResponse,
  type UiLanguageCode,
} from "@hervoice/shared";

export * from "@hervoice/shared";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") ||
  "http://localhost:4000/api/v1";

export const MOBILE_WEB_URL =
  import.meta.env.VITE_MOBILE_WEB_URL?.replace(/\/$/, "") ||
  "http://localhost:5174";

const httpClient = createHttpClient(API_BASE_URL);

export const setOnUnauthorizedHandler = httpClient.setOnUnauthorizedHandler;

export function buildWebConsultationWsUrl(appointmentId: string): string {
  return buildConsultationWsUrl(API_BASE_URL, appointmentId);
}

export const doctorAdminApi = {
  getMe() {
    return httpClient.apiRequest<AuthSessionResponse>("/auth/me", {}, true);
  },

  loginDoctor(identifier: string, password: string) {
    return httpClient.apiRequest<AuthSessionResponse>("/auth/doctor/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    });
  },

  loginClinicAdmin(identifier: string, password: string) {
    return httpClient.apiRequest<AuthSessionResponse>("/auth/admin/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    });
  },

  previewDoctorInvitation(token: string) {
    return httpClient.apiRequest<ApiInvitationPreview>(
      `/auth/doctor/invitation-preview?token=${encodeURIComponent(token)}`,
    );
  },

  acceptDoctorInvite(payload: {
    inviteToken: string;
    licenseNumberConfirmation: string;
    confirmIdentityAndClinic: boolean;
    password: string;
    preferredLanguage?: ApiLanguageCode;
  }) {
    return httpClient.apiRequest<ApiAcceptInviteResult>(
      "/auth/doctor/accept-invite",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
  },

  getAdminOverview() {
    return httpClient.apiRequest<ApiAdminOverview>("/admin/clinic/overview");
  },

  updateAdminPreferences(payload: { preferredLanguage: ApiLanguageCode }) {
    return httpClient.apiRequest<{
      preferredLanguage: ApiLanguageCode;
      languageCode: UiLanguageCode;
    }>("/admin/me/preferences", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  getAdminDoctors() {
    return httpClient.apiRequest<{ doctors: ApiAdminDoctorRow[] }>(
      "/admin/doctors",
    );
  },

  updateAdminDoctorStatus(
    membershipId: string,
    payload: {
      isActive: boolean;
      roleInClinic?: "CLINICIAN" | "LEAD_PHYSICIAN";
    },
  ) {
    return httpClient.apiRequest<{
      membershipId: string;
      doctorId: string;
      isActive: boolean;
      roleInClinic: string;
    }>(`/admin/doctors/${membershipId}/status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  getAdminInvitations() {
    return httpClient.apiRequest<{ invitations: ApiAdminInvitationRow[] }>(
      "/admin/invitations",
    );
  },

  createAdminInvitation(payload: {
    fullName: string;
    email: string;
    licenseNumber: string;
    specialty: string;
    roleInClinic?: "CLINICIAN" | "LEAD_PHYSICIAN";
    identityVerifiedByAdmin: boolean;
    verificationNote?: string;
  }) {
    return httpClient.apiRequest<{
      invitationId: string;
      clinicId: string;
      clinicName: string;
      clinicCode: string;
      email: string;
      fullName: string;
      specialty: string;
      roleInClinic: "CLINICIAN" | "LEAD_PHYSICIAN";
      status: "PENDING";
      expiresAt: string;
      mailProvider: string;
      devMailboxAvailable: boolean;
    }>("/admin/invitations", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  resendAdminInvitation(invitationId: string) {
    return httpClient.apiRequest<{
      invitation: ApiAdminInvitationRow;
      inviteUrl: string;
      devInviteToken?: string;
    }>(`/admin/invitations/${invitationId}/resend`, {
      method: "POST",
    });
  },

  revokeAdminInvitation(invitationId: string) {
    return httpClient.apiRequest<{
      id: string;
      status: string;
      revokedAt: string;
    }>(`/admin/invitations/${invitationId}/revoke`, {
      method: "POST",
    });
  },

  getAdminDevEmails() {
    return httpClient.apiRequest<{
      mode: string;
      emails: ApiDevEmailMessage[];
    }>("/admin/dev-emails");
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

  getDoctorMe() {
    return httpClient.apiRequest<ApiDoctorProfile>("/doctors/me");
  },

  updateDoctorPreferences(patch: {
    preferredLanguage?: ApiLanguageCode;
    notificationsEnabled?: boolean;
  }) {
    return httpClient.apiRequest<ApiDoctorProfile>("/doctors/me/preferences", {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },

  getDoctorAppointments() {
    return httpClient.apiRequest<ApiDoctorAppointment[]>("/doctors/me/appointments");
  },

  getDoctorApprovedSummary(appointmentId: string) {
    return httpClient.apiRequest<ApiDoctorApprovedSummary>(
      `/doctors/me/appointments/${appointmentId}/approved-summary`,
    );
  },

  redeemDoctorVisitPass(token: string) {
    return httpClient.apiRequest<ApiDoctorApprovedSummary>(
      "/doctors/me/visit-pass/redeem",
      {
        method: "POST",
        body: JSON.stringify({ token }),
      },
    );
  },

  requestDoctorMoreInfo(appointmentId: string) {
    return httpClient.apiRequest<{
      id: string;
      requestedAt: string;
      status: string;
    }>(`/doctors/me/appointments/${appointmentId}/request-more-info`, {
      method: "POST",
    });
  },

  getDoctorPrivateMomentAlerts() {
    return httpClient.apiRequest<ApiDoctorPrivateMomentAlert[]>(
      "/consultations/doctor/private-moments",
    );
  },

  getAppointmentPrivateMoment(appointmentId: string) {
    return httpClient.apiRequest<{ request: ApiPrivateMomentDetail | null }>(
      `/consultations/${appointmentId}/private-moments`,
    );
  },

  updatePrivateMomentStage(
    appointmentId: string,
    requestId: string,
    stage: "ARRANGING" | "ALONE" | "COMPLETED",
  ) {
    return httpClient.apiRequest<ApiPrivateMomentDetail>(
      `/consultations/${appointmentId}/private-moments/${requestId}`,
      {
        method: "PATCH",
        body: JSON.stringify({ stage }),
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

  getExamCommunication(appointmentId: string) {
    return httpClient.apiRequest<{
      event: ApiExamCommunicationEvent | null;
      isMedicalConsent: false;
      disclaimer: string;
    }>(`/consultations/${appointmentId}/exam-communication`);
  },

  triggerExamCommunication(
    appointmentId: string,
    promptCode = "GENTLE_ABDOMINAL_CHECK",
  ) {
    return httpClient.apiRequest<{
      event: ApiExamCommunicationEvent;
      isMedicalConsent: false;
    }>(`/consultations/${appointmentId}/exam-communication/prompt`, {
      method: "POST",
      body: JSON.stringify({ promptCode }),
    });
  },

  getShowMeState(appointmentId: string) {
    return httpClient.apiRequest<{
      session: ApiShowMeSession | null;
      isMedicalConsent: false;
    }>(`/consultations/${appointmentId}/show-me`);
  },

  startShowMeSession(
    appointmentId: string,
    payload: {
      topic: "NEXT_VISIT" | "MEDICINE" | "INSTRUCTION";
      optionKeys?: string[];
    },
  ) {
    return httpClient.apiRequest<{
      session: ApiShowMeSession;
      isMedicalConsent: false;
    }>(`/consultations/${appointmentId}/show-me/sessions`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateShowMeStatus(
    appointmentId: string,
    sessionId: string,
    payload: {
      status:
        | "WAITING"
        | "MATCHED"
        | "WRONG"
        | "NOT_SURE"
        | "REEXPLAIN"
        | "COMPLETED";
      reexplainSteps?: string[];
    },
  ) {
    return httpClient.apiRequest<{
      session: ApiShowMeSession;
      isMedicalConsent: false;
    }>(`/consultations/${appointmentId}/show-me/sessions/${sessionId}`, {
      method: "PATCH",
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

  saveCarePlan(
    appointmentId: string,
    payload: {
      findings: string;
      actionsSummary: string;
      medicinesPlan: ApiCarePlanMedicine[];
      warningSigns: string;
      followUpAt?: string;
      nextVisitLabel?: string;
      clinicName?: string;
      vibrateReminders: boolean;
      dayBeforeReminder: boolean;
      shareWithPatient?: boolean;
    },
  ) {
    return httpClient.apiRequest<{ carePlan: ApiCarePlanRecord }>(
      `/consultations/${appointmentId}/care-plan`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
    );
  },

  closeConsultationSession(appointmentId: string) {
    return httpClient.apiRequest<{
      closed: boolean;
      appointmentId: string;
      status: string;
      consultationEndedAt: string | null;
      sharingRevoked: boolean;
      retentionPolicyDays: number;
      recordsPreserved: boolean;
    }>(`/consultations/${appointmentId}/close`, {
      method: "POST",
    });
  },

  getClosureSummary(appointmentId: string) {
    return httpClient.apiRequest<ApiClosureSummary>(
      `/consultations/${appointmentId}/closure-summary`,
    );
  },
};

export { ApiError };
