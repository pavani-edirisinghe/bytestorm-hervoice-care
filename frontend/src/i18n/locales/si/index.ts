import type { TranslationResource } from "../../types";
import { siCommonAndGlossary } from "@hervoice/shared";
import { siAdmin } from "./admin";
import { siDoctor } from "./doctor";

export const si: TranslationResource = {
  ...siCommonAndGlossary,
  doctor: siDoctor,
  admin: siAdmin,
};
