import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  apiLangToUi,
  patientLangToUi,
  uiLangToApi,
  uiLangToPatientLang,
  useConsultationSocket,
  type Appointment,
  type CarePlanState,
  type ConsultationMessage,
  type ConsultationWsEvent,
  type ExamConsentState,
  type PrivateMomentAlert,
  type PrivateMomentStage,
  type RealtimeChannelState,
  type SafetyAnswer,
  type ShowMeStatus,
  type ShowMeTopic,
} from "@hervoice/shared";
import { changeAppLanguage } from "../i18n/config";
import {
  ApiError,
  buildWebConsultationWsUrl,
  doctorAdminApi,
  type ApiClosureSummary,
  type ApiConsultationMessage,
  type ApiDoctorAppointment,
  type ApiDoctorApprovedSummary,
  type ApiShowMeResponseRecord,
} from "../services/doctorAdminApi";
import {
  initialCarePlan,
  initialConsultationMessages,
  mockApi,
} from "../services/mockApi";
import { useAuth } from "./AuthContext";

export interface RedeemPassOutcome {
  ok: boolean;
  reason?: string;
  message?: string;
  summary?: ApiDoctorApprovedSummary;
}

interface DoctorWorkflowContextValue {
  appointments: Appointment[];
  loadingAppointments: boolean;
  selectedAppointmentId: string | null;
  setSelectedAppointmentId: (id: string | null) => void;
  reloadDoctorAppointments: () => Promise<void>;
  approvedSummary: ApiDoctorApprovedSummary | null;
  loadingSummary: boolean;
  summaryErrorReason: string | null;
  loadApprovedSummary: (appointmentId?: string) => Promise<void>;
  redeemVisitPassToken: (token: string) => Promise<RedeemPassOutcome>;
  requestMoreInfoFromPatient: (appointmentId?: string) => Promise<void>;
  realtimeState: RealtimeChannelState;
  consultationClosed: boolean;
  privateMomentRequestId: string | null;
  hasActivePrivateMoment: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  alert: PrivateMomentAlert;
  acknowledgingAlert: boolean;
  acknowledgeAlert: () => Promise<void>;
  resetDemoAlert: () => Promise<void>;
  setPrivateMomentStage: (stage: PrivateMomentStage) => void;
  setSafetyAnswer: (answer: SafetyAnswer) => void;
  setSafetyBlurred: (blurred: boolean) => void;
  setConfidentialNote: (note: string) => void;
  accessEnded: boolean;
  setAccessEnded: (ended: boolean) => void;
  infoRequestSent: boolean;
  setInfoRequestSent: (sent: boolean) => void;
  messages: ConsultationMessage[];
  sendMessage: (
    text: string,
    sender?: "doctor" | "patient",
    isQuickReply?: boolean,
    cardTitle?: string,
    cardCode?: string,
  ) => void;
  privateClinicalNotes: string;
  setPrivateClinicalNotes: (notes: string) => void;
  examConsentStatus: ExamConsentState;
  setExamConsentStatus: (status: ExamConsentState) => void;
  examConsentAskedAt: string | null;
  examConsentRespondedAt: string | null;
  sendExamConsentRequest: () => void;
  showMeTopic: ShowMeTopic;
  setShowMeTopic: (topic: ShowMeTopic) => void;
  showMeStatus: ShowMeStatus;
  setShowMeStatus: (status: ShowMeStatus) => void;
  showMeConfirmed: boolean;
  setShowMeConfirmed: (confirmed: boolean) => void;
  showMeSessionId: string | null;
  showMeResponses: ApiShowMeResponseRecord[];
  startRealShowMeSession: (optionKeys: string[]) => Promise<void>;
  triggerDoctorShowMeAction: (
    status: "WAITING" | "REEXPLAIN" | "COMPLETED",
    reexplainSteps?: string[],
  ) => Promise<void>;
  carePlan: CarePlanState;
  savingCarePlan: boolean;
  updateCarePlan: (patch: Partial<CarePlanState>) => void;
  saveCarePlanToServer: (shareWithPatient: boolean) => Promise<boolean>;
  closureSummary: ApiClosureSummary | null;
  completeConsultationSession: () => Promise<void>;
  isLocked: boolean;
  setIsLocked: (locked: boolean) => void;
  networkError: boolean;
  setNetworkError: (err: boolean) => void;
  simulateNoAppointments: boolean;
  setSimulateNoAppointments: (val: boolean) => void;
  languageSetting: "English" | "Sinhala" | "Tamil";
  setLanguageSetting: (lang: "English" | "Sinhala" | "Tamil") => void;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (on: boolean) => void;
  resetAllDemoState: () => Promise<void>;
}

