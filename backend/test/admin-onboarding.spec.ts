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

function extractTokenFromActivationUrl(url: string): string {
  const parsed = new URL(url);
  return parsed.searchParams.get("token") ?? "";
}

describe("Clinic Admin Portal, Isolated Onboarding & Doctor Activation", () => {
  let app: INestApplication;
  let prisma: PrismaService;

  const createdEmails: string[] = [];
  const createdLicenseNumbers: string[] = [];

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
    if (prisma) {
      if (createdEmails.length > 0) {
        await prisma.doctorInvitation.deleteMany({
          where: { email: { in: createdEmails } },
        });
        await prisma.user.deleteMany({
          where: { email: { in: createdEmails } },
        });
      }
      if (createdLicenseNumbers.length > 0) {
        await prisma.doctorProfile.deleteMany({
          where: { licenseNumber: { in: createdLicenseNumbers } },
        });
      }
    }
    if (app) {
      await app.close();
    }
  });

  it("blocks public self-registration for DOCTOR and CLINIC_ADMIN roles", async () => {
    const docEmail = `self.doc.${Date.now()}@example.com`;
    const adminEmail = `self.admin.${Date.now()}@example.com`;
    createdEmails.push(docEmail, adminEmail);

    const docRes = await request(app.getHttpServer())
      .post("/api/v1/auth/patient/register")
      .send({
        fullName: "Fake Doctor",
        email: docEmail,
        password: "Password123",
        role: "DOCTOR",
      });
    expect(docRes.status).toBe(400);

    const adminRes = await request(app.getHttpServer())
      .post("/api/v1/auth/patient/register")
      .send({
        fullName: "Fake Admin",
        email: adminEmail,
        password: "Password123",
        role: "CLINIC_ADMIN",
      });
    expect(adminRes.status).toBe(400);
  });

  it("completes clinic admin login, invitation email dispatch, license verification, activation, sign-in, and suspension", async () => {
    const kandyAdminLogin = await request(app.getHttpServer())
      .post("/api/v1/auth/admin/login")
      .send({
        identifier: "admin@kandy-clinic.lk",
        password: "ClinicAdmin!2026",
      });
    expect(kandyAdminLogin.status).toBe(200);
    expect(kandyAdminLogin.body.user.role).toBe("CLINIC_ADMIN");
    expect(kandyAdminLogin.body.adminProfile.clinic.code).toBe("KTC-001");

    const kandyAdmin = extractCookies(kandyAdminLogin.headers["set-cookie"]);

    // Non-admin doctor cannot access /admin endpoints
    const mayaLogin = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/login")
      .send({
        identifier: "doctor@hervoice.lk",
        password: "HerVoiceDoc!2026",
      });
    expect(mayaLogin.status).toBe(200);
    const maya = extractCookies(mayaLogin.headers["set-cookie"]);

    const forbiddenDocCall = await request(app.getHttpServer())
      .get("/api/v1/admin/clinic/overview")
      .set("Cookie", maya.cookieHeader);
    expect(forbiddenDocCall.status).toBe(403);

    // 1. Invite a verified doctor in Kandy Teaching Clinic
    const stamp = Date.now();
    const invitedEmail = `dr.onboarding.${stamp}@kandy-clinic.lk`;
    const licenseNumber = `SLMC-${String(stamp).slice(-6)}`;
    createdEmails.push(invitedEmail);
    createdLicenseNumbers.push(licenseNumber);

    const inviteRes = await request(app.getHttpServer())
      .post("/api/v1/admin/invitations")
      .set("Cookie", kandyAdmin.cookieHeader)
      .set("X-CSRF-Token", kandyAdmin.csrfToken)
      .send({
        fullName: "Dr. Ashani Fernando",
        email: invitedEmail,
        licenseNumber,
        specialty: "Obstetrics & Gynecology",
        roleInClinic: "CLINICIAN",
        identityVerifiedByAdmin: true,
        verificationNote: "Verified against SLMC registry",
      });
    expect(inviteRes.status).toBe(201);
    expect(inviteRes.body.status).toBe("PENDING");
    expect(inviteRes.body.clinicCode).toBe("KTC-001");
    expect(inviteRes.body.devInviteToken).toBeUndefined();
    const invitationId = inviteRes.body.invitationId as string;

    // Fetch rendered invitation email from dev testing outbox
    const mailboxRes1 = await request(app.getHttpServer())
      .get("/api/v1/admin/dev-emails")
      .set("Cookie", kandyAdmin.cookieHeader);
    expect(mailboxRes1.status).toBe(200);
    const firstMail = mailboxRes1.body.emails.find(
      (e: { toEmail: string }) => e.toEmail === invitedEmail,
    );
    expect(firstMail).toBeTruthy();
    const firstToken = extractTokenFromActivationUrl(firstMail.activationUrl);
    expect(firstToken.length).toBeGreaterThan(20);

    // 2. Resend rotates token & invalidates old token
    const resendRes = await request(app.getHttpServer())
      .post(`/api/v1/admin/invitations/${invitationId}/resend`)
      .set("Cookie", kandyAdmin.cookieHeader)
      .set("X-CSRF-Token", kandyAdmin.csrfToken);
    expect(resendRes.status).toBe(200);
    expect(resendRes.body.resendCount).toBe(1);

    const oldPreview = await request(app.getHttpServer()).get(
      `/api/v1/auth/doctor/invitation-preview?token=${encodeURIComponent(firstToken)}`,
    );
    expect(oldPreview.status).toBe(200);
    expect(oldPreview.body.valid).toBe(false);

    const mailboxRes2 = await request(app.getHttpServer())
      .get("/api/v1/admin/dev-emails")
      .set("Cookie", kandyAdmin.cookieHeader);
    const resentMail = mailboxRes2.body.emails.find(
      (e: { toEmail: string; isResend: boolean }) =>
        e.toEmail === invitedEmail && e.isResend,
    );
    expect(resentMail).toBeTruthy();
    const activeToken = extractTokenFromActivationUrl(resentMail.activationUrl);
    expect(activeToken).not.toBe(firstToken);

    // 3. Preview new token without exposing raw license number
    const previewRes = await request(app.getHttpServer()).get(
      `/api/v1/auth/doctor/invitation-preview?token=${encodeURIComponent(activeToken)}`,
    );
    expect(previewRes.status).toBe(200);
    expect(previewRes.body.valid).toBe(true);
    expect(previewRes.body.clinicName).toBe("Kandy Teaching Clinic");
    expect(JSON.stringify(previewRes.body)).not.toContain(licenseNumber);

    // 4. Reject mismatched license verification
    const wrongLicenseRes = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/accept-invite")
      .send({
        inviteToken: activeToken,
        licenseNumberConfirmation: "SLMC-WRONG",
        confirmIdentityAndClinic: true,
        password: "VerifiedDocPass!2026",
      });
    expect(wrongLicenseRes.status).toBe(403);

    // 5. Activate account with matching verified license + strong password
    const acceptRes = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/accept-invite")
      .send({
        inviteToken: activeToken,
        licenseNumberConfirmation: licenseNumber,
        confirmIdentityAndClinic: true,
        password: "VerifiedDocPass!2026",
      });
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.activated).toBe(true);
    expect(acceptRes.body.email).toBe(invitedEmail);
    expect(acceptRes.body.redirectTo).toBe("/doctor/sign-in");

    // 6. Single-use token replay must fail
    const replayRes = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/accept-invite")
      .send({
        inviteToken: activeToken,
        licenseNumberConfirmation: licenseNumber,
        confirmIdentityAndClinic: true,
        password: "AnotherPass!2026",
      });
    expect(replayRes.status).toBe(400);

    // 7. Doctor signs in through existing /auth/doctor/login
    const newDocLogin = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/login")
      .send({
        identifier: invitedEmail,
        password: "VerifiedDocPass!2026",
      });
    expect(newDocLogin.status).toBe(200);
    expect(newDocLogin.body.doctorProfile.clinics[0].code).toBe("KTC-001");
    const newDoc = extractCookies(newDocLogin.headers["set-cookie"]);

    // 8. Admin lists clinic doctors and suspends the newly onboarded doctor
    const docsRes = await request(app.getHttpServer())
      .get("/api/v1/admin/doctors")
      .set("Cookie", kandyAdmin.cookieHeader);
    expect(docsRes.status).toBe(200);
    const createdRow = docsRes.body.doctors.find(
      (d: { email: string }) => d.email === invitedEmail,
    );
    expect(createdRow).toBeTruthy();
    expect(createdRow.isActive).toBe(true);

    const suspendRes = await request(app.getHttpServer())
      .patch(`/api/v1/admin/doctors/${createdRow.membershipId}/status`)
      .set("Cookie", kandyAdmin.cookieHeader)
      .set("X-CSRF-Token", kandyAdmin.csrfToken)
      .send({ isActive: false });
    expect(suspendRes.status).toBe(200);
    expect(suspendRes.body.isActive).toBe(false);

    // Suspended doctor's session was revoked and login is blocked
    const afterSuspendMe = await request(app.getHttpServer())
      .get("/api/v1/auth/me")
      .set("Cookie", newDoc.cookieHeader);
    expect(afterSuspendMe.status).toBe(401);

    const blockedLogin = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/login")
      .send({
        identifier: invitedEmail,
        password: "VerifiedDocPass!2026",
      });
    expect(blockedLogin.status).toBe(403);

    // Reactivate allows sign-in again
    const reactivateRes = await request(app.getHttpServer())
      .patch(`/api/v1/admin/doctors/${createdRow.membershipId}/status`)
      .set("Cookie", kandyAdmin.cookieHeader)
      .set("X-CSRF-Token", kandyAdmin.csrfToken)
      .send({ isActive: true });
    expect(reactivateRes.status).toBe(200);
    expect(reactivateRes.body.isActive).toBe(true);

    const reLogin = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/login")
      .send({
        identifier: invitedEmail,
        password: "VerifiedDocPass!2026",
      });
    expect(reLogin.status).toBe(200);
  });

  it("enforces strict cross-clinic isolation and rejects revoked/expired invitations", async () => {
    const kandyLogin = await request(app.getHttpServer())
      .post("/api/v1/auth/admin/login")
      .send({
        identifier: "admin@kandy-clinic.lk",
        password: "ClinicAdmin!2026",
      });
    expect(kandyLogin.status).toBe(200);
    const kandyAdmin = extractCookies(kandyLogin.headers["set-cookie"]);
    const kandyClinicId = kandyLogin.body.adminProfile.clinic.id as string;

    const colomboLogin = await request(app.getHttpServer())
      .post("/api/v1/auth/admin/login")
      .send({
        identifier: "admin@colombo-clinic.lk",
        password: "ColomboAdmin!2026",
      });
    expect(colomboLogin.status).toBe(200);
    expect(colomboLogin.body.adminProfile.clinic.code).toBe("CNC-002");
    const colomboAdmin = extractCookies(colomboLogin.headers["set-cookie"]);

    // Colombo admin cannot invite a doctor into Kandy Clinic via /auth/doctor/invitations
    const crossInvite = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/invitations")
      .set("Cookie", colomboAdmin.cookieHeader)
      .set("X-CSRF-Token", colomboAdmin.csrfToken)
      .send({
        clinicId: kandyClinicId,
        fullName: "Cross Clinic Doctor",
        email: `cross.${Date.now()}@example.com`,
        licenseNumber: `SLMC-X${Date.now() % 10000}`,
        specialty: "General Practice",
        identityVerifiedByAdmin: true,
      });
    expect(crossInvite.status).toBe(403);

    // Kandy admin creates an invite to test cross-clinic management + revocation + expiry
    const stamp = Date.now();
    const revokeEmail = `dr.revoke.${stamp}@kandy-clinic.lk`;
    const revokeLicense = `SLMC-R${String(stamp).slice(-5)}`;
    createdEmails.push(revokeEmail);

    const kandyInv = await request(app.getHttpServer())
      .post("/api/v1/admin/invitations")
      .set("Cookie", kandyAdmin.cookieHeader)
      .set("X-CSRF-Token", kandyAdmin.csrfToken)
      .send({
        fullName: "Dr. Revoke Test",
        email: revokeEmail,
        licenseNumber: revokeLicense,
        specialty: "Family Medicine",
        identityVerifiedByAdmin: true,
      });
    expect(kandyInv.status).toBe(201);
    const invId = kandyInv.body.invitationId as string;

    // Colombo admin cannot revoke or resend Kandy's invitation
    const crossRevoke = await request(app.getHttpServer())
      .post(`/api/v1/admin/invitations/${invId}/revoke`)
      .set("Cookie", colomboAdmin.cookieHeader)
      .set("X-CSRF-Token", colomboAdmin.csrfToken);
    expect(crossRevoke.status).toBe(403);

    const crossResend = await request(app.getHttpServer())
      .post(`/api/v1/admin/invitations/${invId}/resend`)
      .set("Cookie", colomboAdmin.cookieHeader)
      .set("X-CSRF-Token", colomboAdmin.csrfToken);
    expect(crossResend.status).toBe(403);

    // Colombo admin cannot suspend Kandy's doctor membership
    const kandyDoctors = await request(app.getHttpServer())
      .get("/api/v1/admin/doctors")
      .set("Cookie", kandyAdmin.cookieHeader);
    const mayaMembershipId = kandyDoctors.body.doctors[0].membershipId as string;

    const crossSuspend = await request(app.getHttpServer())
      .patch(`/api/v1/admin/doctors/${mayaMembershipId}/status`)
      .set("Cookie", colomboAdmin.cookieHeader)
      .set("X-CSRF-Token", colomboAdmin.csrfToken)
      .send({ isActive: false });
    expect(crossSuspend.status).toBe(403);

    // Colombo dev mailbox never receives Kandy's invitation emails
    const colomboMail = await request(app.getHttpServer())
      .get("/api/v1/admin/dev-emails")
      .set("Cookie", colomboAdmin.cookieHeader);
    expect(
      colomboMail.body.emails.some(
        (m: { toEmail: string }) => m.toEmail === revokeEmail,
      ),
    ).toBe(false);

    // Extract token before Kandy admin revokes it
    const kandyMail = await request(app.getHttpServer())
      .get("/api/v1/admin/dev-emails")
      .set("Cookie", kandyAdmin.cookieHeader);
    const revMail = kandyMail.body.emails.find(
      (m: { toEmail: string }) => m.toEmail === revokeEmail,
    );
    const revToken = extractTokenFromActivationUrl(revMail.activationUrl);

    // Kandy revokes invitation -> preview & accept must reject
    const revokeOk = await request(app.getHttpServer())
      .post(`/api/v1/admin/invitations/${invId}/revoke`)
      .set("Cookie", kandyAdmin.cookieHeader)
      .set("X-CSRF-Token", kandyAdmin.csrfToken);
    expect(revokeOk.status).toBe(200);
    expect(revokeOk.body.status).toBe("REVOKED");

    const previewRevoked = await request(app.getHttpServer()).get(
      `/api/v1/auth/doctor/invitation-preview?token=${encodeURIComponent(revToken)}`,
    );
    expect(previewRevoked.body.valid).toBe(false);
    expect(previewRevoked.body.status).toBe("REVOKED");

    const acceptRevoked = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/accept-invite")
      .send({
        inviteToken: revToken,
        licenseNumberConfirmation: revokeLicense,
        confirmIdentityAndClinic: true,
        password: "RevokedPassword123",
      });
    expect(acceptRevoked.status).toBe(400);

    // Test expired invitation rejection
    const expEmail = `dr.expired.${stamp}@kandy-clinic.lk`;
    const expLicense = `SLMC-E${String(stamp).slice(-5)}`;
    createdEmails.push(expEmail);

    const expInv = await request(app.getHttpServer())
      .post("/api/v1/admin/invitations")
      .set("Cookie", kandyAdmin.cookieHeader)
      .set("X-CSRF-Token", kandyAdmin.csrfToken)
      .send({
        fullName: "Dr. Expired Test",
        email: expEmail,
        licenseNumber: expLicense,
        specialty: "Pediatrics",
        identityVerifiedByAdmin: true,
      });
    expect(expInv.status).toBe(201);

    const kandyMail2 = await request(app.getHttpServer())
      .get("/api/v1/admin/dev-emails")
      .set("Cookie", kandyAdmin.cookieHeader);
    const expMail = kandyMail2.body.emails.find(
      (m: { toEmail: string }) => m.toEmail === expEmail,
    );
    const expToken = extractTokenFromActivationUrl(expMail.activationUrl);

    await prisma.doctorInvitation.update({
      where: { id: expInv.body.invitationId as string },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });

    const previewExpired = await request(app.getHttpServer()).get(
      `/api/v1/auth/doctor/invitation-preview?token=${encodeURIComponent(expToken)}`,
    );
    expect(previewExpired.body.valid).toBe(false);
    expect(previewExpired.body.status).toBe("EXPIRED");

    const acceptExpired = await request(app.getHttpServer())
      .post("/api/v1/auth/doctor/accept-invite")
      .send({
        inviteToken: expToken,
        licenseNumberConfirmation: expLicense,
        confirmIdentityAndClinic: true,
        password: "ExpiredPassword123",
      });
    expect(acceptExpired.status).toBe(400);
  });
});
