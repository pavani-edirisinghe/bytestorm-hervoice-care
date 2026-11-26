import "dotenv/config";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AppModule } from "../src/app.module";
import { configureApp } from "../src/main";
import { PrismaService } from "../src/prisma/prisma.service";

function extractCookies(setCookieHeader?: string[] | string): {
  cookieHeader: string;
  csrfToken: string;
} {
  const list = Array.isArray(setCookieHeader)
    ? setCookieHeader
    : setCookieHeader
      ? [setCookieHeader]
      : [];
  const pairs: string[] = [];
  let csrfToken = "";

  for (const item of list) {
    const [pair] = item.split(";");
    pairs.push(pair);
    if (pair.startsWith("hervoice_csrf=")) {
      csrfToken = decodeURIComponent(pair.slice("hervoice_csrf=".length));
    }
  }

  return { cookieHeader: pairs.join("; "), csrfToken };
}

describe("HerVoice Care Phase 3A — Health Card, Sharing Permissions & QR Visit Pass Security", () => {
  let app: INestApplication;
  let prisma: PrismaService;

  const createdUserEmails: string[] = [];
  const createdAppointmentIds: string[] = [];
  let testStartedAt = new Date();

  beforeAll(async () => {
    testStartedAt = new Date();
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.auditLog.deleteMany({
        where: {
          createdAt: { gte: testStartedAt },
          action: {
            in: ["VISIT_PASS_REDEEM_FAILED", "VISIT_PASS_RATE_LIMITED"],
          },
        },
      });
      if (createdAppointmentIds.length > 0) {
        await prisma.appointment.deleteMany({
          where: { id: { in: createdAppointmentIds } },
        });
      }
      if (createdUserEmails.length > 0) {
        await prisma.user.deleteMany({
          where: { email: { in: createdUserEmails } },
        });
      }
    }
    if (app) {
      await app.close();
    }
  });

  async function registerAndVerifyPatient(fullName: string) {
    const email = `phase3a.${Date.now()}.${Math.random().toString(36).slice(2, 6)}@example.com`;
    createdUserEmails.push(email);

    const regRes = await request(app.getHttpServer())
      .post("/api/v1/auth/patient/register")
      .send({
        fullName,
        email,
        password: "PatientPass!2026",
        city: "Kandy",
        preferredLanguage: "en",
      });
    expect(regRes.status).toBe(201);

    const verifyRes = await request(app.getHttpServer())
      .post("/api/v1/auth/patient/verify")
      .send({ identifier: email, code: regRes.body.devVerificationCode });
    expect(verifyRes.status).toBe(200);

    return {
      email,
      patientProfileId: verifyRes.body.patientProfile.id as string,
      cookies: extractCookies(verifyRes.headers["set-cookie"]),
    };
  }

  it("enforces health card persistence, deny-by-default sharing, server-side filtering, single-use QR redemption, revocation & expiration", async () => {
    // 1. Register two independent patients
    const p1 = await registerAndVerifyPatient("Dilini Jayawardena");
    const p2 = await registerAndVerifyPatient("Tharushi Fernando");

    // Seed assigned Kandy clinic appointment for p1 -> Dr. Maya Silva
    const kandyClinic = await prisma.clinic.findUniqueOrThrow({
      where: { code: "KTC-001" },
    });
    const drMaya = await prisma.doctorProfile.findFirstOrThrow({
      where: { user: { email: "doctor@hervoice.lk" } },
    });
    const colomboClinic = await prisma.clinic.findUniqueOrThrow({
      where: { code: "CNC-002" },
    });
    const drRuwan = await prisma.doctorProfile.findFirstOrThrow({
      where: { user: { email: "ruwan.perera@colombo-clinic.lk" } },
    });

    const p1Appt = await prisma.appointment.create({
      data: {
        visitCode: `HV-P3A-${Date.now().toString().slice(-4)}`,
        clinicId: kandyClinic.id,
        patientId: p1.patientProfileId,
        doctorId: drMaya.id,
        scheduledFor: new Date(Date.now() + 3600_000),
        reason: "Lower abdominal discomfort",
      },
    });
    createdAppointmentIds.push(p1Appt.id);

    // Seed Colombo appointment for p2 -> Dr. Ruwan
    const p2Appt = await prisma.appointment.create({
      data: {
        visitCode: `HV-COL-${Date.now().toString().slice(-4)}`,
        clinicId: colomboClinic.id,
        patientId: p2.patientProfileId,
        doctorId: drRuwan.id,
        scheduledFor: new Date(Date.now() + 7200_000),
        reason: "Follow-up consultation",
      },
    });
    createdAppointmentIds.push(p2Appt.id);

    // 2. p1 updates full Health Card including a private symptom & encrypted private note
    const privateNoteText = "Survivor shelter referral — strictly private";
    const privateSymptomText = "Domestic stress bruise";
    const publicSymptomText = "Lower abdominal cramp";

    const updateCardRes = await request(app.getHttpServer())
      .patch("/api/v1/patients/me/health-card")
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({
        basicsSummary: "Dilini Jayawardena · 27 · Kandy",
        visitReason: "Stomach cramp since Tuesday",
        symptoms: [
          {
            id: "sym-pub",
            area: publicSymptomText,
            strength: "Moderate",
            duration: "3 days",
            isPrivate: false,
          },
          {
            id: "sym-priv",
            area: privateSymptomText,
            strength: "Severe",
            duration: "1 day",
            isPrivate: true,
          },
        ],
        medicines: [
          { id: "med-1", name: "Paracetamol 500mg", schedule: "After meals" },
        ],
        allergies: ["Sulfa drugs"],
        medicalHistoryNote: "Appendectomy in 2021",
      });
    expect(updateCardRes.status).toBe(200);
    expect(updateCardRes.body.saved).toBe(true);

    const updateNoteRes = await request(app.getHttpServer())
      .patch("/api/v1/patients/me/private-notes")
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({ content: privateNoteText });
    expect(updateNoteRes.status).toBe(200);

    // Cross-patient ownership block: p2 CANNOT read or modify p1's appointment sharing
    const crossOwnershipRes = await request(app.getHttpServer())
      .get(`/api/v1/patients/me/appointments/${p1Appt.id}/sharing`)
      .set("Cookie", p2.cookies.cookieHeader);
    expect(crossOwnershipRes.status).toBe(403);

    // 3. Log in Dr. Maya
    const docLoginRes = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/login")
      .send({
        identifier: "doctor@hervoice.lk",
        password: "HerVoiceDoc!2026",
      });
    expect(docLoginRes.status).toBe(200);
    const docCookies = extractCookies(docLoginRes.headers["set-cookie"]);

    // Deny-by-default before patient approves sharing
    const beforeApproveSummary = await request(app.getHttpServer())
      .get(`/api/v1/doctors/me/appointments/${p1Appt.id}/approved-summary`)
      .set("Cookie", docCookies.cookieHeader);
    expect(beforeApproveSummary.status).toBe(403);
    expect(beforeApproveSummary.body.reason).toBe("UNAPPROVED");

    // 4. Reject explicit sharePrivateNotes=true
    const badSharingRes = await request(app.getHttpServer())
      .put(`/api/v1/patients/me/appointments/${p1Appt.id}/sharing`)
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({
        shareBasics: true,
        shareSymptoms: true,
        shareMedicines: false,
        shareHistory: false,
        sharePrivateNotes: true,
        durationMinutes: 60,
      });
    expect(badSharingRes.status).toBe(400);

    // Approve ONLY Basics + Symptoms (Medicines & History remain FALSE)
    const approveRes = await request(app.getHttpServer())
      .put(`/api/v1/patients/me/appointments/${p1Appt.id}/sharing`)
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({
        shareBasics: true,
        shareSymptoms: true,
        shareMedicines: false,
        shareHistory: false,
        durationMinutes: 60,
      });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.sharing.status).toBe("ACTIVE");
    expect(approveRes.body.sharing.sharePrivateNotes).toBe(false);

    // Doctor STILL cannot view summary before redeeming QR Visit Pass
    const beforeQrRes = await request(app.getHttpServer())
      .get(`/api/v1/doctors/me/appointments/${p1Appt.id}/approved-summary`)
      .set("Cookie", docCookies.cookieHeader);
    expect(beforeQrRes.status).toBe(403);
    expect(beforeQrRes.body.reason).toBe("PASS_REQUIRED");

    // 5. Generate CSPRNG QR Visit Pass
    const passRes = await request(app.getHttpServer())
      .post(`/api/v1/patients/me/appointments/${p1Appt.id}/visit-pass`)
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({ ttlMinutes: 15 });
    expect(passRes.status).toBe(201);
    expect(passRes.body.token).toBeTruthy();
    expect(passRes.body.qrPayload).toBe(`hervoice://pass?t=${passRes.body.token}`);

    // Verify raw token is NOT stored in DB (only HMAC hash)
    const dbGrant = await prisma.temporaryVisitGrant.findUniqueOrThrow({
      where: { id: passRes.body.grantId },
    });
    expect(dbGrant.grantCodeHash).not.toBe(passRes.body.token);
    expect(dbGrant.grantCodeHash).toHaveLength(64);
    expect(dbGrant.redeemedAt).toBeNull();

    // 6. Doctor redeems QR payload once -> gets ONLY filtered summary
    const redeemRes = await request(app.getHttpServer())
      .post("/api/v1/doctors/me/visit-pass/redeem")
      .set("Cookie", docCookies.cookieHeader)
      .set("X-CSRF-Token", docCookies.csrfToken)
      .send({ token: passRes.body.qrPayload });
    expect(redeemRes.status).toBe(200);
    expect(redeemRes.body.sharedSummary.basics).toBe("Dilini Jayawardena · 27 · Kandy");
    expect(redeemRes.body.sharedSummary.visitReason).toBe("Stomach cramp since Tuesday");
    expect(redeemRes.body.sharedSummary.symptoms).toHaveLength(1);
    expect(redeemRes.body.sharedSummary.symptoms[0].area).toBe(publicSymptomText);
    // Unchecked categories & private items MUST be absent
    expect(redeemRes.body.sharedSummary.medicines).toEqual([]);
    expect(redeemRes.body.sharedSummary.allergies).toEqual([]);
    expect(redeemRes.body.sharedSummary.medicalHistory).toBeNull();
    expect(redeemRes.body.sharedSummary.privateNotesShared).toBe(false);
    const bodyDump = JSON.stringify(redeemRes.body);
    expect(bodyDump).not.toContain(privateNoteText);
    expect(bodyDump).not.toContain(privateSymptomText);
    expect(bodyDump).not.toContain("Paracetamol 500mg");
    expect(bodyDump).not.toContain("Appendectomy in 2021");

    // Replay of the exact same Visit Pass token MUST be blocked
    const replayRes = await request(app.getHttpServer())
      .post("/api/v1/doctors/me/visit-pass/redeem")
      .set("Cookie", docCookies.cookieHeader)
      .set("X-CSRF-Token", docCookies.csrfToken)
      .send({ token: passRes.body.token });
    expect(replayRes.status).toBe(403);
    expect(replayRes.body.reason).toBe("ALREADY_REDEEMED");

    // 7. Cross-clinic isolation: p2 approves Colombo visit & creates pass -> Dr. Maya CANNOT redeem it
    await request(app.getHttpServer())
      .put(`/api/v1/patients/me/appointments/${p2Appt.id}/sharing`)
      .set("Cookie", p2.cookies.cookieHeader)
      .set("X-CSRF-Token", p2.cookies.csrfToken)
      .send({
        shareBasics: true,
        shareSymptoms: true,
        shareMedicines: true,
        shareHistory: true,
        durationMinutes: 60,
      });
    const p2PassRes = await request(app.getHttpServer())
      .post(`/api/v1/patients/me/appointments/${p2Appt.id}/visit-pass`)
      .set("Cookie", p2.cookies.cookieHeader)
      .set("X-CSRF-Token", p2.cookies.csrfToken)
      .send({ ttlMinutes: 15 });
    expect(p2PassRes.status).toBe(201);

    const crossClinicRedeem = await request(app.getHttpServer())
      .post("/api/v1/doctors/me/visit-pass/redeem")
      .set("Cookie", docCookies.cookieHeader)
      .set("X-CSRF-Token", docCookies.csrfToken)
      .send({ token: p2PassRes.body.token });
    expect(crossClinicRedeem.status).toBe(403);
    expect(crossClinicRedeem.body.reason).toBe("UNAUTHORIZED_DOCTOR");

    // 8. Doctor requests more info -> patient sees timestamp
    const reqInfoRes = await request(app.getHttpServer())
      .post(`/api/v1/doctors/me/appointments/${p1Appt.id}/request-more-info`)
      .set("Cookie", docCookies.cookieHeader)
      .set("X-CSRF-Token", docCookies.csrfToken);
    expect(reqInfoRes.status).toBe(200);
    expect(reqInfoRes.body.requested).toBe(true);

    const p1SharingCheck = await request(app.getHttpServer())
      .get(`/api/v1/patients/me/appointments/${p1Appt.id}/sharing`)
      .set("Cookie", p1.cookies.cookieHeader);
    expect(p1SharingCheck.status).toBe(200);
    expect(p1SharingCheck.body.sharing.requestedMoreInfoAt).toBeTruthy();

    // 9. Immediate revocation blocks doctor's next summary read & any active unredeemed pass
    const p1NextPass = await request(app.getHttpServer())
      .post(`/api/v1/patients/me/appointments/${p1Appt.id}/visit-pass`)
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({ ttlMinutes: 15 });
    expect(p1NextPass.status).toBe(201);

    const revokeRes = await request(app.getHttpServer())
      .post(`/api/v1/patients/me/appointments/${p1Appt.id}/sharing/revoke`)
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken);
    expect(revokeRes.status).toBe(200);
    expect(revokeRes.body.sharing.status).toBe("REVOKED");

    const afterRevokeSummary = await request(app.getHttpServer())
      .get(`/api/v1/doctors/me/appointments/${p1Appt.id}/approved-summary`)
      .set("Cookie", docCookies.cookieHeader);
    expect(afterRevokeSummary.status).toBe(403);
    expect(afterRevokeSummary.body.reason).toBe("REVOKED");

    const afterRevokePass = await request(app.getHttpServer())
      .post("/api/v1/doctors/me/visit-pass/redeem")
      .set("Cookie", docCookies.cookieHeader)
      .set("X-CSRF-Token", docCookies.csrfToken)
      .send({ token: p1NextPass.body.token });
    expect(afterRevokePass.status).toBe(403);
    expect(afterRevokePass.body.reason).toBe("REVOKED");

    // 10. Expired Visit Pass QR token rejected
    await request(app.getHttpServer())
      .put(`/api/v1/patients/me/appointments/${p1Appt.id}/sharing`)
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({
        shareBasics: true,
        shareSymptoms: false,
        shareMedicines: false,
        shareHistory: false,
        durationMinutes: 30,
      });

    const expPassRes = await request(app.getHttpServer())
      .post(`/api/v1/patients/me/appointments/${p1Appt.id}/visit-pass`)
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({ ttlMinutes: 15 });
    expect(expPassRes.status).toBe(201);

    await prisma.temporaryVisitGrant.update({
      where: { id: expPassRes.body.grantId },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });

    const expiredRedeem = await request(app.getHttpServer())
      .post("/api/v1/doctors/me/visit-pass/redeem")
      .set("Cookie", docCookies.cookieHeader)
      .set("X-CSRF-Token", docCookies.csrfToken)
      .send({ token: expPassRes.body.token });
    expect(expiredRedeem.status).toBe(403);
    expect(expiredRedeem.body.reason).toBe("EXPIRED");

    // 11. AuditLog integrity checks
    const auditActions = await prisma.auditLog.findMany({
      where: {
        action: {
          in: [
            "VISIT_PASS_CREATED",
            "VISIT_PASS_REDEEMED",
            "VISIT_PASS_REPLAY_BLOCKED",
            "SHARING_REVOKED_IMMEDIATELY",
            "VISIT_PASS_EXPIRED",
          ],
        },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    const recorded = new Set(auditActions.map((a) => a.action));
    expect(recorded.has("VISIT_PASS_CREATED")).toBe(true);
    expect(recorded.has("VISIT_PASS_REDEEMED")).toBe(true);
    expect(recorded.has("VISIT_PASS_REPLAY_BLOCKED")).toBe(true);
    expect(recorded.has("SHARING_REVOKED_IMMEDIATELY")).toBe(true);
    expect(recorded.has("VISIT_PASS_EXPIRED")).toBe(true);

    // 12. Brute-force Visit Pass lockout (rate limiting after repeated bad tokens)
    for (let i = 0; i < 8; i += 1) {
      const failAttempt = await request(app.getHttpServer())
        .post("/api/v1/doctors/me/visit-pass/redeem")
        .set("Cookie", docCookies.cookieHeader)
        .set("X-CSRF-Token", docCookies.csrfToken)
        .send({ token: `invalid_attempt_${i}_${Date.now()}` });
      expect([403, 429]).toContain(failAttempt.status);
    }

    const lockedOutRes = await request(app.getHttpServer())
      .post("/api/v1/doctors/me/visit-pass/redeem")
      .set("Cookie", docCookies.cookieHeader)
      .set("X-CSRF-Token", docCookies.csrfToken)
      .send({ token: `invalid_attempt_locked_${Date.now()}` });
    expect(lockedOutRes.status).toBe(429);
    expect(lockedOutRes.body.reason).toBe("RATE_LIMITED");
  });
});
