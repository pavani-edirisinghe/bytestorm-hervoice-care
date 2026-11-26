import type {
  ApiLanguageCode,
  PatientLanguage,
  UiLanguageCode,
} from "../types";

export const UI_LANG_STORAGE_KEY = "hervoice_lang";
export const SUPPORTED_UI_LANGUAGES: readonly UiLanguageCode[] = [
  "en",
  "si",
  "ta",
] as const;

export function isUiLanguageCode(val: unknown): val is UiLanguageCode {
  return val === "en" || val === "si" || val === "ta";
}

export function apiLangToUi(lang?: string | null): UiLanguageCode {
  switch (lang?.toUpperCase()) {
    case "SINHALA":
    case "SI":
      return "si";
    case "TAMIL":
    case "TA":
      return "ta";
    default:
      return "en";
  }
}

export function uiLangToApi(lang: UiLanguageCode): ApiLanguageCode {
  switch (lang) {
    case "si":
      return "SINHALA";
    case "ta":
      return "TAMIL";
    default:
      return "ENGLISH";
  }
}

export function uiLangToPatientLang(lang: UiLanguageCode): PatientLanguage {
  switch (lang) {
    case "si":
      return "Sinhala";
    case "ta":
      return "Tamil";
    default:
      return "English";
  }
}

export function patientLangToUi(lang: PatientLanguage): UiLanguageCode {
  switch (lang) {
    case "Sinhala":
      return "si";
    case "Tamil":
      return "ta";
    default:
      return "en";
  }
}

/**
 * Stores ONLY the non-sensitive UI language preference ("en" | "si" | "ta")
 * for pre-login and Guest mode convenience. No health data or tokens are stored.
 */
export function getStoredLanguage(): UiLanguageCode {
  if (typeof window === "undefined") return "en";
  try {
    const raw = window.localStorage.getItem(UI_LANG_STORAGE_KEY);
    return isUiLanguageCode(raw) ? raw : "en";
  } catch {
    return "en";
  }
}

export function setStoredLanguage(lang: UiLanguageCode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(UI_LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore storage quota/privacy mode restrictions safely
  }
}

export function applyDocumentLanguage(lang: UiLanguageCode): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = lang;
  const titles: Record<UiLanguageCode, string> = {
    en: "HerVoice Care",
    si: "HerVoice Care · ඔබේ හඬ, ඔබේ රැකවරණය",
    ta: "HerVoice Care · உங்கள் குரல், உங்கள் பராமரிப்பு",
  };
  document.title = titles[lang];
}
