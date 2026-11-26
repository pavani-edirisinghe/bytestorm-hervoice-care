import type { PatientTranslationResource } from "../../types";
import { siCommonAndGlossary } from "@hervoice/shared";
import { siPatient } from "./patient";

export const si: PatientTranslationResource = {
  ...siCommonAndGlossary,
  patient: siPatient,
};
