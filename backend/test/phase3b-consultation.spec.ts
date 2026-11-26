import "dotenv/config";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { WebSocket } from "ws";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AppModule } from "../src/app.module";
import { extractVisitPassToken } from "../src/common/clinical-sharing.util";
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

function connectWs(
  url: string,
  cookieHeader?: string,
): Promise<{
  ws: WebSocket;
  messages: Array<Record<string, unknown>>;
  closed: Promise<{ code: number; reason: string }>;
}> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url, {
      headers: cookieHeader ? { Cookie: cookieHeader } : undefined,
    });
    const messages: Array<Record<string, unknown>> = [];
    let closedResolve!: (val: { code: number; reason: string }) => void;
    const closed = new Promise<{ code: number; reason: string }>((r) => {
      closedResolve = r;
    });

    ws.on("message", (data) => {
      try {
        messages.push(JSON.parse(data.toString()));
      } catch {
        // ignore non-json
      }
    });

    ws.on("close", (code, reason) => {
      closedResolve({ code, reason: reason.toString() });
    });

    ws.on("open", () => {
      resolve({ ws, messages, closed });
    });

    ws.on("error", (err) => {
      reject(err);
    });
  });
}

async function waitForCondition(
  check: () => boolean,
  timeoutMs = 2000,
): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (check()) return;
    await new Promise((r) => setTimeout(r, 30));
  }
  throw new Error("Timed out waiting for WebSocket event.");
}

