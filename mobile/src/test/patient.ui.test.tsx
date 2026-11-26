import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildDoctorScanPassUrl } from "@hervoice/shared";
import { changeAppLanguage } from "../i18n/config";
import "../i18n/config";
import { LanguageSelectionPage, WelcomePage } from "../pages/patient/PatientWelcomeAndOnboardingPages";
import { PatientWorkflowProvider } from "../context/PatientWorkflowContext";

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    loading: false,
    user: null,
    patientProfile: null,
    sessionExpiredMessage: null,
    clearSessionExpiredMessage: vi.fn(),
    refreshSession: vi.fn(),
    loginPatient: vi.fn(),
    registerPatient: vi.fn(),
    verifyPatient: vi.fn(),
    logout: vi.fn(),
    setPatientProfileLocal: vi.fn(),
  }),
}));

describe("Patient Mobile UI & QR URL guarantees", () => {
  beforeEach(() => {
    changeAppLanguage("en", false);
    window.sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders Welcome screen directly and supports language switching across EN, SI, TA", () => {
    render(
      <MemoryRouter initialEntries={["/patient/welcome"]}>
        <PatientWorkflowProvider>
          <WelcomePage />
          <LanguageSelectionPage />
        </PatientWorkflowProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText(/Your voice,/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /සිංහල/ }));
    expect(screen.getByText(/ඔබේ හඬ,/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /தமிழ்/ }));
    expect(screen.getByText(/உங்கள் குரல்,/)).toBeInTheDocument();
  });

  it("builds QR Visit Pass URLs pointing to Doctor Web instead of Capacitor origin", () => {
    const url = buildDoctorScanPassUrl("http://localhost:5173", "tok_abc123");
    expect(url).toBe("http://localhost:5173/doctor/scan-code?t=tok_abc123");
    expect(url).not.toContain("capacitor://");
  });
});
