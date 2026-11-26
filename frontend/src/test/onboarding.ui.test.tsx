import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { changeAppLanguage } from "../i18n/config";
import "../i18n/config";
import { ClinicAdminSignInPage } from "../pages/admin/ClinicAdminSignInPage";
import { DoctorAcceptInvitePage } from "../pages/doctor/DoctorAcceptInvitePage";
import { doctorAdminApi } from "../services/doctorAdminApi";

const mockLoginClinicAdmin = vi.fn();

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    loading: false,
    user: null,
    patientProfile: null,
    doctorProfile: null,
    adminProfile: null,
    sessionExpiredMessage: null,
    clearSessionExpiredMessage: vi.fn(),
    refreshSession: vi.fn(),
    loginPatient: vi.fn(),
    registerPatient: vi.fn(),
    verifyPatient: vi.fn(),
    loginDoctor: vi.fn(),
    loginClinicAdmin: mockLoginClinicAdmin,
    logout: vi.fn(),
    setPatientProfileLocal: vi.fn(),
    setDoctorProfileLocal: vi.fn(),
    setAdminProfileLocal: vi.fn(),
  }),
}));

describe("Clinic Admin & Doctor Onboarding UI", () => {
  beforeEach(() => {
    changeAppLanguage("en", false);
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders Clinic Admin Sign In in English, Sinhala, and Tamil and validates empty credentials", async () => {
    render(
      <MemoryRouter initialEntries={["/admin/sign-in"]}>
        <ClinicAdminSignInPage />
      </MemoryRouter>,
    );

    expect(screen.getByText("Clinic Administrator Sign In")).toBeInTheDocument();

    // Switch to Sinhala
    fireEvent.click(screen.getByRole("button", { name: "සිංහල" }));
    await waitFor(() => {
      expect(screen.getByText("සායන පරිපාලක පිවිසුම")).toBeInTheDocument();
    });

    // Switch to Tamil
    fireEvent.click(screen.getByRole("button", { name: "தமிழ்" }));
    await waitFor(() => {
      expect(screen.getByText("மருத்துவமனை நிர்வாகி உள்நுழைவு")).toBeInTheDocument();
    });

    // Switch back to English and submit without password
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    fireEvent.click(screen.getByRole("button", { name: "Sign in as Clinic Admin" }));

    expect(
      await screen.findByText("Enter your clinic administrator email and password."),
    ).toBeInTheDocument();
    expect(mockLoginClinicAdmin).not.toHaveBeenCalled();
  });

  it("shows revoked invitation notice clearly when token preview is REVOKED", async () => {
    const spy = vi
      .spyOn(doctorAdminApi, "previewDoctorInvitation")
      .mockResolvedValueOnce({
        valid: false,
        status: "REVOKED",
        clinicName: "Kandy Teaching Clinic",
        clinicCode: "KTC-001",
      });

    render(
      <MemoryRouter initialEntries={["/doctor/accept-invite?token=revoked-token-value"]}>
        <DoctorAcceptInvitePage />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Invitation cancelled")).toBeInTheDocument();
    expect(
      screen.getByText(
        "This clinic invitation has been revoked by the clinic administrator.",
      ),
    ).toBeInTheDocument();
    expect(spy).toHaveBeenCalledWith("revoked-token-value");
    spy.mockRestore();
  });

  it("validates identity confirmation checkbox and password policy on DoctorAcceptInvitePage", async () => {
    const spy = vi
      .spyOn(doctorAdminApi, "previewDoctorInvitation")
      .mockResolvedValueOnce({
        valid: true,
        status: "PENDING",
        clinicName: "Kandy Teaching Clinic",
        clinicCode: "KTC-001",
        clinicCity: "Kandy",
        fullName: "Dr. Tharushi Jayawardena",
        emailMasked: "ne***@hervoice.lk",
        specialty: "Obstetrics & Gynecology",
        roleInClinic: "CLINICIAN",
        expiresAt: new Date(Date.now() + 3600_000).toISOString(),
      });

    render(
      <MemoryRouter initialEntries={["/doctor/accept-invite?token=valid-sample-token-123456"]}>
        <DoctorAcceptInvitePage />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Dr. Tharushi Jayawardena")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Confirm medical license number"), {
      target: { value: "SLMC-95104" },
    });
    fireEvent.change(screen.getByLabelText("Create password"), {
      target: { value: "StrongPass123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "StrongPass123" },
    });

    // Submit without checking identity confirmation box
    fireEvent.click(
      screen.getByRole("button", { name: "Verify identity & activate account" }),
    );
    expect(
      await screen.findByText(
        "Confirm your identity and verified clinic assignment before activating.",
      ),
    ).toBeInTheDocument();

    spy.mockRestore();
  });
});
