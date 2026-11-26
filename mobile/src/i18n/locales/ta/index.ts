import type { PatientTranslationResource } from "../../types";
import { taCommonAndGlossary } from "@hervoice/shared";
import { taPatient } from "./patient";

export const ta: PatientTranslationResource = {
  ...taCommonAndGlossary,
  patient: taPatient,
};
