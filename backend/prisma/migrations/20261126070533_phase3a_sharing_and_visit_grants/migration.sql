-- AlterTable
ALTER TABLE "HealthCard" ADD COLUMN     "visitReason" TEXT;

-- AlterTable
ALTER TABLE "SharingPermission" ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "expiresAt" TIMESTAMP(3),
ADD COLUMN     "isApproved" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "requestedMoreInfoAt" TIMESTAMP(3),
ADD COLUMN     "revokedAt" TIMESTAMP(3),
ALTER COLUMN "shareBasics" SET DEFAULT false,
ALTER COLUMN "shareSymptoms" SET DEFAULT false,
ALTER COLUMN "shareHistory" SET DEFAULT false;

-- AlterTable
ALTER TABLE "TemporaryVisitGrant" ADD COLUMN     "redeemedAt" TIMESTAMP(3),
ADD COLUMN     "redeemedByDoctorId" TEXT,
ADD COLUMN     "sessionExpiresAt" TIMESTAMP(3);