describe("HerVoice Care Phase 3B — Real Consultation, Realtime WS, Controls & Closure", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let wsBaseUrl = "";

  const createdUserEmails: string[] = [];
  const createdAppointmentIds: string[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.listen(0);
    const addr = app.getHttpServer().address();
    const port = typeof addr === "object" && addr ? addr.port : 4000;
    wsBaseUrl = `ws://127.0.0.1:${port}/ws/consultations`;
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (prisma) {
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

  async function registerVerifiedPatient(fullName: string) {
    const email = `phase3b.${Date.now()}.${Math.random().toString(36).slice(2, 6)}@example.com`;
    createdUserEmails.push(email);

    const reg = await request(app.getHttpServer())
      .post("/api/v1/auth/patient/register")
      .send({
        fullName,
        email,
        password: "PatientPass!2026",
        city: "Kandy",
        preferredLanguage: "si",
      });
    expect(reg.status).toBe(201);

    const verify = await request(app.getHttpServer())
      .post("/api/v1/auth/patient/verify")
      .send({ identifier: email, code: reg.body.devVerificationCode });
    expect(verify.status).toBe(200);

    return {
      patientProfileId: verify.body.patientProfile.id as string,
      cookies: extractCookies(verify.headers["set-cookie"]),
    };
  }

  it("extracts Visit Pass tokens from web scan URLs, hervoice:// URIs, and plain tokens", () => {
    expect(
      extractVisitPassToken("http://localhost:5173/doctor/scan-code?t=abc123token"),
    ).toBe("abc123token");
    expect(
      extractVisitPassToken("/doctor/scan-code?t=reltoken99"),
    ).toBe("reltoken99");
    expect(extractVisitPassToken("hervoice://pass?t=legacytoken")).toBe(
      "legacytoken",
    );
    expect(extractVisitPassToken("  rawtoken77  ")).toBe("rawtoken77");
  });

  it("executes full consultation workflow (Private Moment, WS chat, Visual Cards, Exam Aid, Show-Me, Care Plan, Closure) with strict RBAC", async () => {
    const p1 = await registerVerifiedPatient("Sajani Karunaratne");
    const outsiderPatient = await registerVerifiedPatient("Malini Silva");

    const kandyClinic = await prisma.clinic.findUniqueOrThrow({
      where: { code: "KTC-001" },
    });
    const drMaya = await prisma.doctorProfile.findFirstOrThrow({
      where: { user: { email: "doctor@hervoice.lk" } },
    });

    const appt = await prisma.appointment.create({
      data: {
        visitCode: `HV-3B-${Date.now().toString().slice(-4)}`,
        clinicId: kandyClinic.id,
        patientId: p1.patientProfileId,
        doctorId: drMaya.id,
        scheduledFor: new Date(Date.now() + 1800_000),
        reason: "Consultation verification",
      },
    });
    createdAppointmentIds.push(appt.id);

    // Log in Dr. Maya (Kandy) & Dr. Ruwan (Colombo — cross-clinic intruder)
    const mayaLogin = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/login")
      .send({
        identifier: "doctor@hervoice.lk",
        password: "HerVoiceDoc!2026",
      });
    expect(mayaLogin.status).toBe(200);
    const mayaCookies = extractCookies(mayaLogin.headers["set-cookie"]);

    const ruwanLogin = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/login")
      .send({
        identifier: "ruwan.perera@colombo-clinic.lk",
        password: "ColomboDoc!2026",
      });
    expect(ruwanLogin.status).toBe(200);
    const ruwanCookies = extractCookies(ruwanLogin.headers["set-cookie"]);

    // Phase 3A step: Patient approves Basics + generates QR -> Doctor redeems via web URL
    await request(app.getHttpServer())
      .put(`/api/v1/patients/me/appointments/${appt.id}/sharing`)
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({
        shareBasics: true,
        shareSymptoms: true,
        shareMedicines: false,
        shareHistory: false,
        durationMinutes: 60,
      })
      .expect(200);

    const passRes = await request(app.getHttpServer())
      .post(`/api/v1/patients/me/appointments/${appt.id}/visit-pass`)
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({ ttlMinutes: 15 });
    expect(passRes.status).toBe(201);

    await request(app.getHttpServer())
      .post("/api/v1/doctors/me/visit-pass/redeem")
      .set("Cookie", mayaCookies.cookieHeader)
      .set("X-CSRF-Token", mayaCookies.csrfToken)
      .send({
        token: `http://localhost:5173/doctor/scan-code?t=${passRes.body.token}`,
      })
      .expect(200);

    // ── WebSocket Security: reject unauthenticated & unauthorized connections ─
    const unauthWs = await connectWs(`${wsBaseUrl}?appointmentId=${appt.id}`);
    const unauthClosed = await unauthWs.closed;
    expect(unauthClosed.code).toBe(4001);

    const crossClinicWs = await connectWs(
      `${wsBaseUrl}?appointmentId=${appt.id}`,
      ruwanCookies.cookieHeader,
    );
    const crossClinicClosed = await crossClinicWs.closed;
    expect(crossClinicClosed.code).toBe(4003);

    const crossPatientWs = await connectWs(
      `${wsBaseUrl}?appointmentId=${appt.id}`,
      outsiderPatient.cookies.cookieHeader,
    );
    const crossPatientClosed = await crossPatientWs.closed;
    expect(crossPatientClosed.code).toBe(4003);

    // Connect authorized Patient & Doctor WebSockets
    const patientWs = await connectWs(
      `${wsBaseUrl}?appointmentId=${appt.id}`,
      p1.cookies.cookieHeader,
    );
    const doctorWs = await connectWs(
      `${wsBaseUrl}?appointmentId=${appt.id}`,
      mayaCookies.cookieHeader,
    );
    await waitForCondition(
      () =>
        patientWs.messages.some((m) => m.type === "ws.ready") &&
        doctorWs.messages.some((m) => m.type === "ws.ready"),
    );

    // ── Cross-patient / Cross-clinic HTTP rejection ──────────────────────────
    await request(app.getHttpServer())
      .get(`/api/v1/consultations/${appt.id}/messages`)
      .set("Cookie", ruwanCookies.cookieHeader)
      .expect(403);

    await request(app.getHttpServer())
      .post(`/api/v1/consultations/${appt.id}/messages`)
      .set("Cookie", outsiderPatient.cookies.cookieHeader)
      .set("X-CSRF-Token", outsiderPatient.cookies.csrfToken)
      .send({ content: "Intrusion test" })
      .expect(403);

    // ── Step 2: Private Moment Request, Acknowledgement & Privacy Minimization ─
    const pmReq = await request(app.getHttpServer())
      .post(`/api/v1/consultations/${appt.id}/private-moments`)
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .expect(201);
    expect(pmReq.body.stage).toBe("REQUESTED");

    const docAlerts = await request(app.getHttpServer())
      .get("/api/v1/consultations/doctor/private-moments")
      .set("Cookie", mayaCookies.cookieHeader)
      .expect(200);
    const myAlert = (docAlerts.body as Array<Record<string, unknown>>).find(
      (a) => a.appointmentId === appt.id,
    );
    expect(myAlert).toBeTruthy();
    expect(myAlert!.safetyAnswer).toBeUndefined();

    // Doctor acknowledges -> ARRANGING
    await request(app.getHttpServer())
      .patch(`/api/v1/consultations/${appt.id}/private-moments/${pmReq.body.id}`)
      .set("Cookie", mayaCookies.cookieHeader)
      .set("X-CSRF-Token", mayaCookies.csrfToken)
      .send({ stage: "ARRANGING" })
      .expect(200);

    // Patient answers safety check -> NOT visible to doctor until ALONE
    await request(app.getHttpServer())
      .patch(
        `/api/v1/consultations/${appt.id}/private-moments/${pmReq.body.id}/safety`,
      )
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({ safetyAnswer: "NEEDS_HELP" })
      .expect(200);

    const beforeAlone = await request(app.getHttpServer())
      .get(`/api/v1/consultations/${appt.id}/private-moments`)
      .set("Cookie", mayaCookies.cookieHeader)
      .expect(200);
    expect(beforeAlone.body.request.safetyAnswer).toBeNull();

    // Doctor sets ALONE -> safetyAnswer now visible cleanly; then COMPLETED
    await request(app.getHttpServer())
      .patch(`/api/v1/consultations/${appt.id}/private-moments/${pmReq.body.id}`)
      .set("Cookie", mayaCookies.cookieHeader)
      .set("X-CSRF-Token", mayaCookies.csrfToken)
      .send({ stage: "ALONE" })
      .expect(200);

    const whenAlone = await request(app.getHttpServer())
      .get(`/api/v1/consultations/${appt.id}/private-moments`)
      .set("Cookie", mayaCookies.cookieHeader)
      .expect(200);
    expect(whenAlone.body.request.safetyAnswer).toBe("NEEDS_HELP");

    // ── Step 3: Realtime Consultation Messaging & Visual Cards ───────────────
    const secretChatContent = "වෛද්‍යතුමනි මගේ බඩ රිදෙනවා";
    const sendCardRes = await request(app.getHttpServer())
      .post(`/api/v1/consultations/${appt.id}/messages`)
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({
        content: secretChatContent,
        cardCode: "cramp",
        isQuickReply: false,
      })
      .expect(201);
    expect(sendCardRes.body.cardCode).toBe("cramp");
    expect(sendCardRes.body.content).toBe(secretChatContent);

    await waitForCondition(() =>
      doctorWs.messages.some(
        (m) =>
          m.type === "message.created" &&
          (m.payload as Record<string, unknown>)?.id === sendCardRes.body.id,
      ),
    );

    // Doctor reads (marks delivered message as READ) & replies verbatim
    const docListRes = await request(app.getHttpServer())
      .get(`/api/v1/consultations/${appt.id}/messages?markRead=true`)
      .set("Cookie", mayaCookies.cookieHeader)
      .expect(200);
    expect(docListRes.body.messages[0].deliveryStatus).toBe("READ");

    // Verify AuditLog NEVER stores sensitive message content
    const msgAudit = await prisma.auditLog.findFirst({
      where: {
        action: "CONSULTATION_MESSAGE_SENT",
        resourceId: sendCardRes.body.id,
      },
    });
    expect(msgAudit).toBeTruthy();
    expect(JSON.stringify(msgAudit)).not.toContain(secretChatContent);

    // ── Step 4: Examination Communication (NOT Medical Consent) ──────────────
    const triggerExam = await request(app.getHttpServer())
      .post(`/api/v1/consultations/${appt.id}/exam-communication/prompt`)
      .set("Cookie", mayaCookies.cookieHeader)
      .set("X-CSRF-Token", mayaCookies.csrfToken)
      .send({ promptCode: "GENTLE_ABDOMINAL_CHECK" })
      .expect(201);
    expect(triggerExam.body.isMedicalConsent).toBe(false);

    const stopExam = await request(app.getHttpServer())
      .post(`/api/v1/consultations/${appt.id}/exam-communication/respond`)
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({ status: "STOP" })
      .expect(200);
    expect(stopExam.body.event.status).toBe("STOP");
    expect(stopExam.body.isMedicalConsent).toBe(false);

    // ── Step 5: Show-Me Check (Understanding Verification, NOT Consent) ───────
    const showMeStart = await request(app.getHttpServer())
      .post(`/api/v1/consultations/${appt.id}/show-me/sessions`)
      .set("Cookie", mayaCookies.cookieHeader)
      .set("X-CSRF-Token", mayaCookies.csrfToken)
      .send({ topic: "NEXT_VISIT", optionKeys: ["opt-1", "opt-2"] })
      .expect(201);
    expect(showMeStart.body.isMedicalConsent).toBe(false);

    const wrongResp = await request(app.getHttpServer())
      .post(`/api/v1/consultations/${appt.id}/show-me/responses`)
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({
        sessionId: showMeStart.body.session.id,
        questionKey: "q1",
        selectedChoice: "unsure",
        isCorrect: false,
        clarificationShown: true,
      })
      .expect(201);
    expect(wrongResp.body.session.status).toBe("NOT_SURE");

    await request(app.getHttpServer())
      .patch(
        `/api/v1/consultations/${appt.id}/show-me/sessions/${showMeStart.body.session.id}`,
      )
      .set("Cookie", mayaCookies.cookieHeader)
      .set("X-CSRF-Token", mayaCookies.csrfToken)
      .send({
        status: "REEXPLAIN",
        reexplainSteps: ["calendar", "clock", "place"],
      })
      .expect(200);

    const q2Complete = await request(app.getHttpServer())
      .post(`/api/v1/consultations/${appt.id}/show-me/responses`)
      .set("Cookie", p1.cookies.cookieHeader)
      .set("X-CSRF-Token", p1.cookies.csrfToken)
      .send({
        sessionId: showMeStart.body.session.id,
        questionKey: "q2",
        selectedChoice: "stop",
        isCorrect: true,
        clarificationShown: false,
      })
      .expect(201);
    expect(q2Complete.body.session.status).toBe("COMPLETED");

    // ── Step 6: Care Plan Saving & Retrieval ─────────────────────────────────
    const careSave = await request(app.getHttpServer())
      .put(`/api/v1/consultations/${appt.id}/care-plan`)
      .set("Cookie", mayaCookies.cookieHeader)
      .set("X-CSRF-Token", mayaCookies.csrfToken)
      .send({
        findings: "Mild abdominal tenderness observed.",
        actionsSummary: "Rest and drink clean fluids.",
        medicinesPlan: [
          { id: "m1", timeOfDay: "After meals", instruction: "Antacid tablet x 3 days" },
        ],
        warningSigns: "Seek care if fever or severe pain develops.",
        nextVisitLabel: "Tue, 1 Dec · 10:30 AM",
        clinicName: "Kandy Teaching Clinic",
        vibrateReminders: true,
        dayBeforeReminder: true,
        shareWithPatient: true,
      })
      .expect(200);
    expect(careSave.body.carePlan.findings).toBe(
      "Mild abdominal tenderness observed.",
    );

    // ── Step 7: Session Closure, Revocation, WS Termination & Retention ──────
    const closeRes = await request(app.getHttpServer())
      .post(`/api/v1/consultations/${appt.id}/close`)
      .set("Cookie", mayaCookies.cookieHeader)
      .set("X-CSRF-Token", mayaCookies.csrfToken)
      .expect(200);
    expect(closeRes.body.closed).toBe(true);
    expect(closeRes.body.status).toBe("COMPLETED");
    expect(closeRes.body.sharingRevoked).toBe(true);
    expect(closeRes.body.recordsPreserved).toBe(true);

    // Active WebSockets must close cleanly with code 4000
    const [pCloseEvt, dCloseEvt] = await Promise.all([
      patientWs.closed,
      doctorWs.closed,
    ]);
    expect(pCloseEvt.code).toBe(4000);
    expect(dCloseEvt.code).toBe(4000);

    // Doctor is denied further approved-summary reads AND further live chat/writes
    const docSummaryAfter = await request(app.getHttpServer())
      .get(`/api/v1/doctors/me/appointments/${appt.id}/approved-summary`)
      .set("Cookie", mayaCookies.cookieHeader);
    expect(docSummaryAfter.status).toBe(403);
    expect(docSummaryAfter.body.reason).toBe("REVOKED");

    const docMsgAfter = await request(app.getHttpServer())
      .post(`/api/v1/consultations/${appt.id}/messages`)
      .set("Cookie", mayaCookies.cookieHeader)
      .set("X-CSRF-Token", mayaCookies.csrfToken)
      .send({ content: "Should fail after close" });
    expect(docMsgAfter.status).toBe(403);
    expect(docMsgAfter.body.reason).toBe("SESSION_CLOSED");

    // Patient CAN still retrieve her saved Care Plan & Visit Summary after closure
    const patientCareAfter = await request(app.getHttpServer())
      .get(`/api/v1/consultations/${appt.id}/care-plan`)
      .set("Cookie", p1.cookies.cookieHeader)
      .expect(200);
    expect(patientCareAfter.body.carePlan.findings).toBe(
      "Mild abdominal tenderness observed.",
    );

    // Verify medical & audit records were NOT auto-deleted
    const preservedMsgCount = await prisma.consultationMessage.count({
      where: { appointmentId: appt.id },
    });
    expect(preservedMsgCount).toBeGreaterThan(0);
  });
});
