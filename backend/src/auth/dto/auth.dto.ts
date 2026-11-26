import { LanguageCode, VerificationChannel } from "@prisma/client";
import { Transform } from "class-transformer";
import {
  Equals,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";
import { normalizeLanguageInput } from "../../common/language.util";

export class PatientRegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullName!: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\+?[0-9\s-]{7,18}$/, {
    message: "Phone number must be 7-18 digits",
  })
  phone?: string;

  @IsString()
  @MinLength(8, { message: "Password must be at least 8 characters" })
  @MaxLength(128)
  @Matches(/\d/, { message: "Password must contain at least one number" })
  password!: string;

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
  @Transform(({ value }) => normalizeLanguageInput(value))
  @IsEnum(LanguageCode)
  preferredLanguage?: LanguageCode;

  @IsOptional()
  @IsEnum(VerificationChannel)
  verificationChannel?: VerificationChannel;
}

export class VerifyPatientAccountDto {
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  identifier!: string;

  @IsString()
  @Matches(/^\d{6}$/, { message: "Verification code must be 6 digits" })
  code!: string;
}

export class LoginDto {
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  identifier!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password!: string;
}

export class CreateDoctorInvitationDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  clinicId?: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullName!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(40)
  licenseNumber!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(80)
  specialty!: string;

  @IsOptional()
  @IsIn(["CLINICIAN", "LEAD_PHYSICIAN"])
  roleInClinic?: "CLINICIAN" | "LEAD_PHYSICIAN";

  @IsBoolean()
  @Equals(true, {
    message: "Clinic administrator must confirm clinician identity and credential verification.",
  })
  identityVerifiedByAdmin!: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  verificationNote?: string;
}

export class AcceptDoctorInviteDto {
  @IsString()
  @MinLength(16)
  @MaxLength(200)
  inviteToken!: string;

  @IsString()
  @MinLength(3, { message: "Medical license number confirmation is required." })
  @MaxLength(40)
  licenseNumberConfirmation!: string;

  @IsBoolean()
  @Equals(true, {
    message: "You must confirm your identity and verified clinic assignment.",
  })
  confirmIdentityAndClinic!: boolean;

  @IsString()
  @MinLength(10, { message: "Doctor password must be at least 10 characters" })
  @MaxLength(128)
  @Matches(/\d/, { message: "Password must contain at least one number" })
  @Matches(/[A-Za-z]/, { message: "Password must contain at least one letter" })
  password!: string;

  @IsOptional()
  @Transform(({ value }) => normalizeLanguageInput(value))
  @IsEnum(LanguageCode)
  preferredLanguage?: LanguageCode;
}
