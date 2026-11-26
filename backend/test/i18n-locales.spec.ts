import { describe, expect, it } from "vitest";
import {
  enCommonAndGlossary,
  siCommonAndGlossary,
  taCommonAndGlossary,
} from "../../packages/shared/src/i18n";
import { en as mobileEn } from "../../mobile/src/i18n/locales/en";
import { si as mobileSi } from "../../mobile/src/i18n/locales/si";
import { ta as mobileTa } from "../../mobile/src/i18n/locales/ta";
import { en as webEn } from "../../frontend/src/i18n/locales/en";
import { si as webSi } from "../../frontend/src/i18n/locales/si";
import { ta as webTa } from "../../frontend/src/i18n/locales/ta";

function collectLeafKeys(obj: unknown, prefix = ""): string[] {
  if (typeof obj === "string") {
    return [prefix];
  }
  if (Array.isArray(obj)) {
    return obj.flatMap((item, idx) => collectLeafKeys(item, `${prefix}[${idx}]`));
  }
  if (obj && typeof obj === "object") {
    return Object.entries(obj).flatMap(([k, v]) =>
      collectLeafKeys(v, prefix ? `${prefix}.${k}` : k),
    );
  }
  return [];
}

function getValueAtPath(obj: unknown, path: string): unknown {
  const parts = path.replace(/\[(\d+)\]/g, ".$1").split(".");
  let cur: unknown = obj;
  for (const part of parts) {
    if (cur && typeof cur === "object" && part in cur) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return cur;
}

function assertLocaleParity(
  label: string,
  enObj: unknown,
  siObj: unknown,
  taObj: unknown,
) {
  const enKeys = collectLeafKeys(enObj).sort();
  const siKeys = collectLeafKeys(siObj).sort();
  const taKeys = collectLeafKeys(taObj).sort();

  expect(enKeys.length, `${label}: EN keys non-empty`).toBeGreaterThan(0);
  expect(siKeys, `${label}: SI matches EN keys`).toEqual(enKeys);
  expect(taKeys, `${label}: TA matches EN keys`).toEqual(enKeys);

  for (const key of enKeys) {
    for (const [locale, tree] of [
      ["en", enObj],
      ["si", siObj],
      ["ta", taObj],
    ] as const) {
      const val = getValueAtPath(tree, key);
      expect(typeof val, `${label} ${locale}.${key} is string`).toBe("string");
      expect(
        (val as string).trim().length,
        `${label} ${locale}.${key} is non-empty`,
      ).toBeGreaterThan(0);
    }
  }
}

describe("Multilingual locale parity across monorepo apps (en, si, ta)", () => {
  it("matches shared common and clinicalReviewGlossary keys across en/si/ta", () => {
    assertLocaleParity(
      "@hervoice/shared",
      enCommonAndGlossary,
      siCommonAndGlossary,
      taCommonAndGlossary,
    );
  });

  it("matches Patient Mobile (mobile/) keys and non-empty strings across en/si/ta", () => {
    assertLocaleParity("mobile", mobileEn, mobileSi, mobileTa);
  });

  it("matches Doctor & Clinic Admin Web (frontend/) keys and non-empty strings across en/si/ta", () => {
    assertLocaleParity("frontend", webEn, webSi, webTa);
  });

  it("keeps Patient Mobile isolated from Doctor/Admin keys and Web isolated from Patient keys", () => {
    expect((mobileEn as Record<string, unknown>).doctor).toBeUndefined();
    expect((mobileEn as Record<string, unknown>).admin).toBeUndefined();
    expect((webEn as Record<string, unknown>).patient).toBeUndefined();
  });

  it("preserves distinct localized clinical disclaimer wording across en/si/ta", () => {
    expect(enCommonAndGlossary.clinicalReviewGlossary.showMeNotConsentTitle).not.toBe(
      siCommonAndGlossary.clinicalReviewGlossary.showMeNotConsentTitle,
    );
    expect(enCommonAndGlossary.clinicalReviewGlossary.showMeNotConsentTitle).not.toBe(
      taCommonAndGlossary.clinicalReviewGlossary.showMeNotConsentTitle,
    );
  });
});
