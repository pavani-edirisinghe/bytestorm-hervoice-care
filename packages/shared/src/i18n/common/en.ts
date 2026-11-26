import type { SharedTranslationResource } from "../types";

export const enCommonAndGlossary: Pick<
  SharedTranslationResource,
  "common" | "clinicalReviewGlossary"
> = {
  common: {
    appName: "HerVoice Care",
    back: "Back",
    home: "Home",
    close: "Close",
    cancel: "Cancel",
    open: "Open",
    done: "Done",
    toDo: "To do",
    remove: "Remove",
    add: "Add",
    send: "Send",
    save: "Save",
    loading: "Loading…",
    demoLabel: "DEMO INTERFACE · SIMULATED DATA",
    simulatedPrototypeLocal: "Simulated prototype · Local only",
    doctorWebView: "Doctor Web view",
    patientView: "Patient view",
    quickExit: "Quick Exit",
    helpAndPhrasesAria: "Help and clinic phrases",
    languageNames: {
      en: "English",
      si: "Sinhala",
      ta: "Tamil",
    },
    languageNativeLabels: {
      en: "English",
      si: "සිංහල",
      ta: "தமிழ்",
    },
    communicationSupports: {
      written: {
        title: "Written messages",
        caption: "Read and reply at your own pace.",
      },
      visual: {
        title: "Visual prompts",
        caption: "Use pictures and written steps.",
      },
      interpreter: {
        title: "Sign interpreter",
        caption: "Ask the clinic for an interpreter.",
      },
    },
    sections: {
      basics: "Basics",
      symptoms: "Symptoms",
      medicines: "Medicines and allergies",
      history: "Medical history",
      privateNotes: "Private notes",
    },
    shareDurations: {
      min30: "30 min",
      hour1: "1 hour",
      hour2: "2 hours",
      untilEnd: "Until visit ends",
    },
    statuses: {
      completed: "Completed",
      checkedIn: "Checked in",
      scheduled: "Scheduled",
      inConsultation: "In consultation",
      waiting: "Waiting",
    },
    checkingSessionDoctor: "Verifying clinic session…",
    checkingSessionPatient: "Checking session…",
    checkingSessionAdmin: "Verifying clinic administrator session…",
    sessionExpired: "Your session has expired. Please sign in again.",
  },
  clinicalReviewGlossary: {
    reviewNoticeBanner:
      "Clinical review required: Sinhala and Tamil medical/consent phrases are draft localizations awaiting clinician sign-off.",
    localizationSafetyNotice:
      "UI language support does not replace qualified sign-language interpretation or medically certified translation.",
    showMeNotConsentTitle: "This is not medical consent.",
    showMeNotConsentBadge: "Understood (Show-Me Check only · Not medical consent)",
    showMeNotConsentDetail:
      "Show-Me Check confirms plain-language understanding only. It does not replace informed medical consent or a qualified sign-language interpreter.",
    showMeNotConsentPlain:
      "Show-Me check verifies plain-language comprehension only.",
    privateNotesNeverShared:
      "Locked by default · Private notes are excluded from Visit Pass sharing and never sent to your doctor.",
    privateSymptomsNeverShared:
      "Private symptoms are never included, even when Symptoms is on.",
    patientControlledSharingSummary:
      "Patient-controlled sharing: open only what the patient approved.",
    privateMomentIdentityHidden:
      "This message does not show your name or the reason. (Simulated request)",
    privateMomentNeverAskWhy: "Quietly ask others to step out. Never ask why.",
    safetyNeverInSharedSummary: "This never appears in the shared summary.",
    safetySafeProtocol:
      "Protocol: Reassure the patient quietly, keep written/visual options ready, and allow time before proceeding.",
    safetyUnsureProtocol:
      "Protocol: Keep the space private. Offer written clarification or an interpreter without pressing for details.",
    safetyHelpProtocol:
      "Protocol: Patient requested support. Remain privately with patient, use plain written cards, and follow clinic safeguarding steps.",
    examConsentCanChangeMind: "She can change her mind at any time.",
    examConsentAskBeforeTouch:
      "Explain each gentle step clearly before touching. Stop immediately if the patient asks.",
    examConsentStopMeansStop:
      "Examination paused — STOP received. Pause physical examination and check verbally/in writing when comfortable.",
    examConsentYesOption: "Yes",
    examConsentWaitOption: "Wait",
    examConsentStopOption: "Stop",
    careWarningRedFlagsTitle: "COME BACK OR CALL IF",
    careWarningRedFlagsBody:
      "The pain gets worse · You have a fever · You cannot eat or drink",
    emergencyNotConnectedNotice:
      "Demo preview only · No emergency service or live clinic dispatch connected.",
  },
};
