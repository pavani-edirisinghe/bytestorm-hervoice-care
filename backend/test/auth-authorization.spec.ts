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
  sidCookieRaw?: string;
} {
  const list = Array.isArray(setCookieHeader)
    ? setCookieHeader
    : setCookieHeader
      ? [setCookieHeader]
      : [];
  const pairs: string[] = [];
  let csrfToken = "";
  let sidCookieRaw: string | undefined;

  for (const item of list) {
    const [pair] = item.split(";");
    pairs.push(pair);
    if (pair.startsWith("hervoice_csrf=")) {
      csrfToken = decodeURIComponent(pair.slice("hervoice_csrf=".length));
    }
    if (pair.startsWith("hervoice_sid=")) {
      sidCookieRaw = item;
    }
  }

  return { cookieHeader: pairs.join("; "), csrfToken, sidCookieRaw };
}

describe("HerVoice Care Phase 1 — Auth, RBAC, Ownership & Privacy", () => {
  let app: INestApplication;
  let prisma: PrismaService;

  const createdTestEmails: string[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (prisma && createdTestEmails.length > 0) {
      await prisma.user.deleteMany({
        where: { email: { in: createdTestEmails } },
      });
    }
    if (app) {
      await app.close();
    }
  });

  it("blocks patient privilege escalation via role field on registration", async () => {
    const email = `escalate.${Date.now()}@example.com`;
    createdTestEmails.push(email);

    const res = await request(app.getHttpServer())
      .post("/api/v1/auth/patient/register")
      .send({
        fullName: "Test Escalation User",
        email,
        password: "Password123",
        role: "DOCTOR",
      });

    expect(res.status).toBe(400);
  });

  it("enforces verification before patient login, encrypts private notes, checks CSRF & logout", async () => {
    const testEmail = `patient.${Date.now()}@example.com`;
    createdTestEmails.push(testEmail);

    const regRes = await request(app.getHttpServer())
      .post("/api/v1/auth/patient/register")
      .send({
        fullName: "Nethmi Bandara",
        email: testEmail,
        password: "PatientPass123",
        city: "Galle",
      });

    expect(regRes.status).toBe(201);
    expect(regRes.body.requiresVerification).toBe(true);
    expect(regRes.body.devVerificationCode).toMatch(/^\d{6}$/);

    // Unverified patient cannot log in
    const blockedLogin = await request(app.getHttpServer())
      .post("/api/v1/auth/patient/login")
      .send({ identifier: testEmail, password: "PatientPass123" });
    expect(blockedLogin.status).toBe(403);

    // Activate via 6-digit code
    const verifyRes = await request(app.getHttpServer())
      .post("/api/v1/auth/patient/verify")
      .send({
        identifier: testEmail,
        code: regRes.body.devVerificationCode,
      });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.user.role).toBe("PATIENT");
    expect(verifyRes.body.user.status).toBe("ACTIVE");

    const { cookieHeader, csrfToken, sidCookieRaw } = extractCookies(
      verifyRes.headers["set-cookie"],
    );
    expect(sidCookieRaw).toContain("HttpOnly");
    expect(csrfToken.length).toBeGreaterThan(10);

    // State-changing request WITHOUT CSRF header must be denied (403)
    const missingCsrf = await request(app.getHttpServer())
      .patch("/api/v1/patients/me/preferences")
      .set("Cookie", cookieHeader)
      .send({ largeText: true });
    expect(missingCsrf.status).toBe(403);

    // Valid CSRF saves encrypted private notes at rest
    const secretNote = "Highly private survivor safety detail 2026";
    const saveNote = await request(app.getHttpServer())
      .patch("/api/v1/patients/me/private-notes")
      .set("Cookie", cookieHeader)
      .set("X-CSRF-Token", csrfToken)
      .send({ content: secretNote });
    expect(saveNote.status).toBe(200);

    const dbNote = await prisma.healthCardPrivateNote.findFirst({
      where: {
        patient: { user: { email: testEmail } },
      },
    });
    expect(dbNote).toBeTruthy();
    expect(dbNote!.encryptedContent).toMatch(/^v1:/);
    expect(dbNote!.encryptedContent).not.toContain(secretNote);

    // Patient cannot access Doctor endpoint (RBAC)
    const doctorRouteRes = await request(app.getHttpServer())
      .get("/api/v1/doctors/me/appointments")
      .set("Cookie", cookieHeader);
    expect(doctorRouteRes.status).toBe(403);

    // Patient cannot access another patient's ID (ownership / IDOR)
    const otherPatient = await prisma.patientProfile.findFirst({
      where: { user: { email: "anjali@example.com" } },
    });
    expect(otherPatient).toBeTruthy();

    const idorRes = await request(app.getHttpServer())
      .get(`/api/v1/patients/${otherPatient!.id}`)
      .set("Cookie", cookieHeader);
    expect(idorRes.status).toBe(403);

    // Logout revokes session server-side
    const logoutRes = await request(app.getHttpServer())
      .post("/api/v1/auth/logout")
      .set("Cookie", cookieHeader)
      .set("X-CSRF-Token", csrfToken);
    expect(logoutRes.status).toBe(200);

    const afterLogout = await request(app.getHttpServer())
      .get("/api/v1/auth/me")
      .set("Cookie", cookieHeader);
    expect(afterLogout.status).toBe(401);
  });

  it("verifies doctor clinic access, excludes private notes, and blocks unauthorized patient records", async () => {
    const loginRes = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/login")
      .send({
        identifier: "doctor@hervoice.lk",
        password: "HerVoiceDoc!2026",
      });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.role).toBe("DOCTOR");
    expect(loginRes.body.doctorProfile.clinics[0].name).toBe(
      "Kandy Teaching Clinic",
    );

    const { cookieHeader, csrfToken } = extractCookies(
      loginRes.headers["set-cookie"],
    );

    // Assigned patient (Anjali Perera) is denied until she approves sharing & Visit Pass
    const anjali = await prisma.patientProfile.findFirst({
      where: { user: { email: "anjali@example.com" } },
      include: { appointments: true },
    });
    expect(anjali).toBeTruthy();

    // Ensure Anjali starts unapproved in this test, then approve + issue pass via patient API
    const anjaliAppt = anjali!.appointments[0];
    expect(anjaliAppt).toBeTruthy();

    await prisma.sharingPermission.updateMany({
      where: { appointmentId: anjaliAppt.id },
      data: {
        isApproved: false,
        shareBasics: false,
        shareSymptoms: false,
        shareMedicines: false,
        shareHistory: false,
        revokedAt: null,
        expiresAt: null,
      },
    });
    await prisma.temporaryVisitGrant.updateMany({
      where: { appointmentId: anjaliAppt.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    const deniedBeforeApproval = await request(app.getHttpServer())
      .get(`/api/v1/doctors/me/patients/${anjali!.id}`)
      .set("Cookie", cookieHeader);
    expect(deniedBeforeApproval.status).toBe(403);

    // Log in as Anjali, approve sharing, and issue a Visit Pass
    const anjaliLogin = await request(app.getHttpServer())
      .post("/api/v1/auth/patient/login")
      .send({
        identifier: "anjali@example.com",
        password: "AnjaliCare!2026",
      });
    expect(anjaliLogin.status).toBe(200);
    const anjaliCookies = extractCookies(anjaliLogin.headers["set-cookie"]);

    const approveRes = await request(app.getHttpServer())
      .put(`/api/v1/patients/me/appointments/${anjaliAppt.id}/sharing`)
      .set("Cookie", anjaliCookies.cookieHeader)
      .set("X-CSRF-Token", anjaliCookies.csrfToken)
      .send({
        shareBasics: true,
        shareSymptoms: true,
        shareMedicines: true,
        shareHistory: true,
        durationMinutes: 60,
      });
    expect(approveRes.status).toBe(200);

    const passRes = await request(app.getHttpServer())
      .post(`/api/v1/patients/me/appointments/${anjaliAppt.id}/visit-pass`)
      .set("Cookie", anjaliCookies.cookieHeader)
      .set("X-CSRF-Token", anjaliCookies.csrfToken)
      .send({ ttlMinutes: 15 });
    expect(passRes.status).toBe(201);

    const redeemRes = await request(app.getHttpServer())
      .post("/api/v1/doctors/me/visit-pass/redeem")
      .set("Cookie", cookieHeader)
      .set("X-CSRF-Token", csrfToken)
      .send({ token: passRes.body.qrPayload });
    expect(redeemRes.status).toBe(200);

    const allowedRes = await request(app.getHttpServer())
      .get(`/api/v1/doctors/me/patients/${anjali!.id}`)
      .set("Cookie", cookieHeader);

    expect(allowedRes.status).toBe(200);
    expect(allowedRes.body.patient.fullName).toBe("Anjali Perera");
    expect(allowedRes.body.sharedSummary.privateNotesShared).toBe(false);
    expect(JSON.stringify(allowedRes.body)).not.toContain(
      "Prefer female doctor present during examination",
    );

    // Revoke so Anjali returns to clean deny-by-default state
    await request(app.getHttpServer())
      .post(`/api/v1/patients/me/appointments/${anjaliAppt.id}/sharing/revoke`)
      .set("Cookie", anjaliCookies.cookieHeader)
      .set("X-CSRF-Token", anjaliCookies.csrfToken);

    // Unassigned patient at Colombo National Clinic (Kavindi Wijesinghe) MUST be forbidden (403)
    const kavindi = await prisma.patientProfile.findFirst({
      where: { user: { email: "kavindi@example.com" } },
    });
    expect(kavindi).toBeTruthy();

    const forbiddenRes = await request(app.getHttpServer())
      .get(`/api/v1/doctors/me/patients/${kavindi!.id}`)
      .set("Cookie", cookieHeader);

    expect(forbiddenRes.status).toBe(403);

    // Verify AuditLog recorded the DENIED attempt
    const auditDenial = await prisma.auditLog.findFirst({
      where: {
        action: "DOCTOR_READ_UNAUTHORIZED_PATIENT",
        resourceId: kavindi!.id,
        outcome: "DENIED",
      },
      orderBy: { createdAt: "desc" },
    });
    expect(auditDenial).toBeTruthy();
  });

  it("normalizes and persists en/si/ta language preferences for patients and doctors across /auth/me reload", async () => {
    const email = `lang.patient.${Date.now()}@example.com`;
    createdTestEmails.push(email);

    // 1. Register patient with short UI code "si" -> normalized to SINHALA
    const regRes = await request(app.getHttpServer())
      .post("/api/v1/auth/patient/register")
      .send({
        fullName: "Sanduni Perera",
        email,
        password: "LangPass123",
        preferredLanguage: "si",
      });
    expect(regRes.status).toBe(201);

    const verifyRes = await request(app.getHttpServer())
      .post("/api/v1/auth/patient/verify")
      .send({ identifier: email, code: regRes.body.devVerificationCode });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.patientProfile.preferences.preferredLanguage).toBe("SINHALA");
    expect(verifyRes.body.patientProfile.preferences.languageCode).toBe("si");

    const patientCookies = extractCookies(verifyRes.headers["set-cookie"]);

    // 2. Update patient preference to "ta" -> persisted and returned on /auth/me
    const patchRes = await request(app.getHttpServer())
      .patch("/api/v1/patients/me/preferences")
      .set("Cookie", patientCookies.cookieHeader)
      .set("X-CSRF-Token", patientCookies.csrfToken)
      .send({ preferredLanguage: "ta" });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.preferredLanguage).toBe("TAMIL");
    expect(patchRes.body.languageCode).toBe("ta");

    const meRes = await request(app.getHttpServer())
      .get("/api/v1/auth/me")
      .set("Cookie", patientCookies.cookieHeader);
    expect(meRes.status).toBe(200);
    expect(meRes.body.patientProfile.preferences.languageCode).toBe("ta");

    // 3. Doctor defaults to "en", can switch to "si", and restores cleanly to "en"
    const docLogin = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/login")
      .send({
        identifier: "doctor@hervoice.lk",
        password: "HerVoiceDoc!2026",
      });
    expect(docLogin.status).toBe(200);
    expect(docLogin.body.doctorProfile.languageCode).toBe("en");
    const docCookies = extractCookies(docLogin.headers["set-cookie"]);

    const docToSi = await request(app.getHttpServer())
      .patch("/api/v1/doctors/me/preferences")
      .set("Cookie", docCookies.cookieHeader)
      .set("X-CSRF-Token", docCookies.csrfToken)
      .send({ preferredLanguage: "si" });
    expect(docToSi.status).toBe(200);
    expect(docToSi.body.preferredLanguage).toBe("SINHALA");
    expect(docToSi.body.languageCode).toBe("si");

    const docRestoreEn = await request(app.getHttpServer())
      .patch("/api/v1/doctors/me/preferences")
      .set("Cookie", docCookies.cookieHeader)
      .set("X-CSRF-Token", docCookies.csrfToken)
      .send({ preferredLanguage: "en" });
    expect(docRestoreEn.status).toBe(200);
    expect(docRestoreEn.body.preferredLanguage).toBe("ENGLISH");
    expect(docRestoreEn.body.languageCode).toBe("en");
  });
});
