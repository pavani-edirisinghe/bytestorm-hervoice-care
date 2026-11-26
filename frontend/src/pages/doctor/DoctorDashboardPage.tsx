import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { AppointmentsCard } from "../../components/doctor/AppointmentsCard";
import { PrivateMomentCard } from "../../components/doctor/PrivateMomentCard";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import type { Appointment, PrivateMomentAlert } from "@hervoice/shared";

interface DoctorDashboardPageProps {
  appointments: Appointment[];
  loading: boolean;
  searchQuery: string;
  onClearSearch: () => void;
  onFocusSearch: () => void;
  alert: PrivateMomentAlert | null;
  acknowledgingAlert: boolean;
  onAcknowledgeAlert: () => void;
  onResetDemoAlert: () => void;
}

/**
 * Doctor Dashboard matching Figma `D1 · Dashboard` (and `D1-C` / `D13-N` states).
 */
export function DoctorDashboardPage({
  appointments,
  loading,
  searchQuery,
  onClearSearch,
  onFocusSearch,
  alert,
  acknowledgingAlert,
  onAcknowledgeAlert,
  onResetDemoAlert,
}: DoctorDashboardPageProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { setSelectedAppointmentId } = useDoctorWorkflow();

  const visibleAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return appointments;
    return appointments.filter((item) =>
      `${item.patient} ${item.subtitle} ${item.visitCode ?? ""} ${item.status}`
        .toLowerCase()
        .includes(q),
    );
  }, [appointments, searchQuery]);

  const handleSelectAppointment = (appointment: Appointment) => {
    if (appointment.appointmentId) {
      setSelectedAppointmentId(appointment.appointmentId);
      navigate("/doctor/approved-summary");
      return;
    }
    if (appointment.visitCode) {
      navigate("/doctor/approved-summary");
      return;
    }
    navigate(`/doctor/consultation/${appointment.id}`);
  };

  return (
    <>
      <div className="mb-[24px]">
        <h1 className="text-[28px] sm:text-[32px] font-bold leading-[42px] tracking-[-1.2px] text-hv-ink">
          {t("doctor.dashboard.greeting")}
        </h1>
        <p className="mt-[6px] text-[16px] sm:text-[18px] font-normal leading-[27px] text-hv-muted">
          {t("doctor.dashboard.subtitle", { count: visibleAppointments.length })}
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,544px)_minmax(320px,396px)] gap-[24px] items-start">
        <AppointmentsCard
          appointments={visibleAppointments}
          loading={loading}
          hasActiveFilter={searchQuery.trim().length > 0}
          onClearFilter={onClearSearch}
          onSelectAppointment={handleSelectAppointment}
        />

        <div className="flex flex-col gap-[16px]">
          <PrivateMomentCard
            alert={alert}
            acknowledging={acknowledgingAlert}
            onAcknowledge={onAcknowledgeAlert}
            onResetDemoAlert={onResetDemoAlert}
          />

          <button
            type="button"
            onClick={() => navigate("/doctor/scan-code")}
            className="w-full min-h-[64px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold leading-snug flex items-center justify-center text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-hv-sidebar-active"
          >
            {t("doctor.dashboard.scanBtn")}
          </button>

          <button
            type="button"
            onClick={onFocusSearch}
            className="w-full min-h-[64px] px-4 py-2 bg-white hover:bg-hv-mint-card/40 border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[16px] font-bold leading-snug flex items-center justify-center text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-hv-sidebar-active"
          >
            {t("doctor.layout.nav.searchPatient")}
          </button>

          <div className="min-h-[98px] bg-hv-mint-card border border-hv-border rounded-[16px] px-[15px] py-[18px]">
            <p className="text-[14px] font-normal leading-[21px] text-hv-ink">
              {t("clinicalReviewGlossary.patientControlledSharingSummary")}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
