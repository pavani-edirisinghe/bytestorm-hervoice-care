import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import {
  applyDocumentLanguage,
  getStoredLanguage,
  isUiLanguageCode,
  setStoredLanguage,
  type UiLanguageCode,
} from "@hervoice/shared";
import { en } from "./locales/en";
import { si } from "./locales/si";
import { ta } from "./locales/ta";

const resources = {
  en: { translation: en },
  si: { translation: si },
  ta: { translation: ta },
} as const;

const initialLng = getStoredLanguage();
applyDocumentLanguage(initialLng);

void i18n.use(initReactI18next).init({
  resources,
  lng: initialLng,
  fallbackLng: "en",
  supportedLngs: ["en", "si", "ta"],
  interpolation: {
    escapeValue: false,
  },
  returnNull: false,
});

export function changeAppLanguage(lang: UiLanguageCode, persistStorage = true): void {
  if (!isUiLanguageCode(lang)) return;
  if (persistStorage) {
    setStoredLanguage(lang);
  }
  applyDocumentLanguage(lang);
  if (i18n.language !== lang) {
    void i18n.changeLanguage(lang);
  }
}

export default i18n;
