import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AppointmentsCard } from "../../components/doctor/AppointmentsCard";
import { PrivateMomentCard } from "../../components/doctor/PrivateMomentCard";
import type { Appointment, PrivateMomentAlert } from "../../types";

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
    if (appointment.visitCode) {
      navigate("/doctor/approved-summary");
      return;
    }
    navigate(`/doctor/consultation/${appointment.id}`);
  };

  const countLabel = `${visibleAppointments.length} appointment${
    visibleAppointments.length === 1 ? "" : "s"
  } today`;

  return (
    <>
      <div className="mb-[24px]">
        <h1 className="text-[28px] sm:text-[32px] font-bold leading-[42px] tracking-[-1.6px] text-hv-ink">
          Good morning, Dr. Silva
        </h1>
        <p className="mt-[6px] text-[16px] sm:text-[18px] font-normal leading-[27px] text-hv-muted">
          Monday · 23 November · {countLabel}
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
            className="w-full h-[64px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold leading-none flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-hv-sidebar-active"
          >
            Scan or enter visit code
          </button>

          <button
            type="button"
            onClick={onFocusSearch}
            className="w-full h-[64px] bg-white hover:bg-hv-mint-card/40 border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[16px] font-bold leading-none flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-hv-sidebar-active"
          >
            Search patient
          </button>

          <div className="min-h-[98px] bg-hv-mint-card border border-hv-border rounded-[16px] px-[15px] py-[18px]">
            <p className="text-[14px] font-normal leading-[21px] text-hv-ink">
              Patient-controlled sharing: open only what the patient approved.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
