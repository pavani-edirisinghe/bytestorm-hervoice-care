import { useRef } from "react";
import { Route, Routes } from "react-router-dom";
import { DoctorLayout } from "./components/doctor/DoctorLayout";
import { DisguisedNotesPage } from "./components/patient/PatientChrome";
import {
  DoctorWorkflowProvider,
  useDoctorWorkflow,
} from "./context/DoctorWorkflowContext";
import { PatientWorkflowProvider } from "./context/PatientWorkflowContext";
import { ApprovedSummaryPage } from "./pages/doctor/ApprovedSummaryPage";
import { CarePlanPage } from "./pages/doctor/CarePlanPage";
import {
  ConsultationPage,
  ConsultationWorkspacePage,
} from "./pages/doctor/ConsultationPage";
import { DoctorDashboardPage } from "./pages/doctor/DoctorDashboardPage";
import {
  DoctorHelpPage,
  DoctorSettingsPage,
} from "./pages/doctor/DoctorSettingsAndHelpPages";
import { DoctorSignInPage } from "./pages/doctor/DoctorSignInPage";
import {
  AppointmentPage,
  PatientsPage,
} from "./pages/doctor/DoctorSupportingPages";
import { ExamConsentPage } from "./pages/doctor/ExamConsentPage";
import { PrivateMomentPage } from "./pages/doctor/PrivateMomentPage";
import { SafetyCheckPage } from "./pages/doctor/SafetyCheckPage";
import { ScanCodePage } from "./pages/doctor/ScanCodePage";
import { SessionCompletedPage } from "./pages/doctor/SessionCompletedPage";
import { ShowMeCheckPage } from "./pages/doctor/ShowMeCheckPage";
import { SummaryClosePage } from "./pages/doctor/SummaryClosePage";
import { VisualCardsPage } from "./pages/doctor/VisualCardsPage";
import {
  CareSummaryPage,
  VisitCompletePage,
} from "./pages/patient/PatientAfterVisitPages";
import {
  DoctorPatientChatPage,
  PrivateMomentRequestPage,
  ShowMeCheckPage as PatientShowMeCheckPage,
} from "./pages/patient/PatientConsultationPages";
import {
  HealthCardPage,
  PatientDashboardPage,
  PatientSettingsPage,
} from "./pages/patient/PatientDashboardAndCardPages";
import {
  SharePermissionsPage,
  VisitPassPage,
} from "./pages/patient/PatientSharingPages";
import {
  AccessibilityPreferencesPage,
  LanguageSelectionPage,
  PatientAuthPage,
  WelcomePage,
} from "./pages/patient/PatientWelcomeAndOnboardingPages";

function DoctorWorkflowShell() {
  const {
    appointments,
    loadingAppointments,
    searchQuery,
    setSearchQuery,
    alert,
    acknowledgingAlert,
    acknowledgeAlert,
    resetDemoAlert,
    simulateNoAppointments,
  } = useDoctorWorkflow();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleFocusSearch = () => {
    searchInputRef.current?.focus();
    searchInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const dashboardElement = (
    <DoctorDashboardPage
      appointments={simulateNoAppointments ? [] : appointments}
      loading={loadingAppointments}
      searchQuery={searchQuery}
      onClearSearch={() => setSearchQuery("")}
      onFocusSearch={handleFocusSearch}
      alert={alert}
      acknowledgingAlert={acknowledgingAlert}
      onAcknowledgeAlert={acknowledgeAlert}
      onResetDemoAlert={resetDemoAlert}
    />
  );

  return (
    <Routes>
      <Route path="sign-in" element={<DoctorSignInPage />} />
      <Route
        path="*"
        element={
          <DoctorLayout
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchInputRef={searchInputRef}
            alert={alert}
            onAcknowledgeAlert={acknowledgeAlert}
          >
            <Routes>
              <Route index element={dashboardElement} />
              <Route path="scan-code" element={<ScanCodePage />} />
              <Route path="approved-summary" element={<ApprovedSummaryPage />} />
              <Route path="private-moment" element={<PrivateMomentPage />} />
              <Route path="safety-check" element={<SafetyCheckPage />} />
              <Route path="consultation/:id" element={<ConsultationPage />} />
              <Route path="workspace" element={<ConsultationWorkspacePage />} />
              <Route path="visual-cards" element={<VisualCardsPage />} />
              <Route path="exam-consent" element={<ExamConsentPage />} />
              <Route path="show-me" element={<ShowMeCheckPage />} />
              <Route path="care-plan" element={<CarePlanPage />} />
              <Route path="summary-close" element={<SummaryClosePage />} />
              <Route path="session-completed" element={<SessionCompletedPage />} />
              <Route path="settings" element={<DoctorSettingsPage />} />
              <Route path="help" element={<DoctorHelpPage />} />
              <Route path="appointments" element={<AppointmentPage />} />
              <Route path="patients" element={<PatientsPage />} />
              <Route path="*" element={dashboardElement} />
            </Routes>
          </DoctorLayout>
        }
      />
    </Routes>
  );
}

function DoctorApp() {
  return (
    <DoctorWorkflowProvider>
      <DoctorWorkflowShell />
    </DoctorWorkflowProvider>
  );
}

function PatientApp() {
  return (
    <PatientWorkflowProvider>
      <Routes>
        <Route index element={<WelcomePage />} />
        <Route path="welcome" element={<WelcomePage />} />
        <Route path="language" element={<LanguageSelectionPage />} />
        <Route path="accessibility" element={<AccessibilityPreferencesPage />} />
        <Route path="auth" element={<PatientAuthPage />} />
        <Route path="dashboard" element={<PatientDashboardPage />} />
        <Route path="health-card" element={<HealthCardPage />} />
        <Route path="share" element={<SharePermissionsPage />} />
        <Route path="visit-pass" element={<VisitPassPage />} />
        <Route path="private-moment" element={<PrivateMomentRequestPage />} />
        <Route path="consultation" element={<DoctorPatientChatPage />} />
        <Route path="show-me" element={<PatientShowMeCheckPage />} />
        <Route path="care-summary" element={<CareSummaryPage />} />
        <Route path="visit-complete" element={<VisitCompletePage />} />
        <Route path="settings" element={<PatientSettingsPage />} />
        <Route path="notes-disguise" element={<DisguisedNotesPage />} />
        <Route path="*" element={<WelcomePage />} />
      </Routes>
    </PatientWorkflowProvider>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/patient/*" element={<PatientApp />} />
      <Route path="/doctor/*" element={<DoctorApp />} />
      <Route path="*" element={<DoctorApp />} />
    </Routes>
  );
}

export default App;
