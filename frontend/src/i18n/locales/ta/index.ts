import type { TranslationResource } from "../../types";
import { taCommonAndGlossary } from "@hervoice/shared";
import { taAdmin } from "./admin";
import { taDoctor } from "./doctor";

export const ta: TranslationResource = {
  ...taCommonAndGlossary,
  doctor: taDoctor,
  admin: taAdmin,
};
