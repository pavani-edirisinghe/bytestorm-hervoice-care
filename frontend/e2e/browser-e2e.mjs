import { spawn } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const require = createRequire(import.meta.url);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIR = path.resolve(__dirname, "..");
const ROOT_DIR = path.resolve(FRONTEND_DIR, "..");
const MOBILE_DIR = path.resolve(ROOT_DIR, "mobile");
const BACKEND_DIR = path.resolve(ROOT_DIR, "backend");

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const API_URL = "http://localhost:4000/api/v1";
const APP_URL = "http://localhost:5173";
const MOBILE_URL = "http://localhost:5174";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

async function waitForHttp(url, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function startProcess(command, args, cwd, label) {
  const child = spawn(command, args, {
    cwd,
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env },
  });
  child.stdout?.on("data", (chunk) => {
    const line = String(chunk).trim();
    if (line && process.env.E2E_VERBOSE === "1") {
      console.log(`[${label}] ${line}`);
    }
  });
  child.stderr?.on("data", (chunk) => {
    const line = String(chunk).trim();
    if (line && process.env.E2E_VERBOSE === "1") {
      console.error(`[${label}:err] ${line}`);
    }
  });
  return child;
}

async function killTree(child) {
  if (!child || !child.pid) return;
  await new Promise((resolve) => {
    const killer = spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
      shell: true,
      stdio: "ignore",
    });
    killer.on("exit", () => resolve());
    killer.on("error", () => resolve());
  });
}

async function checkNoHorizontalOverflow(page, label) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  assert(
    metrics.scrollWidth <= metrics.clientWidth + 2,
    `${label}: horizontal overflow detected (${metrics.scrollWidth} > ${metrics.clientWidth})`,
  );
}

