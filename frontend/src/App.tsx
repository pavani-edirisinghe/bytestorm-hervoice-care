import { useRef, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { DoctorLayout } from "./components/doctor/DoctorLayout";
import {
  AuthProvider,
  RequireAdminAuth,
  RequireDoctorAuth,
} from "./context/AuthContext";
import {
  DoctorWorkflowProvider,
  useDoctorWorkflow,
} from "./context/DoctorWorkflowContext";
import { ClinicAdminPortalPage } from "./pages/admin/ClinicAdminPortalPage";
import { ClinicAdminSignInPage } from "./pages/admin/ClinicAdminSignInPage";
import { ApprovedSummaryPage } from "./pages/doctor/ApprovedSummaryPage";
import { CarePlanPage } from "./pages/doctor/CarePlanPage";
import {
  ConsultationPage,
  ConsultationWorkspacePage,
} from "./pages/doctor/ConsultationPage";
import { DoctorAcceptInvitePage } from "./pages/doctor/DoctorAcceptInvitePage";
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

function DoctorDashboardRoute() {
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const {
    appointments,
    loadingAppointments,
    alert,
    acknowledgingAlert,
    acknowledgeAlert,
    resetDemoAlert,
  } = useDoctorWorkflow();

  return (
    <DoctorLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchInputRef={searchInputRef}
      alert={alert}
      onAcknowledgeAlert={acknowledgeAlert}
    >
      <DoctorDashboardPage
        appointments={appointments}
        loading={loadingAppointments}
        searchQuery={searchQuery}
        onClearSearch={() => setSearchQuery("")}
        onFocusSearch={() => searchInputRef.current?.focus()}
        alert={alert}
        acknowledgingAlert={acknowledgingAlert}
        onAcknowledgeAlert={acknowledgeAlert}
        onResetDemoAlert={resetDemoAlert}
      />
    </DoctorLayout>
  );
}

function DoctorRoutes() {
  return (
    <DoctorWorkflowProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/doctor" replace />} />
        <Route path="/doctor/sign-in" element={<DoctorSignInPage />} />
        <Route path="/doctor/accept-invite" element={<DoctorAcceptInvitePage />} />
        <Route
          path="/doctor"
          element={
            <RequireDoctorAuth>
              <DoctorDashboardRoute />
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/scan-code"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <ScanCodePage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/approved-summary"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <ApprovedSummaryPage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/private-moment"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <PrivateMomentPage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/safety-check"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <SafetyCheckPage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/consultation"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <ConsultationWorkspacePage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/visual-cards"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <VisualCardsPage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/exam-consent"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <ExamConsentPage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/show-me"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <ShowMeCheckPage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/show-me-check"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <ShowMeCheckPage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/care-plan"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <CarePlanPage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/summary-close"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <SummaryClosePage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/session-completed"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <SessionCompletedPage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/settings"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <DoctorSettingsPage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/help"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <DoctorHelpPage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/appointments"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <AppointmentPage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/patients"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <PatientsPage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />
        <Route
          path="/doctor/consultation/:id"
          element={
            <RequireDoctorAuth>
              <DoctorLayout>
                <ConsultationPage />
              </DoctorLayout>
            </RequireDoctorAuth>
          }
        />

        <Route path="/admin/sign-in" element={<ClinicAdminSignInPage />} />
        <Route
          path="/admin"
          element={
            <RequireAdminAuth>
              <ClinicAdminPortalPage />
            </RequireAdminAuth>
          }
        />
        <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<Navigate to="/doctor" replace />} />
      </Routes>
    </DoctorWorkflowProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <DoctorRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
