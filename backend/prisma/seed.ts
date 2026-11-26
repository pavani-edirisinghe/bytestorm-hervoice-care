import {
  AccountStatus,
  AppointmentStatus,
  LanguageCode,
  PrismaClient,
  UserRole,
} from "@prisma/client";
import * as argon2 from "argon2";
import * as crypto from "node:crypto";

const prisma = new PrismaClient();

function encryptNote(plaintext: string): string {
  const masterHex =
    process.env.ENCRYPTION_MASTER_KEY ??
    "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
  const key =
    Buffer.from(masterHex, "hex").length === 32
      ? Buffer.from(masterHex, "hex")
      : crypto.createHash("sha256").update(masterHex).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`;
}

function hmacHash(value: string): string {
  const secret =
    process.env.SESSION_SECRET ??
    "hervoice-local-dev-session-secret-32chars-minimum-key";
  return crypto.createHmac("sha256", secret).update(value).digest("hex");
}

async function hashPw(pw: string): Promise<string> {
  return argon2.hash(pw, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });
}

async function main() {
  console.log("Seeding HerVoice Care fictional development data...");

  const kandyClinic = await prisma.clinic.upsert({
    where: { code: "KTC-001" },
    update: {},
    create: {
      code: "KTC-001",
      name: "Kandy Teaching Clinic",
      city: "Kandy",
      address: "William Gopallawa Mawatha, Kandy",
      phone: "+94 81 222 0001",
    },
  });

  const colomboClinic = await prisma.clinic.upsert({
    where: { code: "CNC-002" },
    update: {},
    create: {
      code: "CNC-002",
      name: "Colombo National Clinic",
      city: "Colombo",
      address: "Regent Street, Colombo 10",
      phone: "+94 11 269 0002",
    },
  });

  // Clinic Admin 1: Kandy Teaching Clinic
  const adminPw = await hashPw("ClinicAdmin!2026");
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@kandy-clinic.lk" },
    update: {},
    create: {
      email: "admin@kandy-clinic.lk",
      passwordHash: adminPw,
      role: UserRole.CLINIC_ADMIN,
      status: AccountStatus.ACTIVE,
      verifiedAt: new Date(),
    },
  });

  await prisma.clinicAdminProfile.upsert({
    where: { userId: adminUser.id },
    update: { clinicId: kandyClinic.id },
    create: {
      userId: adminUser.id,
      clinicId: kandyClinic.id,
      fullName: "Nirmala Wickramasinghe",
      preferredLanguage: LanguageCode.ENGLISH,
      verifiedAt: new Date(),
    },
  });

  // Clinic Admin 2: Colombo National Clinic (isolated clinic)
  const colomboAdminPw = await hashPw("ColomboAdmin!2026");
  const colomboAdminUser = await prisma.user.upsert({
    where: { email: "admin@colombo-clinic.lk" },
    update: {},
    create: {
      email: "admin@colombo-clinic.lk",
      passwordHash: colomboAdminPw,
      role: UserRole.CLINIC_ADMIN,
      status: AccountStatus.ACTIVE,
      verifiedAt: new Date(),
    },
  });

  await prisma.clinicAdminProfile.upsert({
    where: { userId: colomboAdminUser.id },
    update: { clinicId: colomboClinic.id },
    create: {
      userId: colomboAdminUser.id,
      clinicId: colomboClinic.id,
      fullName: "Suresh Fernando",
      preferredLanguage: LanguageCode.ENGLISH,
      verifiedAt: new Date(),
    },
  });

  // Doctor 1: Dr. Maya Silva at Kandy Teaching Clinic
  const mayaPw = await hashPw("HerVoiceDoc!2026");
  const mayaUser = await prisma.user.upsert({
    where: { email: "doctor@hervoice.lk" },
    update: {},
    create: {
      email: "doctor@hervoice.lk",
      passwordHash: mayaPw,
      role: UserRole.DOCTOR,
      status: AccountStatus.ACTIVE,
      verifiedAt: new Date(),
    },
  });

  const drMaya = await prisma.doctorProfile.upsert({
    where: { userId: mayaUser.id },
    update: {},
    create: {
      userId: mayaUser.id,
      fullName: "Dr. Maya Silva",
      licenseNumber: "SLMC-88412",
      specialty: "Women's Primary Care",
      preferredLanguage: LanguageCode.ENGLISH,
      notificationsEnabled: true,
    },
  });

  await prisma.clinicMembership.upsert({
    where: {
      doctorId_clinicId: { doctorId: drMaya.id, clinicId: kandyClinic.id },
    },
    update: { isActive: true },
    create: {
      doctorId: drMaya.id,
      clinicId: kandyClinic.id,
      roleInClinic: "LEAD_PHYSICIAN",
      isActive: true,
      verifiedAt: new Date(),
    },
  });

  // Doctor 2: Dr. Ruwan Perera at Colombo National Clinic (isolated clinic)
  const ruwanPw = await hashPw("ColomboDoc!2026");
  const ruwanUser = await prisma.user.upsert({
    where: { email: "ruwan.perera@colombo-clinic.lk" },
    update: {},
    create: {
      email: "ruwan.perera@colombo-clinic.lk",
      passwordHash: ruwanPw,
      role: UserRole.DOCTOR,
      status: AccountStatus.ACTIVE,
      verifiedAt: new Date(),
    },
  });

  const drRuwan = await prisma.doctorProfile.upsert({
    where: { userId: ruwanUser.id },
    update: {},
    create: {
      userId: ruwanUser.id,
      fullName: "Dr. Ruwan Perera",
      licenseNumber: "SLMC-90211",
      specialty: "General Practice",
      preferredLanguage: LanguageCode.SINHALA,
      notificationsEnabled: true,
    },
  });

  await prisma.clinicMembership.upsert({
    where: {
      doctorId_clinicId: { doctorId: drRuwan.id, clinicId: colomboClinic.id },
    },
    update: { isActive: true },
    create: {
      doctorId: drRuwan.id,
      clinicId: colomboClinic.id,
      roleInClinic: "CLINICIAN",
      isActive: true,
      verifiedAt: new Date(),
    },
  });

  // Demo clinic invitation for doctor onboarding
  await prisma.doctorInvitation.upsert({
    where: { inviteTokenHash: hmacHash("kandy-doctor-invite-2026") },
    update: {
      identityVerifiedByAdmin: true,
      roleInClinic: "CLINICIAN",
    },
    create: {
      clinicId: kandyClinic.id,
      email: "new.doctor@hervoice.lk",
      fullName: "Dr. Tharushi Jayawardena",
      licenseNumber: "SLMC-95104",
      specialty: "Obstetrics & Gynecology",
      roleInClinic: "CLINICIAN",
      identityVerifiedByAdmin: true,
      verificationNote: "Seeded clinic license verification record",
      inviteTokenHash: hmacHash("kandy-doctor-invite-2026"),
      invitedByUserId: adminUser.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  // Patient 1: Anjali Perera (assigned to Dr. Maya Silva at Kandy)
  const anjaliPw = await hashPw("AnjaliCare!2026");
  const anjaliUser = await prisma.user.upsert({
    where: { email: "anjali@example.com" },
    update: {},
    create: {
      email: "anjali@example.com",
      phone: "+94774128890",
      passwordHash: anjaliPw,
      role: UserRole.PATIENT,
      status: AccountStatus.ACTIVE,
      verifiedAt: new Date(),
    },
  });

  const anjali = await prisma.patientProfile.upsert({
    where: { userId: anjaliUser.id },
    update: {},
    create: {
      userId: anjaliUser.id,
      fullName: "Anjali Perera",
      displayName: "Anjali",
      age: 29,
      city: "Kandy",
      phone: "+94 77 412 8890",
    },
  });

  await prisma.communicationPreference.upsert({
    where: { patientId: anjali.id },
    update: {},
    create: {
      patientId: anjali.id,
      preferredLanguage: LanguageCode.ENGLISH,
      supportsWritten: true,
      supportsVisualPrompts: true,
      supportsSignInterpreter: true,
      largeText: false,
      highContrast: false,
      reduceMotion: false,
      vibrateAlerts: true,
      disguiseEnabled: false,
    },
  });

  await prisma.healthCard.upsert({
    where: { patientId: anjali.id },
    update: {},
    create: {
      patientId: anjali.id,
      basicsSummary: "Anjali Perera · 29 · Kandy",
      visitReason: "Stomach pain for a few days",
      symptomsJson: [
        {
          id: "sym-1",
          area: "Stomach pain",
          strength: "3 of 4",
          duration: "A few days",
          isPrivate: false,
        },
      ],
      medicinesJson: [],
      allergiesJson: [],
      medicalHistoryNote: "Deaf · prefers written messages and visual prompts",
    },
  });

  await prisma.healthCardPrivateNote.upsert({
    where: { patientId: anjali.id },
    update: {},
    create: {
      patientId: anjali.id,
      encryptedContent: encryptNote(
        "Prefer female doctor present during examination.",
      ),
      neverShared: true,
    },
  });

  const apptAnjali = await prisma.appointment.upsert({
    where: { visitCode: "HV-042" },
    update: {},
    create: {
      visitCode: "HV-042",
      patientId: anjali.id,
      doctorId: drMaya.id,
      clinicId: kandyClinic.id,
      scheduledFor: new Date(Date.now() + 2 * 60 * 60 * 1000),
      reason: "Visit code HV-042",
      status: AppointmentStatus.CHECKED_IN,
    },
  });

  await prisma.sharingPermission.upsert({
    where: { appointmentId: apptAnjali.id },
    update: {},
    create: {
      appointmentId: apptAnjali.id,
      patientId: anjali.id,
      shareBasics: false,
      shareSymptoms: false,
      shareMedicines: false,
      shareHistory: false,
      sharePrivateNotes: false,
      isApproved: false,
      durationMinutes: 60,
    },
  });

  // Patient 2: Kavindi Wijesinghe (assigned ONLY to Dr. Ruwan at Colombo)
  const kavindiPw = await hashPw("KavindiCare!2026");
  const kavindiUser = await prisma.user.upsert({
    where: { email: "kavindi@example.com" },
    update: {},
    create: {
      email: "kavindi@example.com",
      phone: "+94779990011",
      passwordHash: kavindiPw,
      role: UserRole.PATIENT,
      status: AccountStatus.ACTIVE,
      verifiedAt: new Date(),
    },
  });

  const kavindi = await prisma.patientProfile.upsert({
    where: { userId: kavindiUser.id },
    update: {},
    create: {
      userId: kavindiUser.id,
      fullName: "Kavindi Wijesinghe",
      displayName: "Kavindi",
      age: 35,
      city: "Colombo",
      phone: "+94 77 999 0011",
    },
  });

  await prisma.communicationPreference.upsert({
    where: { patientId: kavindi.id },
    update: {},
    create: {
      patientId: kavindi.id,
      preferredLanguage: LanguageCode.SINHALA,
      supportsWritten: true,
      supportsVisualPrompts: false,
      supportsSignInterpreter: true,
    },
  });

  await prisma.healthCardPrivateNote.upsert({
    where: { patientId: kavindi.id },
    update: {},
    create: {
      patientId: kavindi.id,
      encryptedContent: encryptNote(
        "Strictly confidential private note for Kavindi only.",
      ),
      neverShared: true,
    },
  });

  await prisma.appointment.upsert({
    where: { visitCode: "HV-099" },
    update: {},
    create: {
      visitCode: "HV-099",
      patientId: kavindi.id,
      doctorId: drRuwan.id,
      clinicId: colomboClinic.id,
      scheduledFor: new Date(Date.now() + 24 * 60 * 60 * 1000),
      reason: "Routine follow-up",
      status: AppointmentStatus.SCHEDULED,
    },
  });

  console.log("HerVoice Care seed complete.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
