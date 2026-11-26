import type { TranslationResource } from "../../types";
import { enCommonAndGlossary } from "@hervoice/shared";
import { enAdmin } from "./admin";
import { enDoctor } from "./doctor";

export const en: TranslationResource = {
  ...enCommonAndGlossary,
  doctor: enDoctor,
  admin: enAdmin,
};
