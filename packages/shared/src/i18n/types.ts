/**
 * CLINICAL & LEGAL SAFETY NOTE:
 * All entries inside `clinicalReviewGlossary` govern medical communication,
 * consent boundaries, Show-Me comprehension vs. medical consent disclaimers,
 * Private Moment / Safety Check wording, red-flag symptom warnings, and data
 * privacy guarantees. These Sinhala (si) and Tamil (ta) translations MUST be
 * formally reviewed by qualified Sri Lankan clinicians and certified medical
 * translators before any live clinical use.
 */
export interface ClinicalReviewGlossaryResource {
  reviewNoticeBanner: string;
  localizationSafetyNotice: string;
  showMeNotConsentTitle: string;
  showMeNotConsentBadge: string;
  showMeNotConsentDetail: string;
  showMeNotConsentPlain: string;
  privateNotesNeverShared: string;
  privateSymptomsNeverShared: string;
  patientControlledSharingSummary: string;
  privateMomentIdentityHidden: string;
  privateMomentNeverAskWhy: string;
  safetyNeverInSharedSummary: string;
  safetySafeProtocol: string;
  safetyUnsureProtocol: string;
  safetyHelpProtocol: string;
  examConsentCanChangeMind: string;
  examConsentAskBeforeTouch: string;
  examConsentStopMeansStop: string;
  examConsentYesOption: string;
  examConsentWaitOption: string;
  examConsentStopOption: string;
  careWarningRedFlagsTitle: string;
  careWarningRedFlagsBody: string;
  emergencyNotConnectedNotice: string;
}

export interface SharedTranslationResource {
  common: {
    appName: string;
    back: string;
    home: string;
    close: string;
    cancel: string;
    open: string;
    done: string;
    toDo: string;
    remove: string;
    add: string;
    send: string;
    save: string;
    loading: string;
    demoLabel: string;
    simulatedPrototypeLocal: string;
    doctorWebView: string;
    patientView: string;
    quickExit: string;
    helpAndPhrasesAria: string;
    languageNames: {
      en: string;
      si: string;
      ta: string;
    };
    languageNativeLabels: {
      en: string;
      si: string;
      ta: string;
    };
    communicationSupports: {
      written: { title: string; caption: string };
      visual: { title: string; caption: string };
      interpreter: { title: string; caption: string };
    };
    sections: {
      basics: string;
      symptoms: string;
      medicines: string;
      history: string;
      privateNotes: string;
    };
    shareDurations: {
      min30: string;
      hour1: string;
      hour2: string;
      untilEnd: string;
    };
    statuses: {
      completed: string;
      checkedIn: string;
      scheduled: string;
      inConsultation: string;
      waiting: string;
    };
    checkingSessionDoctor: string;
    checkingSessionPatient: string;
    checkingSessionAdmin: string;
    sessionExpired: string;
  };
  clinicalReviewGlossary: ClinicalReviewGlossaryResource;
}