const DoctorWorkflowContext = createContext<DoctorWorkflowContextValue | null>(null);

function mapDoctorAppointment(a: ApiDoctorAppointment): Appointment {
  const statusMap: Record<string, Appointment["status"]> = {
    SCHEDULED: "Scheduled",
    CHECKED_IN: "Checked in",
    WAITING: "Waiting",
    IN_CONSULTATION: "In consultation",
    COMPLETED: "Completed",
  };
  const parts = a.patient.fullName.split(/\s+/);
  const initials = parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
  const pref = a.patient.communicationPreference;
  const commParts = [
    pref?.preferredLanguage
      ? pref.preferredLanguage[0] + pref.preferredLanguage.slice(1).toLowerCase()
      : "English",
    pref?.supportsWritten ? "Written messages" : null,
    pref?.supportsVisualPrompts ? "Visual prompts" : null,
    pref?.supportsSignInterpreter ? "Sign interpreter requested" : null,
  ].filter(Boolean);

  return {
    id: a.visitCode,
    appointmentId: a.id,
    patient: a.patient.fullName,
    initials: initials || "PT",
    age: a.patient.age ?? undefined,
    time: new Date(a.scheduledFor).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    }),
    reason: a.reason ?? "",
    subtitle: a.reason ?? a.clinic.name,
    visitCode: a.visitCode,
    communication: commParts.join(" · "),
    status: statusMap[a.status] ?? "Scheduled",
    sharingStatus: a.sharingStatus,
    hasActiveRedeemedPass: a.hasActiveRedeemedPass,
    approvedSectionsCount: a.approvedSectionsCount,
  };
}

const defaultAlert: PrivateMomentAlert = {
  id: "PM-042",
  patientId: "HV-042",
  patientName: "Anjali Perera",
  requestedAt: "10:24",
  message: "Anjali Perera asked to speak alone.",
  acknowledged: false,
  stage: "requested",
  safetyAnswer: "safe",
  safetyBlurred: false,
  confidentialNote: "",
};

