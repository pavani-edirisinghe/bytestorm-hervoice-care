import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import QRCode from "qrcode";
import { changeAppLanguage } from "../i18n/config";
import {
  apiLangToUi,
  buildDoctorScanPassUrl,
  getStoredLanguage,
  patientLangToUi,
  uiLangToApi,
  uiLangToPatientLang,
  useConsultationSocket,
  type ApiCarePlanRecord,
  type ApiClosureSummary,
  type ApiConsultationMessage,
  type ApiExamCommunicationEvent,
  type ApiPatientAppointment,
  type ApiPatientSharingState,
  type ApiPrivateMomentDetail,
  type ApiSafetyAnswer,
  type ApiShowMeSession,
  type ConsultationMessage,
  type ConsultationWsEvent,
  type PatientLanguage,
  type RealtimeChannelState,
} from "@hervoice/shared";
import {
  ApiError,
  DOCTOR_WEB_URL,
  buildMobileConsultationWsUrl,
  patientApi,
} from "../services/patientApi";
import { useAuth } from "./AuthContext";

function mapApiMessageToUi(m: ApiConsultationMessage): ConsultationMessage {
  return {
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
}

export type { PatientLanguage };
export type AuthMode = "none" | "account" | "guest";
export type ShareDuration = "30 min" | "1 hour" | "2 hours" | "Until visit ends";
export type PrivateMomentPatientStatus = "idle" | "sent" | "alone";
export type ShowMePatientStep = "intro" | "q1" | "q1_clarify" | "q2" | "q2_clarify" | "result";

export interface SymptomItem {
  id: string;
  area: string;
  strength: string;
  duration: string;
  isPrivate: boolean;
}

export interface MedicineItem {
  id: string;
  name: string;
  schedule: string;
}

export interface SharePermissions {
  basics: boolean;
  symptoms: boolean;
  medicines: boolean;
  history: boolean;
  // Private notes are strictly excluded by default and locked.
}

export interface PatientHealthCardState {
  fullName: string;
  age: string;
  city: string;
  phone: string;
  visitReason: string;
  symptoms: SymptomItem[];
  medicines: MedicineItem[];
  allergies: string[];
  historyNote: string;
  privateNotes: string;
}

export interface SharingHistoryEntry {
  id: string;
  action: string;
  time: string;
  detail: string;
}

export interface VisitPassQrState {
  token: string;
  qrPayload: string;
  qrDataUrl: string;
  tokenExpiresAt: string;
}

function durationToMinutes(d: ShareDuration): 30 | 60 | 120 | 480 {
  if (d === "30 min") return 30;
  if (d === "2 hours") return 120;
  if (d === "Until visit ends") return 480;
  return 60;
}

function minutesToDuration(mins?: number): ShareDuration {
  if (mins === 30) return "30 min";
  if (mins === 120) return "2 hours";
  if (mins === 480) return "Until visit ends";
  return "1 hour";
}

function mapAuditActionLabel(action: string): string {
  switch (action) {
    case "SHARING_PERMISSION_UPDATED":
      return "Sharing settings approved";
    case "VISIT_PASS_CREATED":
      return "Temporary QR Visit Pass created";
    case "VISIT_PASS_REDEEMED":
      return "Doctor opened approved summary";
    case "SHARING_REVOKED_IMMEDIATELY":
      return "Sharing stopped by patient";
    case "DOCTOR_REQUESTED_MORE_INFO":
      return "Doctor requested more information";
    case "DOCTOR_READ_APPROVED_SUMMARY":
      return "Doctor refreshed approved summary";
    default:
      return action;
  }
}

interface PatientWorkflowContextValue {
  language: PatientLanguage;
  setLanguage: (lang: PatientLanguage) => void;
  communicationSupports: string[];
  toggleCommunicationSupport: (support: string) => void;
  largeText: boolean;
  setLargeText: (v: boolean) => void;
  highContrast: boolean;
  setHighContrast: (v: boolean) => void;
  reduceMotion: boolean;
  setReduceMotion: (v: boolean) => void;
  vibrateAlerts: boolean;
  setVibrateAlerts: (v: boolean) => void;
  disguiseEnabled: boolean;
  setDisguiseEnabled: (v: boolean) => void;
  authMode: AuthMode;
  accountName: string;
  accountEmail: string;
  signInAsAccount: (name: string, email: string) => void;
  continueAsGuest: () => void;
  signOutPatient: () => void;
  healthCard: PatientHealthCardState;
  healthCardSaveStatus: "idle" | "saving" | "saved" | "error";
  updateBasics: (patch: Partial<Pick<PatientHealthCardState, "fullName" | "age" | "city" | "phone">>) => void;
  updateVisitReason: (reason: string) => void;
  addSymptom: (symptom: Omit<SymptomItem, "id">) => void;
  removeSymptom: (id: string) => void;
  addMedicine: (med: Omit<MedicineItem, "id">) => void;
  removeMedicine: (id: string) => void;
  addAllergy: (allergy: string) => void;
  removeAllergy: (allergy: string) => void;
  updateHistoryNote: (note: string) => void;
  updatePrivateNotes: (note: string) => void;
  patientAppointments: ApiPatientAppointment[];
  activeAppointment: ApiPatientAppointment | null;
  sharingState: ApiPatientSharingState | null;
  sharingError: string | null;
  sharingLoading: boolean;
  passLoading: boolean;
  visitPassQr: VisitPassQrState | null;
  permissions: SharePermissions;
  togglePermission: (key: keyof SharePermissions) => void;
  shareDuration: ShareDuration;
  setShareDuration: (d: ShareDuration) => void;
  sharingActive: boolean;
  sharingEndedAt: string | null;
  visitCode: string;
  secondsLeft: number;
  refreshSharingState: () => Promise<void>;
  previewSharingWithServer: () => Promise<boolean>;
  activateVisitPass: () => Promise<boolean>;
  refreshVisitCode: () => Promise<void>;
  stopSharingNow: () => Promise<void>;
  sharingHistory: SharingHistoryEntry[];
  realtimeState: RealtimeChannelState;
  consultationClosed: boolean;
  privateMomentDetail: ApiPrivateMomentDetail | null;
  privateMomentStatus: PrivateMomentPatientStatus;
  requestPrivateMoment: () => void;
  submitSafetyAnswer: (answer: ApiSafetyAnswer) => Promise<void>;
  simulateDoctorAloneConfirm: () => void;
  resetPrivateMoment: () => void;
  chatMessages: ConsultationMessage[];
  sendPatientMessage: (text: string, cardTitle?: string, cardCode?: string, isQuickReply?: boolean) => void;
  examPromptEvent: ApiExamCommunicationEvent | null;
  examConsentChoice: "pending" | "yes" | "wait" | "stop";
  setExamConsentChoice: (c: "pending" | "yes" | "wait" | "stop") => void;
  showMeSession: ApiShowMeSession | null;
  showMeStep: ShowMePatientStep;
  setShowMeStep: (s: ShowMePatientStep) => void;
  q1Completed: boolean;
  q2Completed: boolean;
  answerShowMeQ1: (choice: "stomach" | "injection" | "blood" | "unsure") => void;
  answerShowMeQ2: (choice: "stop" | "quiet" | "leave" | "unsure") => void;
  resetShowMe: () => void;
  carePlanRecord: ApiCarePlanRecord | null;
  refreshCarePlan: () => Promise<void>;
  closureSummary: ApiClosureSummary | null;
  refreshClosureSummary: () => Promise<void>;
  remindersEnabled: boolean;
  setRemindersEnabled: (v: boolean) => void;
  summarySavedToPhone: boolean;
  setSummarySavedToPhone: (v: boolean) => void;
  visitDataDeleted: boolean;
  deleteAllVisitData: () => void;
  resetPatientDemo: () => void;
}

const PatientWorkflowContext = createContext<PatientWorkflowContextValue | null>(null);

const INITIAL_HEALTH_CARD: PatientHealthCardState = {
  fullName: "Anjali Perera",
  age: "29",
  city: "Kandy",
  phone: "+94 77 412 8890",
  visitReason: "Stomach pain for a few days",
  symptoms: [
    {
      id: "sym-1",
      area: "Stomach pain",
      strength: "3 of 4",
      duration: "A few days",
      isPrivate: false,
    },
  ],
  medicines: [],
  allergies: [],
  historyNote: "Deaf · prefers written messages and visual prompts",
  privateNotes: "Prefer female doctor present during examination.",
};

const EMPTY_VERIFIED_HEALTH_CARD: PatientHealthCardState = {
  fullName: "",
  age: "",
  city: "",
  phone: "",
  visitReason: "",
  symptoms: [],
  medicines: [],
  allergies: [],
  historyNote: "",
  privateNotes: "",
};

const INITIAL_MESSAGES: ConsultationMessage[] = [
  {
    id: "pm-1",
    sender: "doctor",
    senderLabel: "Dr. Silva",
    timestamp: "10:32",
    text: "Hello Anjali. Tell me what has been troubling you.",
  },
];

const INITIAL_HISTORY: SharingHistoryEntry[] = [
  {
    id: "sh-1",
    action: "Visit pass created (simulated)",
    time: "10:30 AM",
    detail: "Basics, Symptoms, Medical history · 1 hour",
  },
  {
    id: "sh-2",
    action: "Doctor opened your card",
    time: "10:32 AM",
    detail: "Dr. Maya Silva · Kandy Teaching Clinic",
  },
];

export function PatientWorkflowProvider({ children }: { children: ReactNode }) {
  const { user, patientProfile } = useAuth();
  const [language, setLanguageState] = useState<PatientLanguage>(() =>
    uiLangToPatientLang(getStoredLanguage()),
  );
  const [communicationSupports, setCommunicationSupports] = useState<string[]>([
    "Written messages",
    "Visual prompts",
  ]);
  const [largeText, setLargeTextState] = useState(false);
  const [highContrast, setHighContrastState] = useState(false);
  const [reduceMotion, setReduceMotionState] = useState(false);
  const [vibrateAlerts, setVibrateAlertsState] = useState(true);
  const [disguiseEnabled, setDisguiseEnabledState] = useState(false);

  const [authMode, setAuthMode] = useState<AuthMode>("none");
  const [accountName, setAccountName] = useState("Anjali");
  const [accountEmail, setAccountEmail] = useState("anjali@example.com");

  const [healthCard, setHealthCard] = useState<PatientHealthCardState>(INITIAL_HEALTH_CARD);
  const [healthCardSaveStatus, setHealthCardSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [patientAppointments, setPatientAppointments] = useState<ApiPatientAppointment[]>([]);
  const [sharingState, setSharingState] = useState<ApiPatientSharingState | null>(null);
  const [sharingError, setSharingError] = useState<string | null>(null);
  const [sharingLoading, setSharingLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [visitPassQr, setVisitPassQr] = useState<VisitPassQrState | null>(null);

  const [permissions, setPermissions] = useState<SharePermissions>({
    basics: false,
    symptoms: false,
    medicines: false,
    history: false,
  });
  const [shareDuration, setShareDuration] = useState<ShareDuration>("1 hour");
  const [sharingActive, setSharingActive] = useState(false);
  const [sharingEndedAt, setSharingEndedAt] = useState<string | null>(null);
  const [visitCode, setVisitCode] = useState("HV-042");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [sharingHistory, setSharingHistory] = useState<SharingHistoryEntry[]>(INITIAL_HISTORY);

  const [privateMomentDetail, setPrivateMomentDetail] =
    useState<ApiPrivateMomentDetail | null>(null);
  const [privateMomentStatus, setPrivateMomentStatus] =
    useState<PrivateMomentPatientStatus>("idle");
  const [chatMessages, setChatMessages] = useState<ConsultationMessage[]>(INITIAL_MESSAGES);
  const [examPromptEvent, setExamPromptEvent] =
    useState<ApiExamCommunicationEvent | null>(null);
  const [examConsentChoice, setExamConsentChoiceState] = useState<
    "pending" | "yes" | "wait" | "stop"
  >("pending");

  const [showMeSession, setShowMeSession] = useState<ApiShowMeSession | null>(null);
  const [showMeStep, setShowMeStep] = useState<ShowMePatientStep>("intro");
  const [q1Completed, setQ1Completed] = useState(false);
  const [q2Completed, setQ2Completed] = useState(false);

  const [carePlanRecord, setCarePlanRecord] = useState<ApiCarePlanRecord | null>(null);
  const [closureSummary, setClosureSummary] = useState<ApiClosureSummary | null>(null);
  const [consultationClosed, setConsultationClosed] = useState(false);

  const [remindersEnabled, setRemindersEnabledState] = useState(true);
  const [summarySavedToPhone, setSummarySavedToPhoneState] = useState(false);
  const [visitDataDeleted, setVisitDataDeleted] = useState(false);

  const cardSaveTimerRef = useRef<number | null>(null);
  const noteSaveTimerRef = useRef<number | null>(null);

  const activeAppointment = patientAppointments[0] ?? null;

  const applyServerSharingState = useCallback((state: ApiPatientSharingState) => {
    setSharingState(state);
    setVisitCode(state.visitCode);
    setPermissions({
      basics: state.sharing.shareBasics,
      symptoms: state.sharing.shareSymptoms,
      medicines: state.sharing.shareMedicines,
      history: state.sharing.shareHistory,
    });
    setShareDuration(minutesToDuration(state.sharing.durationMinutes));
    const isActive = state.sharing.status === "ACTIVE";
    setSharingActive(isActive);
    setSecondsLeft(isActive ? state.sharing.secondsRemaining : 0);
    if (state.sharing.status === "REVOKED") {
      setSharingEndedAt(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      );
      setVisitPassQr(null);
    } else if (isActive) {
      setSharingEndedAt(null);
    }
    setSharingHistory(
      state.history.map((entry) => ({
        id: entry.id,
        action: mapAuditActionLabel(entry.action),
        time: new Date(entry.createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        detail: `${state.clinic.name} · ${entry.outcome}`,
      })),
    );
  }, []);

  const refreshSharingState = useCallback(async () => {
    if (user?.role !== "PATIENT" || !activeAppointment) return;
    setSharingLoading(true);
    try {
      const state = await patientApi.getPatientAppointmentSharing(activeAppointment.id);
      applyServerSharingState(state);
    } catch {
      // Preserve existing state if transient failure
    } finally {
      setSharingLoading(false);
    }
  }, [user?.role, activeAppointment, applyServerSharingState]);

  // Sync verified Patient profile, encrypted health card & appointments from PostgreSQL
  useEffect(() => {
    if (user?.role !== "PATIENT" || !patientProfile) {
      return;
    }
    setAuthMode("account");
    setAccountName(patientProfile.displayName || patientProfile.fullName.split(" ")[0] || "Anjali");
    setAccountEmail(user.email ?? user.phone ?? "");
    setSharingError(null);

    const prefs = patientProfile.preferences;
    if (prefs) {
      const uiLang =
        prefs.languageCode ?? apiLangToUi(prefs.preferredLanguage);
      changeAppLanguage(uiLang);
      setLanguageState(uiLangToPatientLang(uiLang));
      const nextSupports = [
        prefs.supportsWritten ? "Written messages" : null,
        prefs.supportsVisualPrompts ? "Visual prompts" : null,
        prefs.supportsSignInterpreter ? "Sign interpreter" : null,
      ].filter(Boolean) as string[];
      setCommunicationSupports(nextSupports);
      setLargeTextState(prefs.largeText);
      setHighContrastState(prefs.highContrast);
      setReduceMotionState(prefs.reduceMotion);
      setVibrateAlertsState(prefs.vibrateAlerts);
      setDisguiseEnabledState(prefs.disguiseEnabled);
    }

    let active = true;
    Promise.all([
      patientApi.getPatientHealthCard(),
      patientApi.getPatientAppointments(),
    ])
      .then(async ([cardRes, apptsRes]) => {
        if (!active) return;
        const card = cardRes.healthCard;
        setHealthCard({
          ...EMPTY_VERIFIED_HEALTH_CARD,
          fullName: patientProfile.fullName,
          age: patientProfile.age ? String(patientProfile.age) : "",
          city: patientProfile.city ?? "",
          phone: patientProfile.phone ?? "",
          visitReason: card?.visitReason ?? "",
          symptoms: Array.isArray(card?.symptomsJson) ? card.symptomsJson : [],
          medicines: Array.isArray(card?.medicinesJson) ? card.medicinesJson : [],
          allergies: Array.isArray(card?.allergiesJson) ? card.allergiesJson : [],
          historyNote: card?.medicalHistoryNote ?? "",
          privateNotes: cardRes.privateNotes ?? "",
        });
        setPatientAppointments(apptsRes);

        if (apptsRes[0]) {
          try {
            const state = await patientApi.getPatientAppointmentSharing(apptsRes[0].id);
            if (active) {
              applyServerSharingState(state);
            }
          } catch {
            // Keep appointment summary
          }
        } else {
          setSharingState(null);
          setSharingActive(false);
          setPermissions({ basics: false, symptoms: false, medicines: false, history: false });
          setSharingHistory([]);
        }
      })
      .catch(() => {
        // Keep partial state safely
      });

    return () => {
      active = false;
    };
  }, [user, patientProfile, applyServerSharingState]);

  const persistHealthCard = useCallback(
    (nextCard: PatientHealthCardState, immediate = false) => {
      if (user?.role !== "PATIENT") return;
      if (cardSaveTimerRef.current) {
        window.clearTimeout(cardSaveTimerRef.current);
      }
      const runSave = () => {
        setHealthCardSaveStatus("saving");
        const basicsSummary = [nextCard.fullName, nextCard.age, nextCard.city]
          .filter((v) => v.trim().length > 0)
          .join(" · ");
        void patientApi
          .updatePatientHealthCard({
            basicsSummary,
            visitReason: nextCard.visitReason,
            symptoms: nextCard.symptoms,
            medicines: nextCard.medicines,
            allergies: nextCard.allergies,
            medicalHistoryNote: nextCard.historyNote,
          })
          .then(() => setHealthCardSaveStatus("saved"))
          .catch(() => setHealthCardSaveStatus("error"));
      };

      if (immediate) {
        runSave();
      } else {
        cardSaveTimerRef.current = window.setTimeout(runSave, 350);
      }
    },
    [user?.role],
  );

  useEffect(() => {
    if (!sharingActive || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sharingActive, secondsLeft]);

  const syncPrefsIfVerified = (patch: Parameters<typeof patientApi.updatePatientPreferences>[0]) => {
    if (user?.role === "PATIENT") {
      void patientApi.updatePatientPreferences(patch).catch(() => {});
    }
  };

  const setLanguage = (lang: PatientLanguage) => {
    const uiLang = patientLangToUi(lang);
    setLanguageState(lang);
    changeAppLanguage(uiLang);
    syncPrefsIfVerified({ preferredLanguage: uiLangToApi(uiLang) });
  };

  const setLargeText = (v: boolean) => {
    setLargeTextState(v);
    syncPrefsIfVerified({ largeText: v });
  };

  const setHighContrast = (v: boolean) => {
    setHighContrastState(v);
    syncPrefsIfVerified({ highContrast: v });
  };

  const setReduceMotion = (v: boolean) => {
    setReduceMotionState(v);
    syncPrefsIfVerified({ reduceMotion: v });
  };

  const setVibrateAlerts = (v: boolean) => {
    setVibrateAlertsState(v);
    syncPrefsIfVerified({ vibrateAlerts: v });
  };

  const setDisguiseEnabled = (v: boolean) => {
    setDisguiseEnabledState(v);
    syncPrefsIfVerified({ disguiseEnabled: v });
  };

  const toggleCommunicationSupport = (support: string) => {
    setCommunicationSupports((prev) => {
      const next = prev.includes(support)
        ? prev.filter((item) => item !== support)
        : [...prev, support];
      syncPrefsIfVerified({
        supportsWritten: next.includes("Written messages"),
        supportsVisualPrompts: next.includes("Visual prompts"),
        supportsSignInterpreter: next.includes("Sign interpreter"),
      });
      return next;
    });
  };

  const signInAsAccount = (name: string, email: string) => {
    const cleanName = name.trim() || "Anjali";
    setAuthMode("account");
    setAccountName(cleanName.split(" ")[0]);
    setAccountEmail(email.trim() || "anjali@example.com");
    setHealthCard((prev) => ({
      ...prev,
      fullName: cleanName.includes(" ") ? cleanName : `${cleanName} Perera`,
    }));
    setVisitDataDeleted(false);
  };

  const continueAsGuest = () => {
    setAuthMode("guest");
    setAccountName("guest");
    setHealthCard(INITIAL_HEALTH_CARD);
    setPatientAppointments([]);
    setSharingState(null);
    setVisitPassQr(null);
  };

  const signOutPatient = () => {
    setAuthMode("none");
    setPatientAppointments([]);
    setSharingState(null);
    setVisitPassQr(null);
  };

  const updateBasics: PatientWorkflowContextValue["updateBasics"] = (patch) => {
    setHealthCard((prev) => {
      const next = { ...prev, ...patch };
      if (user?.role === "PATIENT") {
        const parsedAge = Number(next.age);
        void patientApi
          .updatePatientMe({
            ...(patch.fullName !== undefined ? { fullName: next.fullName } : {}),
            ...(patch.city !== undefined ? { city: next.city } : {}),
            ...(patch.phone !== undefined ? { phone: next.phone } : {}),
            ...(patch.age !== undefined && Number.isFinite(parsedAge) && parsedAge >= 13
              ? { age: parsedAge }
              : {}),
          })
          .catch(() => {});
        persistHealthCard(next, false);
      }
      return next;
    });
  };

  const updateVisitReason = (visitReason: string) => {
    setHealthCard((prev) => {
      const next = { ...prev, visitReason };
      persistHealthCard(next, false);
      return next;
    });
  };

  const addSymptom = (symptom: Omit<SymptomItem, "id">) => {
    setHealthCard((prev) => {
      const next = {
        ...prev,
        symptoms: [
          ...prev.symptoms,
          { ...symptom, id: `sym-${Date.now()}` },
        ],
      };
      persistHealthCard(next, true);
      return next;
    });
  };

  const removeSymptom = (id: string) => {
    setHealthCard((prev) => {
      const next = {
        ...prev,
        symptoms: prev.symptoms.filter((s) => s.id !== id),
      };
      persistHealthCard(next, true);
      return next;
    });
  };

  const addMedicine = (med: Omit<MedicineItem, "id">) => {
    setHealthCard((prev) => {
      const next = {
        ...prev,
        medicines: [...prev.medicines, { ...med, id: `med-${Date.now()}` }],
      };
      persistHealthCard(next, true);
      return next;
    });
  };

  const removeMedicine = (id: string) => {
    setHealthCard((prev) => {
      const next = {
        ...prev,
        medicines: prev.medicines.filter((m) => m.id !== id),
      };
      persistHealthCard(next, true);
      return next;
    });
  };

  const addAllergy = (allergy: string) => {
    const trimmed = allergy.trim();
    if (!trimmed) return;
    setHealthCard((prev) => {
      if (prev.allergies.includes(trimmed)) return prev;
      const next = { ...prev, allergies: [...prev.allergies, trimmed] };
      persistHealthCard(next, true);
      return next;
    });
  };

  const removeAllergy = (allergy: string) => {
    setHealthCard((prev) => {
      const next = {
        ...prev,
        allergies: prev.allergies.filter((a) => a !== allergy),
      };
      persistHealthCard(next, true);
      return next;
    });
  };

  const updateHistoryNote = (note: string) => {
    setHealthCard((prev) => {
      const next = { ...prev, historyNote: note };
      persistHealthCard(next, false);
      return next;
    });
  };

  const updatePrivateNotes = (note: string) => {
    setHealthCard((prev) => ({ ...prev, privateNotes: note }));
    if (user?.role === "PATIENT") {
      if (noteSaveTimerRef.current) {
        window.clearTimeout(noteSaveTimerRef.current);
      }
      noteSaveTimerRef.current = window.setTimeout(() => {
        setHealthCardSaveStatus("saving");
        void patientApi
          .updatePatientPrivateNotes(note)
          .then(() => setHealthCardSaveStatus("saved"))
          .catch(() => setHealthCardSaveStatus("error"));
      }, 350);
    }
  };

  const togglePermission = (key: keyof SharePermissions) => {
    setSharingError(null);
    setPermissions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const previewSharingWithServer = async (): Promise<boolean> => {
    if (user?.role !== "PATIENT" || !activeAppointment) {
      return true;
    }
    setSharingLoading(true);
    setSharingError(null);
    try {
      const updated = await patientApi.updatePatientAppointmentSharing(
        activeAppointment.id,
        {
          shareBasics: permissions.basics,
          shareSymptoms: permissions.symptoms,
          shareMedicines: permissions.medicines,
          shareHistory: permissions.history,
          sharePrivateNotes: false,
          durationMinutes: durationToMinutes(shareDuration),
        },
      );
      applyServerSharingState(updated);
      return true;
    } catch (err) {
      setSharingError(
        err instanceof ApiError ? err.message : "Could not update sharing preview.",
      );
      return false;
    } finally {
      setSharingLoading(false);
    }
  };

  const generateQrState = async (
    token: string,
    _qrPayload: string,
    tokenExpiresAt: string,
  ) => {
    const webScanUrl = buildDoctorScanPassUrl(DOCTOR_WEB_URL, token);
    const qrDataUrl = await QRCode.toDataURL(webScanUrl, {
      width: 320,
      margin: 2,
      color: { dark: "#103b34", light: "#ffffff" },
    });
    setVisitPassQr({ token, qrPayload: webScanUrl, qrDataUrl, tokenExpiresAt });
  };

  const activateVisitPass = async (): Promise<boolean> => {
    setSharingError(null);
    if (user?.role !== "PATIENT" || !activeAppointment) {
      if (authMode === "guest") {
        const durationSecs = durationToMinutes(shareDuration) * 60;
        setSharingActive(true);
        setSharingEndedAt(null);
        setSecondsLeft(durationSecs);
        return true;
      }
      setSharingError("No linked appointment found for Visit Pass.");
      return false;
    }

    setPassLoading(true);
    try {
      const updatedSharing = await patientApi.updatePatientAppointmentSharing(
        activeAppointment.id,
        {
          shareBasics: permissions.basics,
          shareSymptoms: permissions.symptoms,
          shareMedicines: permissions.medicines,
          shareHistory: permissions.history,
          sharePrivateNotes: false,
          durationMinutes: durationToMinutes(shareDuration),
        },
      );
      applyServerSharingState(updatedSharing);

      if (updatedSharing.sharing.status !== "ACTIVE") {
        setSharingError("Choose at least one section before creating a Visit Pass.");
        return false;
      }

      const pass = await patientApi.createPatientVisitPass(activeAppointment.id, 15);
      await generateQrState(pass.token, pass.qrPayload, pass.tokenExpiresAt);
      const freshState = await patientApi.getPatientAppointmentSharing(
        activeAppointment.id,
      );
      applyServerSharingState(freshState);
      return true;
    } catch (err) {
      setSharingError(
        err instanceof ApiError ? err.message : "Could not create Visit Pass.",
      );
      return false;
    } finally {
      setPassLoading(false);
    }
  };

  const refreshVisitCode = async () => {
    setSharingError(null);
    if (user?.role === "PATIENT" && activeAppointment) {
      setPassLoading(true);
      try {
        const pass = await patientApi.createPatientVisitPass(activeAppointment.id, 15);
        await generateQrState(pass.token, pass.qrPayload, pass.tokenExpiresAt);
        const freshState = await patientApi.getPatientAppointmentSharing(
          activeAppointment.id,
        );
        applyServerSharingState(freshState);
      } catch (err) {
        setSharingError(
          err instanceof ApiError ? err.message : "Could not refresh Visit Pass.",
        );
      } finally {
        setPassLoading(false);
      }
      return;
    }

    const suffix = Math.floor(100 + Math.random() * 899);
    const nextCode = `HV-${suffix}`;
    setVisitCode(nextCode);
    setSecondsLeft(59 * 60 + 12);
  };

  const stopSharingNow = async () => {
    setSharingError(null);
    if (user?.role === "PATIENT" && activeAppointment) {
      setPassLoading(true);
      try {
        const revokedState = await patientApi.revokePatientAppointmentSharing(
          activeAppointment.id,
        );
        applyServerSharingState(revokedState);
      } catch (err) {
        setSharingError(
          err instanceof ApiError ? err.message : "Could not stop sharing right now.",
        );
      } finally {
        setPassLoading(false);
      }
      return;
    }

    const timeLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setSharingActive(false);
    setSharingEndedAt(timeLabel);
    setSharingHistory((prev) => [
      {
        id: `sh-${Date.now()}`,
        action: "Sharing stopped by patient",
        time: timeLabel,
        detail: "Access ended immediately",
      },
      ...prev,
    ]);
  };

  const syncPrivateMomentState = useCallback((req: ApiPrivateMomentDetail | null) => {
    setPrivateMomentDetail(req);
    if (!req || req.stage === "COMPLETED") {
      setPrivateMomentStatus("idle");
    } else if (req.stage === "ALONE") {
      setPrivateMomentStatus("alone");
    } else {
      setPrivateMomentStatus("sent");
    }
  }, []);

  const syncExamState = useCallback((evt: ApiExamCommunicationEvent | null) => {
    setExamPromptEvent(evt);
    if (!evt || evt.status === "WAITING") {
      setExamConsentChoiceState("pending");
    } else if (evt.status === "YES") {
      setExamConsentChoiceState("yes");
    } else if (evt.status === "WAIT") {
      setExamConsentChoiceState("wait");
    } else {
      setExamConsentChoiceState("stop");
    }
  }, []);

  const refreshConsultationAll = useCallback(async () => {
    if (user?.role !== "PATIENT" || !activeAppointment) return;
    try {
      const [pmRes, msgRes, examRes, showMeRes, careRes, closureRes] =
        await Promise.all([
          patientApi.getAppointmentPrivateMoment(activeAppointment.id),
          patientApi.listConsultationMessages(activeAppointment.id, false),
          patientApi.getExamCommunication(activeAppointment.id),
          patientApi.getShowMeState(activeAppointment.id),
          patientApi.getCarePlan(activeAppointment.id),
          patientApi.getClosureSummary(activeAppointment.id),
        ]);

      syncPrivateMomentState(pmRes.request);
      setChatMessages(msgRes.messages.map(mapApiMessageToUi));
      syncExamState(examRes.event);
      setShowMeSession(showMeRes.session);
      if (showMeRes.session?.status === "REEXPLAIN") {
        setShowMeStep("q1_clarify");
      } else if (showMeRes.session?.status === "COMPLETED") {
        setQ1Completed(true);
        setQ2Completed(true);
      }
      setCarePlanRecord(careRes.carePlan);
      if (careRes.carePlan) {
        setRemindersEnabledState(careRes.carePlan.vibrateReminders);
        setSummarySavedToPhoneState(Boolean(careRes.carePlan.patientSavedAt));
      }
      setClosureSummary(closureRes);
      setConsultationClosed(
        closureRes.status === "COMPLETED" || closureRes.status === "CANCELLED",
      );
    } catch {
      // Ignore transient errors cleanly
    }
  }, [user?.role, activeAppointment, syncPrivateMomentState, syncExamState]);

  useEffect(() => {
    if (user?.role === "PATIENT" && activeAppointment) {
      setConsultationClosed(
        activeAppointment.status === "COMPLETED" ||
          activeAppointment.status === "CANCELLED",
      );
      void refreshConsultationAll();
    } else if (authMode === "guest") {
      setChatMessages(INITIAL_MESSAGES);
      setConsultationClosed(false);
    }
  }, [user?.role, activeAppointment, authMode, refreshConsultationAll]);

  const handleWsEvent = useCallback(
    (evt: ConsultationWsEvent) => {
      if (evt.type === "message.created" && evt.payload) {
        const incoming = mapApiMessageToUi(evt.payload as ApiConsultationMessage);
        setChatMessages((prev) =>
          prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming],
        );
      } else if (
        evt.type === "private_moment.updated" ||
        evt.type === "exam_communication.updated" ||
        evt.type === "show_me.updated" ||
        evt.type === "care_plan.updated"
      ) {
        void refreshConsultationAll();
      } else if (evt.type === "session.closed") {
        setConsultationClosed(true);
        setSharingActive(false);
        void refreshConsultationAll();
        void refreshSharingState();
      }
    },
    [refreshConsultationAll, refreshSharingState],
  );

  const realtimeState = useConsultationSocket(
    activeAppointment ? buildMobileConsultationWsUrl(activeAppointment.id) : null,
    user?.role === "PATIENT" && Boolean(activeAppointment) && !consultationClosed,
    handleWsEvent,
    () => {
      void refreshConsultationAll();
    },
  );

  const refreshCarePlan = useCallback(async () => {
    if (user?.role !== "PATIENT" || !activeAppointment) return;
    const res = await patientApi.getCarePlan(activeAppointment.id);
    setCarePlanRecord(res.carePlan);
  }, [user?.role, activeAppointment]);

  const refreshClosureSummary = useCallback(async () => {
    if (user?.role !== "PATIENT" || !activeAppointment) return;
    const res = await patientApi.getClosureSummary(activeAppointment.id);
    setClosureSummary(res);
  }, [user?.role, activeAppointment]);

  const setRemindersEnabled = (v: boolean) => {
    setRemindersEnabledState(v);
    if (user?.role === "PATIENT" && activeAppointment && carePlanRecord) {
      void patientApi
        .updatePatientCarePreferences(activeAppointment.id, { vibrateReminders: v })
        .then((res) => setCarePlanRecord(res.carePlan))
        .catch(() => {});
    }
  };

  const setSummarySavedToPhone = (v: boolean) => {
    setSummarySavedToPhoneState(v);
    if (v && user?.role === "PATIENT" && activeAppointment && carePlanRecord) {
      void patientApi
        .updatePatientCarePreferences(activeAppointment.id, { markSavedToPhone: true })
        .then((res) => setCarePlanRecord(res.carePlan))
        .catch(() => {});
    }
  };

  const requestPrivateMoment = () => {
    setPrivateMomentStatus("sent");
    if (user?.role === "PATIENT" && activeAppointment) {
      void patientApi
        .requestPrivateMoment(activeAppointment.id)
        .then(() => refreshConsultationAll())
        .catch(() => {});
    }
  };

  const submitSafetyAnswer = async (safetyAnswer: ApiSafetyAnswer) => {
    if (
      user?.role === "PATIENT" &&
      activeAppointment &&
      privateMomentDetail?.id
    ) {
      await patientApi.submitPrivateMomentSafety(
        activeAppointment.id,
        privateMomentDetail.id,
        safetyAnswer,
      );
      await refreshConsultationAll();
    }
  };

  const simulateDoctorAloneConfirm = () => {
    setPrivateMomentStatus("alone");
  };

  const resetPrivateMoment = () => {
    setPrivateMomentStatus("idle");
  };

  const setExamConsentChoice = (c: "pending" | "yes" | "wait" | "stop") => {
    setExamConsentChoiceState(c);
    if (
      user?.role === "PATIENT" &&
      activeAppointment &&
      (c === "yes" || c === "wait" || c === "stop")
    ) {
      const apiStatus = c === "yes" ? "YES" : c === "wait" ? "WAIT" : "STOP";
      void patientApi
        .respondExamCommunication(activeAppointment.id, apiStatus)
        .then((res) => syncExamState(res.event))
        .catch(() => {});
    }
  };

  const sendPatientMessage = (
    text: string,
    cardTitle?: string,
    cardCode?: string,
    isQuickReply = false,
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    if (user?.role === "PATIENT" && activeAppointment) {
      void patientApi
        .sendConsultationMessage(activeAppointment.id, {
          content: trimmed,
          cardCode: cardCode ?? (cardTitle ? "picture-card" : undefined),
          isQuickReply,
        })
        .then((saved) => {
          const uiMsg = mapApiMessageToUi(saved);
          setChatMessages((prev) =>
            prev.some((m) => m.id === uiMsg.id) ? prev : [...prev, uiMsg],
          );
        })
        .catch(() => {});
      return;
    }

    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const nextMsg: ConsultationMessage = {
      id: `pm-${Date.now()}`,
      sender: "patient",
      senderLabel: accountName === "guest" ? "Guest" : accountName,
      timestamp: now,
      text: trimmed,
      cardTitle,
      deliveryStatus: "DELIVERED",
    };
    setChatMessages((prev) => [...prev, nextMsg]);

    // Simulated doctor acknowledgment (Guest mode only)
    window.setTimeout(() => {
      let reply = "Thank you for sharing that. Take your time — I am reading with you.";
      if (trimmed.toLowerCase().includes("did not understand")) {
        reply = "Of course — let me write that more simply and show picture steps.";
      } else if (trimmed.toLowerCase().includes("pictures")) {
        reply = "Yes, let us use visual cards together so every step is clear.";
      } else if (trimmed.toLowerCase().includes("stomach")) {
        reply = "I see stomach discomfort. I would like to explain a gentle abdominal check before we do anything.";
      }
      setChatMessages((prev) => [
        ...prev,
        {
          id: `pm-doc-${Date.now()}`,
          sender: "doctor",
          senderLabel: "Dr. Silva (Simulated)",
          timestamp: now,
          text: reply,
          deliveryStatus: "DELIVERED",
        },
      ]);
    }, 350);
  };

  const answerShowMeQ1 = (choice: "stomach" | "injection" | "blood" | "unsure") => {
    const isCorrect = choice === "stomach";
    if (isCorrect) {
      setQ1Completed(true);
      setShowMeStep("q2");
    } else {
      setShowMeStep("q1_clarify");
    }
    if (user?.role === "PATIENT" && activeAppointment) {
      void patientApi
        .submitShowMeResponse(activeAppointment.id, {
          sessionId: showMeSession?.id,
          questionKey: "q1",
          selectedChoice: choice,
          isCorrect,
          clarificationShown: choice === "unsure",
        })
        .then((res) => setShowMeSession(res.session))
        .catch(() => {});
    }
  };

  const answerShowMeQ2 = (choice: "stop" | "quiet" | "leave" | "unsure") => {
    const isCorrect = choice === "stop";
    if (isCorrect) {
      setQ2Completed(true);
      setShowMeStep("result");
    } else {
      setShowMeStep("q2_clarify");
    }
    if (user?.role === "PATIENT" && activeAppointment) {
      void patientApi
        .submitShowMeResponse(activeAppointment.id, {
          sessionId: showMeSession?.id,
          questionKey: "q2",
          selectedChoice: choice,
          isCorrect,
          clarificationShown: choice === "unsure",
        })
        .then((res) => setShowMeSession(res.session))
        .catch(() => {});
    }
  };

  const resetShowMe = () => {
    setQ1Completed(false);
    setQ2Completed(false);
    setShowMeStep("intro");
  };

  const deleteAllVisitData = () => {
    if (user?.role === "PATIENT" && activeAppointment) {
      void patientApi.redactConsultationMessages(activeAppointment.id).catch(() => {});
    }
    setChatMessages([]);
    setVisitDataDeleted(true);
  };

  const resetPatientDemo = () => {
    setHealthCard(INITIAL_HEALTH_CARD);
    setPermissions({
      basics: true,
      symptoms: true,
      medicines: false,
      history: true,
    });
    setShareDuration("1 hour");
    setSharingActive(false);
    setSharingEndedAt(null);
    setVisitCode("HV-042");
    setSecondsLeft(59 * 60 + 12);
    setSharingHistory(INITIAL_HISTORY);
    setPrivateMomentStatus("idle");
    setChatMessages(INITIAL_MESSAGES);
    setExamConsentChoiceState("pending");
    setShowMeStep("intro");
    setQ1Completed(false);
    setQ2Completed(false);
    setRemindersEnabledState(true);
    setSummarySavedToPhoneState(false);
    setVisitDataDeleted(false);
  };

  return (
    <PatientWorkflowContext.Provider
      value={{
        language,
        setLanguage,
        communicationSupports,
        toggleCommunicationSupport,
        largeText,
        setLargeText,
        highContrast,
        setHighContrast,
        reduceMotion,
        setReduceMotion,
        vibrateAlerts,
        setVibrateAlerts,
        disguiseEnabled,
        setDisguiseEnabled,
        authMode,
        accountName,
        accountEmail,
        signInAsAccount,
        continueAsGuest,
        signOutPatient,
        healthCard,
        healthCardSaveStatus,
        updateBasics,
        updateVisitReason,
        addSymptom,
        removeSymptom,
        addMedicine,
        removeMedicine,
        addAllergy,
        removeAllergy,
        updateHistoryNote,
        updatePrivateNotes,
        patientAppointments,
        activeAppointment,
        sharingState,
        sharingError,
        sharingLoading,
        passLoading,
        visitPassQr,
        permissions,
        togglePermission,
        shareDuration,
        setShareDuration,
        sharingActive,
        sharingEndedAt,
        visitCode,
        secondsLeft,
        refreshSharingState,
        previewSharingWithServer,
        activateVisitPass,
        refreshVisitCode,
        stopSharingNow,
        sharingHistory,
        realtimeState,
        consultationClosed,
        privateMomentDetail,
        privateMomentStatus,
        requestPrivateMoment,
        submitSafetyAnswer,
        simulateDoctorAloneConfirm,
        resetPrivateMoment,
        chatMessages,
        sendPatientMessage,
        examPromptEvent,
        examConsentChoice,
        setExamConsentChoice,
        showMeSession,
        showMeStep,
        setShowMeStep,
        q1Completed,
        q2Completed,
        answerShowMeQ1,
        answerShowMeQ2,
        resetShowMe,
        carePlanRecord,
        refreshCarePlan,
        closureSummary,
        refreshClosureSummary,
        remindersEnabled,
        setRemindersEnabled,
        summarySavedToPhone,
        setSummarySavedToPhone,
        visitDataDeleted,
        deleteAllVisitData,
        resetPatientDemo,
      }}
    >
      {children}
    </PatientWorkflowContext.Provider>
  );
}

export function usePatientWorkflow() {
  const ctx = useContext(PatientWorkflowContext);
  if (!ctx) {
    throw new Error("usePatientWorkflow must be used inside PatientWorkflowProvider");
  }
  return ctx;
}
