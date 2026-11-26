import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  initialCarePlan,
  initialConsultationMessages,
  mockApi,
} from "../services/mockApi";
import type {
  Appointment,
  CarePlanState,
  ConsultationMessage,
  ExamConsentState,
  PrivateMomentAlert,
  PrivateMomentStage,
  SafetyAnswer,
  ShowMeStatus,
  ShowMeTopic,
} from "../types";

interface DoctorWorkflowContextValue {
  appointments: Appointment[];
  loadingAppointments: boolean;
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
  sendMessage: (text: string, sender?: "doctor" | "patient", isQuickReply?: boolean, cardTitle?: string) => void;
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
  carePlan: CarePlanState;
  updateCarePlan: (patch: Partial<CarePlanState>) => void;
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
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [alert, setAlert] = useState<PrivateMomentAlert>(defaultAlert);
  const [acknowledgingAlert, setAcknowledgingAlert] = useState(false);

  const [accessEnded, setAccessEnded] = useState(false);
  const [infoRequestSent, setInfoRequestSent] = useState(false);

  const [messages, setMessages] = useState<ConsultationMessage[]>(initialConsultationMessages);
  const [privateClinicalNotes, setPrivateClinicalNotes] = useState("");

  const [examConsentStatus, setExamConsentStatus] = useState<ExamConsentState>("not_sent");
  const [examConsentAskedAt, setExamConsentAskedAt] = useState<string | null>("10:41 AM");
  const [examConsentRespondedAt, setExamConsentRespondedAt] = useState<string | null>(null);

  const [showMeTopic, setShowMeTopic] = useState<ShowMeTopic>("Next visit");
  const [showMeStatus, setShowMeStatus] = useState<ShowMeStatus>("ready");
  const [showMeConfirmed, setShowMeConfirmed] = useState(false);

  const [carePlan, setCarePlan] = useState<CarePlanState>(initialCarePlan);

  const [isLocked, setIsLocked] = useState(false);
  const [networkError, setNetworkError] = useState(false);
  const [simulateNoAppointments, setSimulateNoAppointments] = useState(false);
  const [languageSetting, setLanguageSetting] = useState<"English" | "Sinhala" | "Tamil">("English");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([mockApi.getAppointments(), mockApi.getPrivateMomentAlert()])
      .then(([items, alertItem]) => {
        if (!active) return;
        setAppointments(items);
        setAlert(alertItem);
      })
      .finally(() => {
        if (active) setLoadingAppointments(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const acknowledgeAlert = async () => {
    setAcknowledgingAlert(true);
    try {
      const updated = await mockApi.acknowledgePrivateMoment(true);
      setAlert((prev) => ({ ...prev, ...updated, stage: prev.stage === "alone" ? "alone" : "arranging" }));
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
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return;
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
  };

  const handleSetExamConsentStatus = (status: ExamConsentState) => {
    setExamConsentStatus(status);
    if (status === "yes" || status === "wait" || status === "stop") {
      setExamConsentRespondedAt(currentTimeLabel());
    }
  };

  const updateCarePlan = (patch: Partial<CarePlanState>) => {
    setCarePlan((prev) => ({ ...prev, ...patch }));
  };

  const completeConsultationSession = async () => {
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
        carePlan,
        updateCarePlan,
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
