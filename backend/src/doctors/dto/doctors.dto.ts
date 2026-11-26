import { LanguageCode } from "@prisma/client";
import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";
import { normalizeLanguageInput } from "../../common/language.util";

export class UpdateDoctorPreferenceDto {
  @IsOptional()
  @Transform(({ value }) => normalizeLanguageInput(value))
  @IsEnum(LanguageCode)
  preferredLanguage?: LanguageCode;

  @IsOptional()
  @IsBoolean()
  notificationsEnabled?: boolean;
}

export class RedeemVisitPassDto {
  @IsString()
  @MinLength(6)
  @MaxLength(256)
  token!: string;
}
