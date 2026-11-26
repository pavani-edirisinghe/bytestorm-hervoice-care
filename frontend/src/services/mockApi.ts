import type {
  Appointment,
  CarePlanState,
  ConsultationMessage,
  ConsultationNote,
  PrivateMomentAlert,
  VisitCodeLookupResult,
} from "@hervoice/shared";

// Clearly identified local mock data for frontend preview only.
// No real patient data, backend API, or QR security is implemented.
const initialAppointments: Appointment[] = [
  {
    id: "HV-041",
    patient: "Nimali Fernando",
    initials: "NF",
    age: 34,
    time: "9:30",
    reason: "Follow-up",
    subtitle: "Follow-up",
    communication: "English · Written messages",
    status: "Completed",
  },
  {
    id: "HV-042",
    patient: "Anjali Perera",
    initials: "AP",
    age: 29,
    time: "10:30",
    reason: "Visit code HV-042",
    subtitle: "Visit code HV-042",
    visitCode: "HV-042",
    communication: "Written messages · Visual prompts · Sign interpreter requested",
    status: "Checked in",
  },
  {
    id: "HV-043",
    patient: "Kumari Jayasinghe",
    initials: "KJ",
    age: 41,
    time: "11:15",
    reason: "New visit",
    subtitle: "New visit",
    communication: "Sinhala · Sign interpreter",
    status: "Scheduled",
  },
  {
    id: "HV-044",
    patient: "Sanduni Rathnayake",
    initials: "SR",
    age: 26,
    time: "12:00",
    reason: "New visit",
    subtitle: "New visit",
    communication: "Tamil · Written messages",
    status: "Scheduled",
  },
];

let mockAppointments: Appointment[] = initialAppointments.map((item) => ({ ...item }));

let mockPrivateMomentAlert: PrivateMomentAlert = {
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

export const initialConsultationMessages: ConsultationMessage[] = [
  {
    id: "msg-1",
    sender: "doctor",
    senderLabel: "Dr. Silva",
    timestamp: "10:32",
    text: "Hello Anjali. Tell me what has been troubling you.",
  },
  {
    id: "msg-2",
    sender: "patient",
    senderLabel: "Anjali",
    timestamp: "10:33",
    text: "My stomach hurts.",
  },
  {
    id: "msg-3",
    sender: "doctor",
    senderLabel: "Dr. Silva",
    timestamp: "10:34",
    text: "Thank you. How long has it hurt, and what is it like?",
  },
  {
    id: "msg-4",
    sender: "patient",
    senderLabel: "Anjali",
    timestamp: "quick reply",
    text: "Please slow down",
    isQuickReply: true,
  },
  {
    id: "msg-5",
    sender: "patient",
    senderLabel: "Anjali",
    timestamp: "quick reply",
    text: "Write it down",
    isQuickReply: true,
  },
];

export const initialCarePlan: CarePlanState = {
  findings: "Mild abdominal discomfort on gentle exam; nothing acute noted.",
  actionsSummary: "Rest today · Drink clean water often · Eat light meals",
  warningSigns: "Return promptly for severe worsening pain, high fever, or fainting.",
  nextVisitLabel: "23 November · 10:30 AM",
  clinicName: "Kandy Teaching Clinic",
  medicines: [
    {
      id: "med-morning",
      timeOfDay: "Morning",
      instruction: "Antacid tablet · 1 after meals · 3 days",
    },
    {
      id: "med-night",
      timeOfDay: "Night",
      instruction: "Antacid tablet · 1 after meals · 3 days",
    },
  ],
  vibrateAndFlash: true,
  dayBeforeReminder: true,
  sentToPatient: false,
};

const pause = () => new Promise((resolve) => window.setTimeout(resolve, 100));

/**
 * Clean service layer boundary for future backend integration.
 * All methods currently return local mock data only.
 */
export const mockApi = {
  async getAppointments(): Promise<Appointment[]> {
    await pause();
    return mockAppointments.map((appointment) => ({ ...appointment }));
  },

  async getAppointment(id: string): Promise<Appointment | undefined> {
    await pause();
    const normalizedId = id === "HV-2041" ? "HV-042" : id;
    const appointment = mockAppointments.find(
      (item) => item.id === normalizedId || item.visitCode === normalizedId,
    );
    return appointment ? { ...appointment } : undefined;
  },

  async completeAppointment(id: string): Promise<Appointment[]> {
    await pause();
    mockAppointments = mockAppointments.map((item) =>
      item.id === id ? { ...item, status: "Completed" } : item,
    );
    return mockAppointments.map((item) => ({ ...item }));
  },

  async resetDemoData(): Promise<void> {
    await pause();
    mockAppointments = initialAppointments.map((item) => ({ ...item }));
    mockPrivateMomentAlert = {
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
  },

  async getPrivateMomentAlert(): Promise<PrivateMomentAlert> {
    await pause();
    return { ...mockPrivateMomentAlert };
  },

  async acknowledgePrivateMoment(acknowledged = true): Promise<PrivateMomentAlert> {
    await pause();
    mockPrivateMomentAlert = {
      ...mockPrivateMomentAlert,
      acknowledged,
      stage: acknowledged ? "arranging" : "requested",
    };
    return { ...mockPrivateMomentAlert };
  },

  async lookupVisitCode(rawCode: string): Promise<VisitCodeLookupResult> {
    await pause();
    const code = rawCode.trim().toUpperCase();
    if (code === "HV-042") {
      return {
        status: "valid",
        code,
        patientName: "Anjali Perera",
        appointmentId: "HV-042",
        sharedSectionsCount: 3,
        durationMinutes: 30,
        message: "Access granted for 30 minutes (simulated demo data).",
      };
    }
    if (code === "HV-000" || code === "EXPIRED") {
      return {
        status: "expired",
        code,
        message: "This code has expired. Ask the patient to refresh their visit pass.",
      };
    }
    return {
      status: "invalid",
      code,
      message: "Code not found. Check the code with the patient or try HV-042.",
    };
  },

  async saveConsultationNote(note: ConsultationNote): Promise<ConsultationNote> {
    await pause();
    return { ...note, savedAt: new Date().toISOString() };
  },
};
