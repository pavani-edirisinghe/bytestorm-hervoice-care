import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AndroidCapacitorBridge } from "./components/patient/AndroidCapacitorBridge";
import { DisguisedNotesPage } from "./components/patient/PatientChrome";
import { AuthProvider, RequirePatientAuth } from "./context/AuthContext";
import { PatientWorkflowProvider } from "./context/PatientWorkflowContext";
import {
  CareSummaryPage,
  VisitCompletePage,
} from "./pages/patient/PatientAfterVisitPages";
import {
  DoctorPatientChatPage,
  PrivateMomentRequestPage,
  ShowMeCheckPage,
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

function PatientRoutes() {
  return (
    <PatientWorkflowProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/patient/welcome" replace />} />
        <Route path="/patient" element={<Navigate to="/patient/welcome" replace />} />
        <Route path="/patient/welcome" element={<WelcomePage />} />
        <Route path="/patient/language" element={<LanguageSelectionPage />} />
        <Route
          path="/patient/accessibility"
          element={<AccessibilityPreferencesPage />}
        />
        <Route path="/patient/auth" element={<PatientAuthPage />} />
        <Route
          path="/patient/dashboard"
          element={
            <RequirePatientAuth allowGuest>
              <PatientDashboardPage />
            </RequirePatientAuth>
          }
        />
        <Route
          path="/patient/health-card"
          element={
            <RequirePatientAuth allowGuest>
              <HealthCardPage />
            </RequirePatientAuth>
          }
        />
        <Route
          path="/patient/share"
          element={
            <RequirePatientAuth allowGuest>
              <SharePermissionsPage />
            </RequirePatientAuth>
          }
        />
        <Route
          path="/patient/visit-pass"
          element={
            <RequirePatientAuth allowGuest>
              <VisitPassPage />
            </RequirePatientAuth>
          }
        />
        <Route
          path="/patient/private-moment"
          element={
            <RequirePatientAuth allowGuest>
              <PrivateMomentRequestPage />
            </RequirePatientAuth>
          }
        />
        <Route
          path="/patient/chat"
          element={
            <RequirePatientAuth allowGuest>
              <DoctorPatientChatPage />
            </RequirePatientAuth>
          }
        />
        <Route
          path="/patient/show-me"
          element={
            <RequirePatientAuth allowGuest>
              <ShowMeCheckPage />
            </RequirePatientAuth>
          }
        />
        <Route
          path="/patient/care-summary"
          element={
            <RequirePatientAuth allowGuest>
              <CareSummaryPage />
            </RequirePatientAuth>
          }
        />
        <Route
          path="/patient/session-close"
          element={
            <RequirePatientAuth allowGuest>
              <VisitCompletePage />
            </RequirePatientAuth>
          }
        />
        <Route
          path="/patient/settings"
          element={
            <RequirePatientAuth allowGuest>
              <PatientSettingsPage />
            </RequirePatientAuth>
          }
        />
        <Route
          path="/patient/notes-disguise"
          element={
            <RequirePatientAuth allowGuest>
              <DisguisedNotesPage />
            </RequirePatientAuth>
          }
        />
        <Route path="*" element={<Navigate to="/patient/welcome" replace />} />
      </Routes>
    </PatientWorkflowProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AndroidCapacitorBridge />
        <PatientRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
