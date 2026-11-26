import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { ConsultationMessage } from "../types";

export type PatientLanguage = "English" | "Sinhala" | "Tamil";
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
  updateBasics: (patch: Partial<Pick<PatientHealthCardState, "fullName" | "age" | "city" | "phone">>) => void;
  addSymptom: (symptom: Omit<SymptomItem, "id">) => void;
  removeSymptom: (id: string) => void;
  addMedicine: (med: Omit<MedicineItem, "id">) => void;
  removeMedicine: (id: string) => void;
  addAllergy: (allergy: string) => void;
  removeAllergy: (allergy: string) => void;
  updateHistoryNote: (note: string) => void;
  updatePrivateNotes: (note: string) => void;
  permissions: SharePermissions;
  togglePermission: (key: keyof SharePermissions) => void;
  shareDuration: ShareDuration;
  setShareDuration: (d: ShareDuration) => void;
  sharingActive: boolean;
  sharingEndedAt: string | null;
  visitCode: string;
  secondsLeft: number;
  activateVisitPass: () => void;
  refreshVisitCode: () => void;
  stopSharingNow: () => void;
  sharingHistory: SharingHistoryEntry[];
  privateMomentStatus: PrivateMomentPatientStatus;
  requestPrivateMoment: () => void;
  simulateDoctorAloneConfirm: () => void;
  resetPrivateMoment: () => void;
  chatMessages: ConsultationMessage[];
  sendPatientMessage: (text: string, cardTitle?: string) => void;
  examConsentChoice: "pending" | "yes" | "wait" | "stop";
  setExamConsentChoice: (c: "pending" | "yes" | "wait" | "stop") => void;
  showMeStep: ShowMePatientStep;
  setShowMeStep: (s: ShowMePatientStep) => void;
  q1Completed: boolean;
  q2Completed: boolean;
  answerShowMeQ1: (choice: "stomach" | "injection" | "blood" | "unsure") => void;
  answerShowMeQ2: (choice: "stop" | "quiet" | "leave" | "unsure") => void;
  resetShowMe: () => void;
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
  const [language, setLanguage] = useState<PatientLanguage>("English");
  const [communicationSupports, setCommunicationSupports] = useState<string[]>([
    "Written messages",
    "Visual prompts",
  ]);
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [vibrateAlerts, setVibrateAlerts] = useState(true);
  const [disguiseEnabled, setDisguiseEnabled] = useState(false);

  const [authMode, setAuthMode] = useState<AuthMode>("account");
  const [accountName, setAccountName] = useState("Anjali");
  const [accountEmail, setAccountEmail] = useState("anjali@example.com");

  const [healthCard, setHealthCard] = useState<PatientHealthCardState>(INITIAL_HEALTH_CARD);
  const [permissions, setPermissions] = useState<SharePermissions>({
    basics: true,
    symptoms: true,
    medicines: false,
    history: true,
  });
  const [shareDuration, setShareDuration] = useState<ShareDuration>("1 hour");
  const [sharingActive, setSharingActive] = useState(false);
  const [sharingEndedAt, setSharingEndedAt] = useState<string | null>(null);
  const [visitCode, setVisitCode] = useState("HV-042");
  const [secondsLeft, setSecondsLeft] = useState(59 * 60 + 12);
  const [sharingHistory, setSharingHistory] = useState<SharingHistoryEntry[]>(INITIAL_HISTORY);

  const [privateMomentStatus, setPrivateMomentStatus] =
    useState<PrivateMomentPatientStatus>("idle");
  const [chatMessages, setChatMessages] = useState<ConsultationMessage[]>(INITIAL_MESSAGES);
  const [examConsentChoice, setExamConsentChoice] = useState<
    "pending" | "yes" | "wait" | "stop"
  >("pending");

  const [showMeStep, setShowMeStep] = useState<ShowMePatientStep>("intro");
  const [q1Completed, setQ1Completed] = useState(false);
  const [q2Completed, setQ2Completed] = useState(false);

  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [summarySavedToPhone, setSummarySavedToPhone] = useState(false);
  const [visitDataDeleted, setVisitDataDeleted] = useState(false);

  useEffect(() => {
    if (!sharingActive || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sharingActive, secondsLeft]);

  const toggleCommunicationSupport = (support: string) => {
    setCommunicationSupports((prev) =>
      prev.includes(support) ? prev.filter((item) => item !== support) : [...prev, support],
    );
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
  };

  const signOutPatient = () => {
    setAuthMode("none");
  };

  const updateBasics: PatientWorkflowContextValue["updateBasics"] = (patch) => {
    setHealthCard((prev) => ({ ...prev, ...patch }));
  };

  const addSymptom = (symptom: Omit<SymptomItem, "id">) => {
    setHealthCard((prev) => ({
      ...prev,
      symptoms: [
        ...prev.symptoms,
        { ...symptom, id: `sym-${Date.now()}` },
      ],
    }));
  };

  const removeSymptom = (id: string) => {
    setHealthCard((prev) => ({
      ...prev,
      symptoms: prev.symptoms.filter((s) => s.id !== id),
    }));
  };

  const addMedicine = (med: Omit<MedicineItem, "id">) => {
    setHealthCard((prev) => ({
      ...prev,
      medicines: [...prev.medicines, { ...med, id: `med-${Date.now()}` }],
    }));
  };

  const removeMedicine = (id: string) => {
    setHealthCard((prev) => ({
      ...prev,
      medicines: prev.medicines.filter((m) => m.id !== id),
    }));
  };

  const addAllergy = (allergy: string) => {
    const trimmed = allergy.trim();
    if (!trimmed) return;
    setHealthCard((prev) =>
      prev.allergies.includes(trimmed)
        ? prev
        : { ...prev, allergies: [...prev.allergies, trimmed] },
    );
  };

  const removeAllergy = (allergy: string) => {
    setHealthCard((prev) => ({
      ...prev,
      allergies: prev.allergies.filter((a) => a !== allergy),
    }));
  };

  const updateHistoryNote = (note: string) => {
    setHealthCard((prev) => ({ ...prev, historyNote: note }));
  };

  const updatePrivateNotes = (note: string) => {
    setHealthCard((prev) => ({ ...prev, privateNotes: note }));
  };

  const togglePermission = (key: keyof SharePermissions) => {
    setPermissions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activateVisitPass = () => {
    const durationSecs =
      shareDuration === "30 min"
        ? 30 * 60
        : shareDuration === "2 hours"
          ? 120 * 60
          : shareDuration === "Until visit ends"
            ? 480 * 60
            : 59 * 60 + 12;
    setSharingActive(true);
    setSharingEndedAt(null);
    setSecondsLeft(durationSecs);
    setSharingHistory((prev) => [
      {
        id: `sh-${Date.now()}`,
        action: "Visit pass activated (demo)",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        detail: `Code ${visitCode} · ${shareDuration}`,
      },
      ...prev,
    ]);
  };

  const refreshVisitCode = () => {
    const suffix = Math.floor(100 + Math.random() * 899);
    const nextCode = `HV-${suffix}`;
    setVisitCode(nextCode);
    setSecondsLeft(59 * 60 + 12);
    setSharingHistory((prev) => [
      {
        id: `sh-${Date.now()}`,
        action: "Visit code refreshed (demo)",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        detail: `New code ${nextCode}`,
      },
      ...prev,
    ]);
  };

  const stopSharingNow = () => {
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

  const requestPrivateMoment = () => {
    setPrivateMomentStatus("sent");
  };

  const simulateDoctorAloneConfirm = () => {
    setPrivateMomentStatus("alone");
  };

  const resetPrivateMoment = () => {
    setPrivateMomentStatus("idle");
  };

  const sendPatientMessage = (text: string, cardTitle?: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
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
    };
    setChatMessages((prev) => [...prev, nextMsg]);

    // Simulated doctor acknowledgment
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
        },
      ]);
    }, 350);
  };

  const answerShowMeQ1 = (choice: "stomach" | "injection" | "blood" | "unsure") => {
    if (choice === "stomach") {
      setQ1Completed(true);
      setShowMeStep("q2");
    } else {
      setShowMeStep("q1_clarify");
    }
  };

  const answerShowMeQ2 = (choice: "stop" | "quiet" | "leave" | "unsure") => {
    if (choice === "stop") {
      setQ2Completed(true);
      setShowMeStep("result");
    } else {
      setShowMeStep("q2_clarify");
    }
  };

  const resetShowMe = () => {
    setQ1Completed(false);
    setQ2Completed(false);
    setShowMeStep("intro");
  };

  const deleteAllVisitData = () => {
    setSharingActive(false);
    setSharingEndedAt(
      new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    );
    setHealthCard({
      fullName: "",
      age: "",
      city: "",
      phone: "",
      symptoms: [],
      medicines: [],
      allergies: [],
      historyNote: "",
      privateNotes: "",
    });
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
    setExamConsentChoice("pending");
    setShowMeStep("intro");
    setQ1Completed(false);
    setQ2Completed(false);
    setRemindersEnabled(true);
    setSummarySavedToPhone(false);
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
        updateBasics,
        addSymptom,
        removeSymptom,
        addMedicine,
        removeMedicine,
        addAllergy,
        removeAllergy,
        updateHistoryNote,
        updatePrivateNotes,
        permissions,
        togglePermission,
        shareDuration,
        setShareDuration,
        sharingActive,
        sharingEndedAt,
        visitCode,
        secondsLeft,
        activateVisitPass,
        refreshVisitCode,
        stopSharingNow,
        sharingHistory,
        privateMomentStatus,
        requestPrivateMoment,
        simulateDoctorAloneConfirm,
        resetPrivateMoment,
        chatMessages,
        sendPatientMessage,
        examConsentChoice,
        setExamConsentChoice,
        showMeStep,
        setShowMeStep,
        q1Completed,
        q2Completed,
        answerShowMeQ1,
        answerShowMeQ2,
        resetShowMe,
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