async function resetDatabaseState(onboardedEmail) {
  const envPath = path.join(BACKEND_DIR, ".env");
  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
      }
    }
  }
  const prismaClientPath = require.resolve("@prisma/client", {
    paths: [BACKEND_DIR, ROOT_DIR],
  });
  const { PrismaClient } = require(prismaClientPath);
  const prisma = new PrismaClient();
  try {
    const appt = await prisma.appointment.findUnique({
      where: { visitCode: "HV-042" },
    });
    if (appt) {
      await prisma.appointment.update({
        where: { id: appt.id },
        data: {
          status: "CHECKED_IN",
          consultationStartedAt: null,
          consultationEndedAt: null,
        },
      });
      await prisma.sharingPermission.updateMany({
        where: { appointmentId: appt.id },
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
      await prisma.temporaryVisitGrant.deleteMany({
        where: { appointmentId: appt.id },
      });
      await prisma.privateMomentRequest.deleteMany({
        where: { appointmentId: appt.id },
      });
      await prisma.consultationMessage.deleteMany({
        where: { appointmentId: appt.id },
      });
      await prisma.examCommunicationEvent.deleteMany({
        where: { appointmentId: appt.id },
      });
      await prisma.showMeCheckResponse.deleteMany({
        where: { appointmentId: appt.id },
      });
      await prisma.showMeCheckSession.deleteMany({
        where: { appointmentId: appt.id },
      });
      await prisma.carePlanAndSummary.deleteMany({
        where: { appointmentId: appt.id },
      });
    }
    if (onboardedEmail) {
      await prisma.doctorInvitation.deleteMany({
        where: { email: onboardedEmail },
      });
      await prisma.user.deleteMany({
        where: { email: onboardedEmail },
      });
    }
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  let backendProc = null;
  let frontendProc = null;
  let mobileProc = null;
  let browser = null;

  const pageErrors = [];
  const stamp = Date.now();
  const onboardedEmail = `dr.e2e.${stamp}@kandy-clinic.lk`;
  const onboardedLicense = `SLMC-E2E-${String(stamp).slice(-4)}`;

  try {
    console.log("0. Resetting clean HV-042 state in PostgreSQL...");
    await resetDatabaseState("");

    console.log("1. Starting NestJS backend, Doctor/Admin Web (:5173), and Patient Mobile (:5174)...");
    backendProc = startProcess("npx", ["tsx", "src/main.ts"], BACKEND_DIR, "backend");
    frontendProc = startProcess(
      "npx",
      ["vite", "--port", "5173", "--strictPort"],
      FRONTEND_DIR,
      "frontend",
    );
    mobileProc = startProcess(
      "npx",
      ["vite", "--port", "5174", "--strictPort"],
      MOBILE_DIR,
      "mobile",
    );

    await waitForHttp(`${API_URL}/health`, 60000);
    await waitForHttp(APP_URL, 60000);
    await waitForHttp(MOBILE_URL, 60000);
    console.log("   Backend, Doctor/Admin Web, and Patient Mobile servers are ready.");

    browser = await chromium.launch({
      executablePath: CHROME_PATH,
      headless: true,
    });

    const adminContext = await browser.newContext({
      viewport: { width: 1280, height: 832 },
    });
    const doctorContext = await browser.newContext({
      viewport: { width: 1280, height: 832 },
    });
    const patientContext = await browser.newContext({
      viewport: { width: 402, height: 874 },
    });

    const adminPage = await adminContext.newPage();
    const doctorPage = await doctorContext.newPage();
    const patientPage = await patientContext.newPage();

    for (const [name, p] of [
      ["admin", adminPage],
      ["doctor", doctorPage],
      ["patient", patientPage],
    ]) {
      p.on("pageerror", (err) => pageErrors.push(`${name}: ${err.message}`));
    }

    // ------------------------------------------------------------------
    // STEP A: Unauthenticated gate & Clinic Admin Sign In + Multilingual
    // ------------------------------------------------------------------
    console.log("2. Testing Admin Auth Gate, Sign In & Multilingual Switch...");
    await adminPage.goto(`${APP_URL}/admin`, { waitUntil: "networkidle" });
    await adminPage.waitForURL("**/admin/sign-in");

    await adminPage.getByRole("button", { name: "සිංහල" }).click();
    await adminPage.getByText("සායන පරිපාලක පිවිසුම").waitFor();
    await adminPage.getByRole("button", { name: "தமிழ்" }).click();
    await adminPage.getByText("மருத்துவமனை நிர்வாகி உள்நுழைவு").waitFor();
    await adminPage.getByRole("button", { name: "English" }).click();
    await adminPage.getByText("Clinic Administrator Sign In").waitFor();

    await adminPage.fill("#admin-email", "admin@kandy-clinic.lk");
    await adminPage.fill("#admin-password", "ClinicAdmin!2026");
    await adminPage.getByRole("button", { name: "Sign in as Clinic Admin" }).click();
    await adminPage.waitForURL("**/admin");
    await adminPage.getByText("Kandy Teaching Clinic Administration").waitFor();
    await checkNoHorizontalOverflow(adminPage, "Admin Desktop (1280x832)");

    // Also test mobile 402x874 Admin layout
    await adminPage.setViewportSize({ width: 402, height: 874 });
    await checkNoHorizontalOverflow(adminPage, "Admin Mobile (402x874)");
    await adminPage.setViewportSize({ width: 1280, height: 832 });

    // ------------------------------------------------------------------
    // STEP B: Admin invites verified doctor & inspects Dev Email Testing
    // ------------------------------------------------------------------
    console.log("3. Admin inviting new verified doctor & opening Dev Email Testing...");
    await adminPage.fill("#invite-fullname", "Dr. E2E Verified Clinician");
    await adminPage.fill("#invite-email", onboardedEmail);
    await adminPage.fill("#invite-license", onboardedLicense);
    await adminPage.fill("#invite-specialty", "Obstetrics & Gynecology");
    await adminPage.check("#invite-identity-verified");
    await adminPage.getByRole("button", { name: "Send single-use invitation" }).click();
    await adminPage.getByText(new RegExp(`Invitation sent to ${onboardedEmail}`)).waitFor();

    await adminPage.getByRole("button", { name: /Invitations/i }).click();
    await adminPage.getByText(onboardedEmail).first().waitFor();

    await adminPage.getByRole("button", { name: /Dev Email Testing/i }).click();
    await adminPage.getByText(`To: ${onboardedEmail}`).waitFor();
    const activationHref = await adminPage
      .locator(`a:has-text("Open activation page")`)
      .first()
      .getAttribute("href");
    assert(activationHref && activationHref.includes("/doctor/accept-invite?token="), "Activation URL missing in dev mailbox");

    // ------------------------------------------------------------------
    // STEP C: New Doctor opens link, verifies license, activates, signs in
    // ------------------------------------------------------------------
    console.log("4. New Doctor activating account & signing in via /doctor/sign-in...");
    await doctorPage.goto(activationHref, { waitUntil: "networkidle" });
    await doctorPage.getByText("Verified Clinic Invitation").waitFor();
    await doctorPage.getByText("Dr. E2E Verified Clinician").waitFor();
    await checkNoHorizontalOverflow(doctorPage, "Doctor Accept Invite (1280x832)");

    await doctorPage.fill("#accept-license", onboardedLicense);
    await doctorPage.fill("#accept-password", "NewDoctorPass123");
    await doctorPage.fill("#accept-password-confirm", "NewDoctorPass123");
    await doctorPage.check("#accept-confirm-identity");
    await doctorPage.getByRole("button", { name: /Verify identity & activate account/i }).click();
    await doctorPage.getByText("Clinician account activated").waitFor();

    await doctorPage.getByRole("button", { name: "Continue to Doctor Sign In" }).click();
    await doctorPage.waitForURL("**/doctor/sign-in**");
    await doctorPage.fill("#doctor-password", "NewDoctorPass123");
    await doctorPage.getByRole("button", { name: "Sign in" }).click();
    await doctorPage.waitForURL("**/doctor");
    await doctorPage.getByText("Kandy Teaching Clinic").first().waitFor();

    // Verify RBAC: Doctor cannot open /admin -> redirected to /admin/sign-in
    await doctorPage.goto(`${APP_URL}/admin`, { waitUntil: "networkidle" });
    await doctorPage.waitForURL("**/admin/sign-in");

    // Admin suspends newly onboarded doctor cleanly, then switch doctorPage to Dr. Maya Silva
    await adminPage.getByRole("button", { name: /Clinic Doctors/i }).click();
    await adminPage.getByText("Dr. E2E Verified Clinician").waitFor();
    const suspendTargetCard = adminPage
      .locator("section div.rounded-\\[14px\\]", { hasText: onboardedEmail })
      .first();
    await suspendTargetCard.getByRole("button", { name: "Suspend membership" }).click();
    await adminPage.getByText("Clinician membership updated.").waitFor();

    // Suspended doctor login must be rejected
    await doctorPage.goto(`${APP_URL}/doctor/sign-in`, { waitUntil: "networkidle" });
    await doctorPage.fill("#doctor-email", onboardedEmail);
    await doctorPage.fill("#doctor-password", "NewDoctorPass123");
    await doctorPage.getByRole("button", { name: "Sign in" }).click();
    await doctorPage.getByRole("alert").waitFor();

    // Sign in as Dr. Maya Silva (assigned clinician for HV-042 Anjali Perera)
    await doctorPage.fill("#doctor-email", "doctor@hervoice.lk");
    await doctorPage.fill("#doctor-password", "HerVoiceDoc!2026");
    await doctorPage.getByRole("button", { name: "Sign in" }).click();
    await doctorPage.waitForURL("**/doctor");
    await checkNoHorizontalOverflow(doctorPage, "Doctor Dashboard (1280x832)");

    // ------------------------------------------------------------------
    // STEP D: Cross-clinic Admin isolation check via authenticated browser context
    // ------------------------------------------------------------------
    console.log("5. Verifying cross-clinic isolation across Kandy & Colombo admins...");
    const crossStatus = await adminContext.request.post(`${API_URL}/auth/admin/login`, {
      data: { identifier: "admin@kandy-clinic.lk", password: "ClinicAdmin!2026" },
    });
    assert(crossStatus.ok(), "Kandy admin context ok");
    const colomboContext = await browser.newContext();
    const colomboLogin = await colomboContext.request.post(`${API_URL}/auth/admin/login`, {
      data: { identifier: "admin@colombo-clinic.lk", password: "ColomboAdmin!2026" },
    });
    assert(colomboLogin.ok(), "Colombo admin login ok");
    const colomboMe = await colomboLogin.json();
    const doctorsOfKandy = await adminContext.request.get(`${API_URL}/admin/doctors`);
    const kandyDocsJson = await doctorsOfKandy.json();
    const kandyMembershipId = kandyDocsJson.doctors[0].membershipId;

    const crossSuspend = await colomboContext.request.patch(
      `${API_URL}/admin/doctors/${kandyMembershipId}/status`,
      {
        headers: { "X-CSRF-Token": colomboMe.csrfToken },
        data: { isActive: false },
      },
    );
    assert(crossSuspend.status() === 403, `Expected 403 cross-clinic block, got ${crossSuspend.status()}`);
    await colomboContext.close();

    // ------------------------------------------------------------------
    // STEP E: Patient Mobile 402x874 login, Health Card, Sharing & QR Pass
    // ------------------------------------------------------------------
    console.log("6. Testing Patient Mobile (402x874) Entry, Health Card, Sharing & QR Pass...");
    await patientPage.goto(`${MOBILE_URL}/`, { waitUntil: "networkidle" });
    await patientPage.waitForURL("**/patient/welcome");
    await patientPage.goto(`${MOBILE_URL}/admin`, { waitUntil: "networkidle" });
    await patientPage.waitForURL("**/patient/welcome");

    await patientPage.goto(`${MOBILE_URL}/patient/auth?tab=signin`, { waitUntil: "networkidle" });
    await checkNoHorizontalOverflow(patientPage, "Patient Sign In (402x874)");
    await patientPage.fill('input[type="email"]', "anjali@example.com");
    await patientPage.fill('input[type="password"]', "AnjaliCare!2026");
    await patientPage.locator('button[type="submit"]').click();
    await patientPage.waitForURL("**/patient/dashboard");
    await checkNoHorizontalOverflow(patientPage, "Patient Dashboard (402x874)");

    // Update Health Card visit reason & verify reload persistence
    await patientPage.goto(`${MOBILE_URL}/patient/health-card`, { waitUntil: "networkidle" });
    const reasonText = `Lower abdominal cramping (E2E ${String(stamp).slice(-4)})`;
    await patientPage.getByRole("button", { name: /Symptoms/i }).first().click();
    const visitReasonField = patientPage
      .locator('input[placeholder*="Stomach pain"]')
      .first();
    await visitReasonField.fill(reasonText);
    await patientPage.getByText("Saved securely").waitFor({ timeout: 10000 });
    await patientPage.getByRole("button", { name: "Done" }).click();
    await patientPage.reload({ waitUntil: "networkidle" });
    await patientPage.getByRole("button", { name: /Symptoms/i }).first().click();
    const persistedVal = await patientPage
      .locator('input[placeholder*="Stomach pain"]')
      .first()
      .inputValue();
    assert(persistedVal === reasonText, `Expected persisted visitReason "${reasonText}", got "${persistedVal}"`);
    await patientPage.getByRole("button", { name: "Done" }).click();

    // Sharing Permissions & Visit Pass QR
    await patientPage.goto(`${MOBILE_URL}/patient/share`, { waitUntil: "networkidle" });
    await checkNoHorizontalOverflow(patientPage, "Patient Share (402x874)");
    // Ensure Basics & Symptoms switches are ON
    const switches = patientPage.locator('button[role="switch"]');
    const switchCount = await switches.count();
    for (let i = 0; i < Math.min(2, switchCount); i++) {
      const checked = await switches.nth(i).getAttribute("aria-checked");
      if (checked !== "true") {
        await switches.nth(i).click();
      }
    }
    await patientPage.getByRole("button", { name: /Create Visit Pass/i }).click();
    await patientPage.waitForURL("**/patient/visit-pass");
    const qrPayloadText = await patientPage.locator("p.font-mono").first().textContent();
    assert(qrPayloadText && qrPayloadText.includes(`${APP_URL}/doctor/scan-code?t=`), "Doctor Web QR payload missing");

    // ------------------------------------------------------------------
    // STEP F: Doctor scans/redeems QR Pass & views Patient-Approved Summary
    // ------------------------------------------------------------------
    console.log("7. Doctor redeeming QR Visit Pass & viewing Approved Summary...");
    await doctorPage.goto(`${APP_URL}/doctor/scan-code`, { waitUntil: "networkidle" });
    await doctorPage.fill("#scan-visit-code", qrPayloadText.trim());
    await doctorPage.getByRole("button", { name: /Verify & open Visit Pass/i }).click();
    await doctorPage.getByRole("button", { name: /Open approved summary/i }).click();
    await doctorPage.waitForURL("**/doctor/approved-summary");
    await doctorPage.getByText("Anjali Perera").first().waitFor();
    await doctorPage.getByText(reasonText).waitFor();
    const approvedHtml = await doctorPage.content();
    assert(!approvedHtml.includes("Prefer female doctor present"), "Private notes leaked into Approved Summary!");

    // ------------------------------------------------------------------
    // STEP G: Private Moment, Messaging + Visual Cards, Show-Me, Care Plan, Close
    // ------------------------------------------------------------------
    console.log("8. Testing Private Moment, 2-way Messaging, Visual Cards, Show-Me, Care Plan & Closure...");
    // Patient triggers Private Moment
    await patientPage.goto(`${MOBILE_URL}/patient/private-moment`, { waitUntil: "networkidle" });
    await patientPage.getByRole("button", { name: /Ask for a\s*private moment/i }).click();
    await doctorPage.waitForTimeout(1000);
    await doctorPage.goto(`${APP_URL}/doctor/private-moment`, { waitUntil: "networkidle" });
    await doctorPage.getByRole("button", { name: /Acknowledge/i }).first().click();

    // Two-way written messaging & visual card
    await patientPage.goto(`${MOBILE_URL}/patient/chat`, { waitUntil: "networkidle" });
    const patientMsg = `E2E patient question ${String(stamp).slice(-4)}`;
    await patientPage.locator("form input").first().fill(patientMsg);
    await patientPage.locator('form button[type="submit"]').click();
    await patientPage.getByText(patientMsg).waitFor();

    await doctorPage.goto(`${APP_URL}/doctor/consultation/HV-042`, { waitUntil: "networkidle" });
    await doctorPage.getByText(patientMsg).waitFor({ timeout: 10000 });

    const doctorReply = `E2E doctor guidance ${String(stamp).slice(-4)}`;
    await doctorPage.fill("#consultation-message-box", doctorReply);
    await doctorPage.locator('form button[type="submit"]').click();
    await doctorPage.getByText(doctorReply).waitFor();

    // Doctor sends visual card
    await doctorPage.goto(`${APP_URL}/doctor/visual-cards`, { waitUntil: "networkidle" });
    await doctorPage.locator("main div.grid button").first().click();
    await doctorPage.getByRole("button", { name: /Send to patient/i }).click();
    await doctorPage.getByText(/View in consultation|Sent/i).first().waitFor();

    await patientPage.getByText(doctorReply).waitFor({ timeout: 10000 });

    // Show-Me Check
    await doctorPage.goto(`${APP_URL}/doctor/show-me-check`, { waitUntil: "networkidle" });
    const startShowMeBtn = doctorPage.getByRole("button", { name: /Send check/i });
    if ((await startShowMeBtn.count()) > 0) {
      await startShowMeBtn.first().click();
    }
    await patientPage.goto(`${MOBILE_URL}/patient/show-me`, { waitUntil: "networkidle" });
    await checkNoHorizontalOverflow(patientPage, "Patient Show-Me Check (402x874)");
    await patientPage.locator("button", { hasText: /Start|Check|Show-Me/i }).first().click();
    // Q1 correct option (first card) & Q2 correct option (first card)
    await patientPage.locator("div.space-y-3 button").first().click();
    await patientPage.waitForTimeout(300);
    await patientPage.locator("div.space-y-3 button").first().click();
    await patientPage.waitForTimeout(400);

    // Care Plan save & Patient Care Summary view
    await doctorPage.goto(`${APP_URL}/doctor/care-plan`, { waitUntil: "networkidle" });
    const findingsText = `E2E clinical findings ${String(stamp).slice(-4)}`;
    await doctorPage.locator("textarea").first().fill(findingsText);
    await doctorPage.getByRole("button", { name: /Send plan/i }).first().click();
    await doctorPage.getByRole("button", { name: /Summary and close/i }).waitFor({ timeout: 10000 });

    await patientPage.goto(`${MOBILE_URL}/patient/care-summary`, { waitUntil: "networkidle" });
    await checkNoHorizontalOverflow(patientPage, "Patient Care Summary (402x874)");
    await patientPage.getByText(findingsText).first().waitFor({ timeout: 10000 });

    // Close session & verify sharing revocation
    await doctorPage.goto(`${APP_URL}/doctor/summary-close`, { waitUntil: "networkidle" });
    await doctorPage.getByRole("button", { name: /Close session and revoke access/i }).click();
    await doctorPage.getByRole("button", { name: /Yes, close session/i }).click();
    await doctorPage.waitForURL("**/doctor/session-completed");

    // Re-check doctor approved summary denied after closure
    const doctorApptRes = await doctorContext.request.get(`${API_URL}/doctors/me/appointments`);
    const doctorAppts = await doctorApptRes.json();
    const list = Array.isArray(doctorAppts) ? doctorAppts : (doctorAppts.appointments ?? []);
    const hv042 = list.find((a) => a.visitCode === "HV-042");
    assert(hv042 && hv042.status === "COMPLETED", "Appointment status not COMPLETED after close");
    const postCloseSummary = await doctorContext.request.get(
      `${API_URL}/doctors/me/appointments/${hv042.id}/approved-summary`,
    );
    assert(postCloseSummary.status() === 403, `Expected 403 post-close summary, got ${postCloseSummary.status()}`);

    assert(pageErrors.length === 0, `Uncaught page errors:\n${pageErrors.join("\n")}`);
    console.log("ALL BROWSER E2E VERIFICATION STEPS PASSED SUCCESSFULLY!");
  } finally {
    if (browser) await browser.close();
    await killTree(mobileProc);
    await killTree(frontendProc);
    await killTree(backendProc);
    try {
      await resetDatabaseState(onboardedEmail);
    } catch {
      // Ignore cleanup error on abort
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
