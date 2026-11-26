import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from "class-validator";

export class UpdatePrivateMomentStageDto {
  @IsIn(["ARRANGING", "ALONE", "COMPLETED"])
  stage!: "ARRANGING" | "ALONE" | "COMPLETED";
}

export class SubmitSafetyAnswerDto {
  @IsIn(["SAFE", "NOT_SURE", "NEEDS_HELP"])
  safetyAnswer!: "SAFE" | "NOT_SURE" | "NEEDS_HELP";
}

export class SendConsultationMessageDto {
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  content!: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  cardCode?: string;

  @IsOptional()
  @IsBoolean()
  isQuickReply?: boolean;
}

export class TriggerExamCommunicationDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  promptCode?: string;
}

export class RespondExamCommunicationDto {
  @IsIn(["YES", "WAIT", "STOP"])
  status!: "YES" | "WAIT" | "STOP";
}

export class StartShowMeSessionDto {
  @IsIn(["NEXT_VISIT", "MEDICINE", "INSTRUCTION"])
  topic!: "NEXT_VISIT" | "MEDICINE" | "INSTRUCTION";

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(64, { each: true })
  optionKeys?: string[];
}

export class SubmitShowMeResponseDto {
  @IsOptional()
  @IsString()
  @MaxLength(64)
  sessionId?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(64)
  questionKey!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(64)
  selectedChoice!: string;

  @IsBoolean()
  isCorrect!: boolean;

  @IsOptional()
  @IsBoolean()
  clarificationShown?: boolean;
}

export class UpdateShowMeStatusDto {
  @IsIn(["WAITING", "MATCHED", "WRONG", "NOT_SURE", "REEXPLAIN", "COMPLETED"])
  status!:
    | "WAITING"
    | "MATCHED"
    | "WRONG"
    | "NOT_SURE"
    | "REEXPLAIN"
    | "COMPLETED";

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(64, { each: true })
  reexplainSteps?: string[];
}

export class CarePlanMedicineItemDto {
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  id!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  timeOfDay!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(240)
  instruction!: string;
}

export class SaveCarePlanDto {
  @IsString()
  @MaxLength(2000)
  findings!: string;

  @IsString()
  @MaxLength(2000)
  actionsSummary!: string;

  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => CarePlanMedicineItemDto)
  medicinesPlan!: CarePlanMedicineItemDto[];

  @IsString()
  @MaxLength(1000)
  warningSigns!: string;

  @IsOptional()
  @IsDateString()
  followUpAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  nextVisitLabel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  clinicName?: string;

  @IsBoolean()
  vibrateReminders!: boolean;

  @IsBoolean()
  dayBeforeReminder!: boolean;

  @IsOptional()
  @IsBoolean()
  shareWithPatient?: boolean;
}

export class UpdatePatientCarePreferencesDto {
  @IsOptional()
  @IsBoolean()
  vibrateReminders?: boolean;

  @IsOptional()
  @IsBoolean()
  markSavedToPhone?: boolean;
}
