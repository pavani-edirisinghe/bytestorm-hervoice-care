import { LanguageCode } from "@prisma/client";
import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsOptional,
} from "class-validator";
import { normalizeLanguageInput } from "../../common/language.util";

export class UpdateDoctorMembershipStatusDto {
  @IsBoolean()
  isActive!: boolean;

  @IsOptional()
  @IsIn(["CLINICIAN", "LEAD_PHYSICIAN"])
  roleInClinic?: "CLINICIAN" | "LEAD_PHYSICIAN";
}

export class UpdateAdminPreferenceDto {
  @Transform(({ value }) => normalizeLanguageInput(value))
  @IsEnum(LanguageCode)
  preferredLanguage!: LanguageCode;
}
