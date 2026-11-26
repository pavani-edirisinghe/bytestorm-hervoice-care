-- CreateEnum
CREATE TYPE "ExamCommunicationPromptStatus" AS ENUM ('WAITING', 'YES', 'WAIT', 'STOP');

-- CreateEnum
CREATE TYPE "ShowMeSessionStatus" AS ENUM ('WAITING', 'MATCHED', 'WRONG', 'NOT_SURE', 'REEXPLAIN', 'COMPLETED');

-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN     "consultationEndedAt" TIMESTAMP(3),
ADD COLUMN     "consultationStartedAt" TIMESTAMP(3),
ADD COLUMN     "retentionPolicyDays" INTEGER NOT NULL DEFAULT 365;

-- AlterTable
ALTER TABLE "CarePlanAndSummary" ADD COLUMN     "clinicName" TEXT,
ADD COLUMN     "dayBeforeReminder" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "nextVisitLabel" TEXT,
ADD COLUMN     "patientSavedAt" TIMESTAMP(3),
ADD COLUMN     "sharedWithPatientAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "ConsultationMessage" ADD COLUMN     "deliveredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "readAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "PrivateMomentRequest" ADD COLUMN     "completedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "ShowMeCheckResponse" ADD COLUMN     "sessionId" TEXT;

-- CreateTable
CREATE TABLE "ExamCommunicationEvent" (
    "id" TEXT NOT NULL,
    "appointmentId" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "doctorId" TEXT NOT NULL,
    "promptCode" TEXT NOT NULL DEFAULT 'GENTLE_ABDOMINAL_CHECK',
    "status" "ExamCommunicationPromptStatus" NOT NULL DEFAULT 'WAITING',
    "respondedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExamCommunicationEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShowMeCheckSession" (
    "id" TEXT NOT NULL,
    "appointmentId" TEXT NOT NULL,
    "doctorId" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "optionKeysJson" JSONB NOT NULL DEFAULT '[]',
    "reexplainStepsJson" JSONB NOT NULL DEFAULT '[]',
    "status" "ShowMeSessionStatus" NOT NULL DEFAULT 'WAITING',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShowMeCheckSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ExamCommunicationEvent_appointmentId_createdAt_idx" ON "ExamCommunicationEvent"("appointmentId", "createdAt");

-- CreateIndex
CREATE INDEX "ShowMeCheckSession_appointmentId_startedAt_idx" ON "ShowMeCheckSession"("appointmentId", "startedAt");

-- AddForeignKey
ALTER TABLE "ExamCommunicationEvent" ADD CONSTRAINT "ExamCommunicationEvent_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamCommunicationEvent" ADD CONSTRAINT "ExamCommunicationEvent_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "PatientProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamCommunicationEvent" ADD CONSTRAINT "ExamCommunicationEvent_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "DoctorProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShowMeCheckSession" ADD CONSTRAINT "ShowMeCheckSession_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShowMeCheckSession" ADD CONSTRAINT "ShowMeCheckSession_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "DoctorProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShowMeCheckSession" ADD CONSTRAINT "ShowMeCheckSession_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "PatientProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShowMeCheckResponse" ADD CONSTRAINT "ShowMeCheckResponse_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "ShowMeCheckSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;
