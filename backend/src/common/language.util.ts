import { LanguageCode } from "@prisma/client";

export type UiLanguageCode = "en" | "si" | "ta";

const NORMALIZE_MAP: Record<string, LanguageCode> = {
  en: LanguageCode.ENGLISH,
  english: LanguageCode.ENGLISH,
  si: LanguageCode.SINHALA,
  sinhala: LanguageCode.SINHALA,
  ta: LanguageCode.TAMIL,
  tamil: LanguageCode.TAMIL,
};

export function normalizeLanguageInput(value: unknown): unknown {
  if (typeof value !== "string") {
    return value;
  }
  const key = value.trim().toLowerCase();
  return NORMALIZE_MAP[key] ?? value;
}

export function toUiLanguageCode(
  lang: LanguageCode | null | undefined,
): UiLanguageCode {
  switch (lang) {
    case LanguageCode.SINHALA:
      return "si";
    case LanguageCode.TAMIL:
      return "ta";
    default:
      return "en";
  }
}
