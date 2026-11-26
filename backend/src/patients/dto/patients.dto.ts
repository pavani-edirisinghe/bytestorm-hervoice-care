import { LanguageCode } from "@prisma/client";
import { Transform, Type } from "class-transformer";
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from "class-validator";
import { normalizeLanguageInput } from "../../common/language.util";

export class UpdatePatientProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullName?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  displayName?: string;

  @IsOptional()
  @IsInt()
  @Min(13)
  @Max(120)
  age?: number;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(24)
  phone?: string;
}

export class UpdateCommunicationPreferenceDto {
  @IsOptional()
  @Transform(({ value }) => normalizeLanguageInput(value))
  @IsEnum(LanguageCode)
  preferredLanguage?: LanguageCode;

  @IsOptional()
  @IsBoolean()
  supportsWritten?: boolean;

  @IsOptional()
  @IsBoolean()
  supportsVisualPrompts?: boolean;

  @IsOptional()
  @IsBoolean()
  supportsSignInterpreter?: boolean;

  @IsOptional()
  @IsBoolean()
  largeText?: boolean;

  @IsOptional()
  @IsBoolean()
  highContrast?: boolean;

  @IsOptional()
  @IsBoolean()
  reduceMotion?: boolean;

  @IsOptional()
  @IsBoolean()
  vibrateAlerts?: boolean;

  @IsOptional()
  @IsBoolean()
  disguiseEnabled?: boolean;
}

export class SymptomItemDto {
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  id!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  area!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(60)
  strength!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(60)
  duration!: string;

  @IsBoolean()
  isPrivate!: boolean;
}

export class MedicineItemDto {
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  id!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @IsString()
  @MaxLength(120)
  schedule!: string;
}

export class UpdateHealthCardDto {
  @IsOptional()
  @IsString()
  @MaxLength(240)
  basicsSummary?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  visitReason?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(25)
  @ValidateNested({ each: true })
  @Type(() => SymptomItemDto)
  symptoms?: SymptomItemDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(25)
  @ValidateNested({ each: true })
  @Type(() => MedicineItemDto)
  medicines?: MedicineItemDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(25)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  allergies?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  medicalHistoryNote?: string;
}

export class UpdatePrivateNotesDto {
  @IsString()
  @MaxLength(4000)
  content!: string;
}

export class UpdateSharingPermissionDto {
  @IsBoolean()
  shareBasics!: boolean;

  @IsBoolean()
  shareSymptoms!: boolean;

  @IsBoolean()
  shareMedicines!: boolean;

  @IsBoolean()
  shareHistory!: boolean;

  /**
   * Explicitly reject any attempt to request sharing of private notes.
   */
  @IsOptional()
  @IsBoolean()
  @IsIn([false], { message: "Private notes cannot be shared." })
  sharePrivateNotes?: boolean;

  @IsInt()
  @IsIn([30, 60, 120, 480])
  durationMinutes!: number;
}

export class CreateVisitPassDto {
  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(480)
  ttlMinutes?: number;
}