function currentTimeLabel() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function DoctorWorkflowProvider({ children }: { children: ReactNode }) {
  const { user, doctorProfile, setDoctorProfileLocal } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);
  const [approvedSummary, setApprovedSummary] = useState<ApiDoctorApprovedSummary | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [summaryErrorReason, setSummaryErrorReason] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [alert, setAlert] = useState<PrivateMomentAlert>(defaultAlert);
  const [acknowledgingAlert, setAcknowledgingAlert] = useState(false);

  const [accessEnded, setAccessEnded] = useState(false);
  const [infoRequestSent, setInfoRequestSent] = useState(false);

  const [messages, setMessages] = useState<ConsultationMessage[]>(initialConsultationMessages);
  const [privateClinicalNotes, setPrivateClinicalNotes] = useState("");

  const [examConsentStatus, setExamConsentStatus] = useState<ExamConsentState>("not_sent");
  const [examConsentAskedAt, setExamConsentAskedAt] = useState<string | null>(null);
  const [examConsentRespondedAt, setExamConsentRespondedAt] = useState<string | null>(null);

  const [showMeTopic, setShowMeTopic] = useState<ShowMeTopic>("Next visit");
  const [showMeStatus, setShowMeStatus] = useState<ShowMeStatus>("ready");
  const [showMeConfirmed, setShowMeConfirmed] = useState(false);
  const [showMeSessionId, setShowMeSessionId] = useState<string | null>(null);
  const [showMeResponses, setShowMeResponses] = useState<ApiShowMeResponseRecord[]>([]);

  const [carePlan, setCarePlan] = useState<CarePlanState>(initialCarePlan);
  const [savingCarePlan, setSavingCarePlan] = useState(false);
  const [closureSummary, setClosureSummary] = useState<ApiClosureSummary | null>(null);
  const [consultationClosed, setConsultationClosed] = useState(false);
  const [privateMomentRequestId, setPrivateMomentRequestId] = useState<string | null>(null);
  const [hasActivePrivateMoment, setHasActivePrivateMoment] = useState(false);

  const [isLocked, setIsLocked] = useState(false);
  const [networkError, setNetworkError] = useState(false);
  const [simulateNoAppointments, setSimulateNoAppointments] = useState(false);
  const [languageSetting, setLanguageSettingState] = useState<"English" | "Sinhala" | "Tamil">("English");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  useEffect(() => {
    if (doctorProfile) {
      const uiLang =
        doctorProfile.languageCode ??
        apiLangToUi(doctorProfile.preferredLanguage);
      changeAppLanguage(uiLang);
      setLanguageSettingState(uiLangToPatientLang(uiLang));
      setNotificationsEnabled(doctorProfile.notificationsEnabled);
    }
  }, [doctorProfile]);

  const setLanguageSetting = (lang: "English" | "Sinhala" | "Tamil") => {
    const uiLang = patientLangToUi(lang);
    setLanguageSettingState(lang);
    changeAppLanguage(uiLang);
    if (user?.role === "DOCTOR") {
      void doctorAdminApi
        .updateDoctorPreferences({ preferredLanguage: uiLangToApi(uiLang) })
        .then((updated) => setDoctorProfileLocal(updated))
        .catch(() => { });
    }
  };

  const reloadDoctorAppointments = useCallback(async () => {
    if (user?.role !== "DOCTOR") {
      const items = await mockApi.getAppointments();
      setAppointments(items);
      return;
    }
    const dbAppointments = await doctorAdminApi.getDoctorAppointments();
    const mapped = dbAppointments.map(mapDoctorAppointment);
    setAppointments(mapped);
    setSelectedAppointmentId((prev) => prev ?? (dbAppointments[0]?.id ?? null));
  }, [user?.role]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoadingAppointments(true);
      try {
        const alertItem = await mockApi.getPrivateMomentAlert();
        if (!active) return;
        setAlert(alertItem);

        if (user?.role === "DOCTOR") {
          const dbAppointments = await doctorAdminApi.getDoctorAppointments();
          if (!active) return;
          setAppointments(dbAppointments.map(mapDoctorAppointment));
          setSelectedAppointmentId((prev) => prev ?? (dbAppointments[0]?.id ?? null));
        } else {
          const items = await mockApi.getAppointments();
          if (active) setAppointments(items);
        }
      } catch {
        const items = await mockApi.getAppointments();
        if (active) setAppointments(items);
      } finally {
        if (active) setLoadingAppointments(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [user]);

  const loadApprovedSummary = useCallback(
    async (appointmentIdOverride?: string) => {
      const targetId = appointmentIdOverride ?? selectedAppointmentId;
      if (user?.role !== "DOCTOR" || !targetId) {
        return;
      }
      setLoadingSummary(true);
      try {
        const data = await doctorAdminApi.getDoctorApprovedSummary(targetId);
        setApprovedSummary(data);
        setSummaryErrorReason(null);
        setAccessEnded(false);
        setInfoRequestSent(Boolean(data.sharing.requestedMoreInfoAt));
      } catch (err) {
        setApprovedSummary(null);
        if (err instanceof ApiError) {
          setSummaryErrorReason(err.reason ?? "UNAPPROVED");
          setAccessEnded(true);
        } else {
          setSummaryErrorReason("UNAPPROVED");
        }
      } finally {
        setLoadingSummary(false);
      }
    },
    [user?.role, selectedAppointmentId],
  );

  const redeemVisitPassToken = useCallback(
    async (token: string): Promise<RedeemPassOutcome> => {
      const cleaned = token.trim();
      if (!cleaned) {
        return { ok: false, reason: "INVALID_TOKEN", message: "Please enter a Visit Pass token." };
      }
      try {
        const summary = await doctorAdminApi.redeemDoctorVisitPass(cleaned);
        setApprovedSummary(summary);
        setSelectedAppointmentId(summary.appointment.id);
        setSummaryErrorReason(null);
        setAccessEnded(false);
        setInfoRequestSent(Boolean(summary.sharing.requestedMoreInfoAt));
        void reloadDoctorAppointments();
        return { ok: true, summary };
      } catch (err) {
        if (err instanceof ApiError) {
          return {
            ok: false,
            reason: err.reason ?? "INVALID_TOKEN",
            message: err.message,
          };
        }
        return {
          ok: false,
          reason: "INVALID_TOKEN",
          message: "Could not verify Visit Pass.",
        };
      }
    },
    [reloadDoctorAppointments],
  );

  const requestMoreInfoFromPatient = useCallback(
    async (appointmentIdOverride?: string) => {
      const targetId =
        appointmentIdOverride ??
        approvedSummary?.appointment.id ??
        selectedAppointmentId;
      if (user?.role === "DOCTOR" && targetId) {
        await doctorAdminApi.requestDoctorMoreInfo(targetId);
      }
      setInfoRequestSent(true);
    },
    [user?.role, approvedSummary?.appointment.id, selectedAppointmentId],
  );

  const refreshDoctorConsultationData = useCallback(async () => {
    if (user?.role !== "DOCTOR") return;

    try {
      const alertsList = await doctorAdminApi.getDoctorPrivateMomentAlerts();
      const targetId = selectedAppointmentId;
      const openAlertForTarget = targetId
        ? alertsList.find((a) => a.appointmentId === targetId) ?? alertsList[0]
        : alertsList[0];

      if (openAlertForTarget) {
        setHasActivePrivateMoment(true);
        setPrivateMomentRequestId(openAlertForTarget.id);
        setAlert((prev) => ({
          ...prev,
          id: openAlertForTarget.id,
          patientId: openAlertForTarget.visitCode,
          patientName: openAlertForTarget.patientDisplayName,
          requestedAt: new Date(openAlertForTarget.requestedAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          message: `${openAlertForTarget.patientDisplayName} asked to speak alone.`,
          acknowledged: openAlertForTarget.stage !== "REQUESTED",
          stage:
            openAlertForTarget.stage === "ALONE"
              ? "alone"
              : openAlertForTarget.stage === "ARRANGING"
                ? "arranging"
                : "requested",
        }));
      } else {
        setHasActivePrivateMoment(false);
        setPrivateMomentRequestId(null);
        setAlert((prev) => ({ ...prev, acknowledged: true }));
      }

      if (!targetId) return;

      const closureRes = await doctorAdminApi.getClosureSummary(targetId);
      setClosureSummary(closureRes);
      const isClosed =
        closureRes.status === "COMPLETED" || closureRes.status === "CANCELLED";
      setConsultationClosed(isClosed);
      if (isClosed) return;

      const [pmRes, msgRes, examRes, showMeRes, careRes] = await Promise.all([
        doctorAdminApi.getAppointmentPrivateMoment(targetId),
        doctorAdminApi.listConsultationMessages(targetId, false),
        doctorAdminApi.getExamCommunication(targetId),
        doctorAdminApi.getShowMeState(targetId),
        doctorAdminApi.getCarePlan(targetId),
      ]);

      if (pmRes.request && pmRes.request.stage !== "COMPLETED") {
        setPrivateMomentRequestId(pmRes.request.id);
        if (pmRes.request.safetyAnswer) {
          const saMap: Record<string, SafetyAnswer> = {
            SAFE: "safe",
            NOT_SURE: "not_sure",
            NEEDS_HELP: "needs_help",
          };
          setAlert((prev) => ({
            ...prev,
            safetyAnswer: saMap[pmRes.request!.safetyAnswer!] ?? "safe",
          }));
        }
      }

      setMessages(
        msgRes.messages.map((m) => ({
          id: m.id,
          sender: m.senderRole === "DOCTOR" ? "doctor" : "patient",
          senderLabel: m.senderLabel,
          timestamp: new Date(m.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          text: m.content,
          isQuickReply: m.isQuickReply,
          cardCode: m.cardCode,
          deliveryStatus: m.deliveryStatus,
        })),
      );

      if (examRes.event) {
        const sMap: Record<string, ExamConsentState> = {
          WAITING: "waiting",
          YES: "yes",
          WAIT: "wait",
          STOP: "stop",
        };
        setExamConsentStatus(sMap[examRes.event.status] ?? "not_sent");
        setExamConsentAskedAt(
          new Date(examRes.event.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        );
        setExamConsentRespondedAt(
          examRes.event.respondedAt
            ? new Date(examRes.event.respondedAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })
            : null,
        );
      } else {
        setExamConsentStatus("not_sent");
      }

      if (showMeRes.session) {
        setShowMeSessionId(showMeRes.session.id);
        setShowMeResponses(showMeRes.session.responses ?? []);
        const topicMap: Record<string, ShowMeTopic> = {
          NEXT_VISIT: "Next visit",
          MEDICINE: "Medicine",
          INSTRUCTION: "Instruction",
        };
        const statusMap: Record<string, ShowMeStatus> = {
          WAITING: "waiting",
          MATCHED: "matched",
          WRONG: "wrong",
          NOT_SURE: "not_sure",
          REEXPLAIN: "reexplain",
          COMPLETED: "matched",
        };
        setShowMeTopic(topicMap[showMeRes.session.topic] ?? "Next visit");
        const nextStatus = statusMap[showMeRes.session.status] ?? "ready";
        setShowMeStatus(nextStatus);
        setShowMeConfirmed(
          showMeRes.session.status === "COMPLETED" ||
            showMeRes.session.status === "MATCHED",
        );
      } else {
        setShowMeSessionId(null);
        setShowMeResponses([]);
        setShowMeStatus("ready");
      }

      if (careRes.carePlan) {
        const cp = careRes.carePlan;
        setCarePlan({
          findings: cp.findings,
          actionsSummary: cp.actionsSummary,
          warningSigns: cp.warningSigns,
          nextVisitLabel: cp.nextVisitLabel ?? initialCarePlan.nextVisitLabel,
          clinicName: cp.clinicName ?? careRes.clinicName,
          medicines: Array.isArray(cp.medicinesPlanJson)
            ? cp.medicinesPlanJson
            : initialCarePlan.medicines,
          vibrateAndFlash: cp.vibrateReminders,
          dayBeforeReminder: cp.dayBeforeReminder,
          sentToPatient: Boolean(cp.sharedWithPatientAt),
        });
      }
    } catch {
      // Preserve UI cleanly on transient fetch error
    }
  }, [user?.role, selectedAppointmentId]);

  useEffect(() => {
    if (user?.role === "DOCTOR") {
      void refreshDoctorConsultationData();
    } else {
      setMessages(initialConsultationMessages);
      setCarePlan(initialCarePlan);
      setConsultationClosed(false);
    }
  }, [user?.role, selectedAppointmentId, refreshDoctorConsultationData]);

  const handleDoctorWsEvent = useCallback(
    (evt: ConsultationWsEvent) => {
      if (evt.type === "message.created" && evt.payload) {
        const m = evt.payload as ApiConsultationMessage;
        const mappedMsg: ConsultationMessage = {
          id: m.id,
          sender: m.senderRole === "DOCTOR" ? "doctor" : "patient",
          senderLabel: m.senderLabel,
          timestamp: new Date(m.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          text: m.content,
          isQuickReply: m.isQuickReply,
          cardCode: m.cardCode,
          deliveryStatus: m.deliveryStatus,
        };
        setMessages((prev) =>
          prev.some((x) => x.id === mappedMsg.id) ? prev : [...prev, mappedMsg],
        );
      } else if (
        evt.type === "private_moment.updated" ||
        evt.type === "exam_communication.updated" ||
        evt.type === "show_me.updated" ||
        evt.type === "care_plan.updated"
      ) {
        void refreshDoctorConsultationData();
      } else if (evt.type === "session.closed") {
        setConsultationClosed(true);
        setAccessEnded(true);
        void reloadDoctorAppointments();
      }
    },
    [refreshDoctorConsultationData, reloadDoctorAppointments],
  );

  const realtimeState = useConsultationSocket(
    selectedAppointmentId ? buildWebConsultationWsUrl(selectedAppointmentId) : null,
    user?.role === "DOCTOR" && Boolean(selectedAppointmentId) && !consultationClosed,
    handleDoctorWsEvent,
    () => {
      void refreshDoctorConsultationData();
    },
  );

  const acknowledgeAlert = async () => {
    setAcknowledgingAlert(true);
    try {
      if (user?.role === "DOCTOR" && selectedAppointmentId && privateMomentRequestId) {
        await doctorAdminApi.updatePrivateMomentStage(
          selectedAppointmentId,
          privateMomentRequestId,
          "ARRANGING",
        );
        await refreshDoctorConsultationData();
        return;
      }
      const updated = await mockApi.acknowledgePrivateMoment(true);
      setAlert((prev) => ({
        ...prev,
        ...updated,
        stage: prev.stage === "alone" ? "alone" : "arranging",
      }));
    } finally {
      setAcknowledgingAlert(false);
    }
  };

  const resetDemoAlert = async () => {
    const updated = await mockApi.acknowledgePrivateMoment(false);
    setAlert((prev) => ({ ...prev, ...updated, stage: "requested" }));
  };

  const setPrivateMomentStage = (stage: PrivateMomentStage) => {
    setAlert((prev) => ({
      ...prev,
      acknowledged: stage !== "requested",
      stage,
    }));
    if (user?.role === "DOCTOR" && selectedAppointmentId && privateMomentRequestId) {
      const apiStage = stage === "alone" ? "ALONE" : "ARRANGING";
      void doctorAdminApi
        .updatePrivateMomentStage(
          selectedAppointmentId,
          privateMomentRequestId,
          apiStage,
        )
        .then(() => refreshDoctorConsultationData())
        .catch(() => {});
    }
  };

  const setSafetyAnswer = (safetyAnswer: SafetyAnswer) => {
    setAlert((prev) => ({ ...prev, safetyAnswer }));
  };

  const setSafetyBlurred = (safetyBlurred: boolean) => {
    setAlert((prev) => ({ ...prev, safetyBlurred }));
  };

  const setConfidentialNote = (confidentialNote: string) => {
    setAlert((prev) => ({ ...prev, confidentialNote }));
  };

  const sendMessage = (
    text: string,
    sender: "doctor" | "patient" = "doctor",
    isQuickReply = false,
    cardTitle?: string,
    cardCode?: string,
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    if (user?.role === "DOCTOR" && selectedAppointmentId && sender === "doctor") {
      void doctorAdminApi
        .sendConsultationMessage(selectedAppointmentId, {
          content: trimmed,
          cardCode: cardCode ?? (cardTitle ? "visual-card" : undefined),
          isQuickReply,
        })
        .then((saved) => {
          const uiMsg: ConsultationMessage = {
            id: saved.id,
            sender: "doctor",
            senderLabel: saved.senderLabel,
            timestamp: new Date(saved.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            text: saved.content,
            isQuickReply: saved.isQuickReply,
            cardTitle,
            cardCode: saved.cardCode,
            deliveryStatus: saved.deliveryStatus,
          };
          setMessages((prev) =>
            prev.some((x) => x.id === uiMsg.id) ? prev : [...prev, uiMsg],
          );
        })
        .catch(() => {});
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}-${prev.length}`,
        sender,
        senderLabel: sender === "doctor" ? "Dr. Silva" : "Anjali",
        timestamp: isQuickReply ? "quick reply" : currentTimeLabel(),
        text: trimmed,
        isQuickReply,
        cardTitle,
      },
    ]);
  };

  const sendExamConsentRequest = () => {
    setExamConsentStatus("waiting");
    setExamConsentAskedAt(currentTimeLabel());
    setExamConsentRespondedAt(null);
    if (user?.role === "DOCTOR" && selectedAppointmentId) {
      void doctorAdminApi
        .triggerExamCommunication(selectedAppointmentId, "GENTLE_ABDOMINAL_CHECK")
        .then(() => refreshDoctorConsultationData())
        .catch(() => {});
    }
  };

  const handleSetExamConsentStatus = (status: ExamConsentState) => {
    setExamConsentStatus(status);
    if (status === "yes" || status === "wait" || status === "stop") {
      setExamConsentRespondedAt(currentTimeLabel());
    }
  };

  const startRealShowMeSession = async (optionKeys: string[]) => {
    setShowMeStatus("waiting");
    if (user?.role === "DOCTOR" && selectedAppointmentId) {
      const topicApi =
        showMeTopic === "Medicine"
          ? "MEDICINE"
          : showMeTopic === "Instruction"
            ? "INSTRUCTION"
            : "NEXT_VISIT";
      const res = await doctorAdminApi.startShowMeSession(selectedAppointmentId, {
        topic: topicApi,
        optionKeys,
      });
      setShowMeSessionId(res.session.id);
    }
  };

  const triggerDoctorShowMeAction = async (
    status: "WAITING" | "REEXPLAIN" | "COMPLETED",
    reexplainSteps?: string[],
  ) => {
    if (status === "REEXPLAIN") setShowMeStatus("reexplain");
    else if (status === "WAITING") setShowMeStatus("waiting");
    else {
      setShowMeStatus("matched");
      setShowMeConfirmed(true);
    }
    if (user?.role === "DOCTOR" && selectedAppointmentId && showMeSessionId) {
      await doctorAdminApi.updateShowMeStatus(
        selectedAppointmentId,
        showMeSessionId,
        { status, reexplainSteps },
      );
      await refreshDoctorConsultationData();
    }
  };

  const updateCarePlan = (patch: Partial<CarePlanState>) => {
    setCarePlan((prev) => ({ ...prev, ...patch }));
  };

  const saveCarePlanToServer = async (shareWithPatient: boolean): Promise<boolean> => {
    if (user?.role !== "DOCTOR" || !selectedAppointmentId) {
      updateCarePlan({ sentToPatient: shareWithPatient });
      return true;
    }
    setSavingCarePlan(true);
    try {
      await doctorAdminApi.saveCarePlan(selectedAppointmentId, {
        findings: carePlan.findings,
        actionsSummary: carePlan.actionsSummary,
        medicinesPlan: carePlan.medicines,
        warningSigns: carePlan.warningSigns,
        nextVisitLabel: carePlan.nextVisitLabel,
        clinicName: carePlan.clinicName,
        vibrateReminders: carePlan.vibrateAndFlash,
        dayBeforeReminder: carePlan.dayBeforeReminder,
        shareWithPatient,
      });
      updateCarePlan({ sentToPatient: shareWithPatient });
      return true;
    } catch {
      return false;
    } finally {
      setSavingCarePlan(false);
    }
  };

  const completeConsultationSession = async () => {
    if (user?.role === "DOCTOR" && selectedAppointmentId) {
      await doctorAdminApi.closeConsultationSession(selectedAppointmentId);
      setConsultationClosed(true);
      setApprovedSummary(null);
      setAccessEnded(true);
      await reloadDoctorAppointments();
      const summary = await doctorAdminApi
        .getClosureSummary(selectedAppointmentId)
        .catch(() => null);
      if (summary) setClosureSummary(summary);
      return;
    }

    const updated = await mockApi.completeAppointment("HV-042");
    setAppointments(updated);
    setAlert((prev) => ({ ...prev, acknowledged: true }));
    setAccessEnded(true);
  };

  const resetAllDemoState = async () => {
    await mockApi.resetDemoData();
    const [items, alertItem] = await Promise.all([
      mockApi.getAppointments(),
      mockApi.getPrivateMomentAlert(),
    ]);
    setAppointments(items);
    setAlert(alertItem);
    setSearchQuery("");
    setAccessEnded(false);
    setInfoRequestSent(false);
    setMessages(initialConsultationMessages);
    setPrivateClinicalNotes("");
    setExamConsentStatus("not_sent");
    setExamConsentAskedAt("10:41 AM");
    setExamConsentRespondedAt(null);
    setShowMeTopic("Next visit");
    setShowMeStatus("ready");
    setShowMeConfirmed(false);
    setCarePlan(initialCarePlan);
    setIsLocked(false);
    setNetworkError(false);
    setSimulateNoAppointments(false);
  };

  return (
    <DoctorWorkflowContext.Provider
      value={{
        appointments,
        loadingAppointments,
        selectedAppointmentId,
        setSelectedAppointmentId,
        reloadDoctorAppointments,
        approvedSummary,
        loadingSummary,
        summaryErrorReason,
        loadApprovedSummary,
        redeemVisitPassToken,
        requestMoreInfoFromPatient,
        realtimeState,
        consultationClosed,
        privateMomentRequestId,
        hasActivePrivateMoment,
        searchQuery,
        setSearchQuery,
        alert,
        acknowledgingAlert,
        acknowledgeAlert,
        resetDemoAlert,
        setPrivateMomentStage,
        setSafetyAnswer,
        setSafetyBlurred,
        setConfidentialNote,
        accessEnded,
        setAccessEnded,
        infoRequestSent,
        setInfoRequestSent,
        messages,
        sendMessage,
        privateClinicalNotes,
        setPrivateClinicalNotes,
        examConsentStatus,
        setExamConsentStatus: handleSetExamConsentStatus,
        examConsentAskedAt,
        examConsentRespondedAt,
        sendExamConsentRequest,
        showMeTopic,
        setShowMeTopic,
        showMeStatus,
        setShowMeStatus,
        showMeConfirmed,
        setShowMeConfirmed,
        showMeSessionId,
        showMeResponses,
        startRealShowMeSession,
        triggerDoctorShowMeAction,
        carePlan,
        savingCarePlan,
        updateCarePlan,
        saveCarePlanToServer,
        closureSummary,
        completeConsultationSession,
        isLocked,
        setIsLocked,
        networkError,
        setNetworkError,
        simulateNoAppointments,
        setSimulateNoAppointments,
        languageSetting,
        setLanguageSetting,
        notificationsEnabled,
        setNotificationsEnabled,
        resetAllDemoState,
      }}
    >
      {children}
    </DoctorWorkflowContext.Provider>
  );
}

export function useDoctorWorkflow() {
  const ctx = useContext(DoctorWorkflowContext);
  if (!ctx) {
    throw new Error("useDoctorWorkflow must be used within DoctorWorkflowProvider");
  }
  return ctx;
}
