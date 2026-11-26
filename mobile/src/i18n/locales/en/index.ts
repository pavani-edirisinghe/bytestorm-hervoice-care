import type { PatientTranslationResource } from "../../types";
import { enCommonAndGlossary } from "@hervoice/shared";
import { enPatient } from "./patient";

export const en: PatientTranslationResource = {
  ...enCommonAndGlossary,
  patient: enPatient,
};
