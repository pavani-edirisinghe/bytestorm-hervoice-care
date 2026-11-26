-- AlterTable
ALTER TABLE "DoctorInvitation" ADD COLUMN     "identityVerifiedByAdmin" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "lastSentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "resendCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "revokedAt" TIMESTAMP(3),
ADD COLUMN     "revokedByUserId" TEXT,
ADD COLUMN     "roleInClinic" TEXT NOT NULL DEFAULT 'CLINICIAN',
ADD COLUMN     "verificationNote" TEXT;

-- CreateTable
CREATE TABLE "ClinicAdminProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "clinicId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "preferredLanguage" "LanguageCode" NOT NULL DEFAULT 'ENGLISH',
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClinicAdminProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ClinicAdminProfile_userId_key" ON "ClinicAdminProfile"("userId");

-- CreateIndex
CREATE INDEX "ClinicAdminProfile_clinicId_idx" ON "ClinicAdminProfile"("clinicId");

-- CreateIndex
CREATE INDEX "DoctorInvitation_clinicId_revokedAt_acceptedAt_idx" ON "DoctorInvitation"("clinicId", "revokedAt", "acceptedAt");

-- AddForeignKey
ALTER TABLE "ClinicAdminProfile" ADD CONSTRAINT "ClinicAdminProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicAdminProfile" ADD CONSTRAINT "ClinicAdminProfile_clinicId_fkey" FOREIGN KEY ("clinicId") REFERENCES "Clinic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DoctorInvitation" ADD CONSTRAINT "DoctorInvitation_revokedByUserId_fkey" FOREIGN KEY ("revokedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
