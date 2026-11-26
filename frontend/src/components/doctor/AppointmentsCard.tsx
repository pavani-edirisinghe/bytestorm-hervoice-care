import { useTranslation } from "react-i18next";
import calendarIconUrl from "../../assets/figma/icon-calendar.svg";
import type { Appointment } from "@hervoice/shared";
import { StatusChip } from "./StatusChip";

interface AppointmentsCardProps {
  appointments: Appointment[];
  loading?: boolean;
  hasActiveFilter?: boolean;
  onClearFilter?: () => void;
  onSelectAppointment: (appointment: Appointment) => void;
}

/**
 * Today's appointments card matching Figma D1 · Dashboard and D13-N · No Appointments.
 */
export function AppointmentsCard({
  appointments,
  loading = false,
  hasActiveFilter = false,
  onClearFilter,
  onSelectAppointment,
}: AppointmentsCardProps) {
  const { t } = useTranslation();

  return (
    <section
      aria-labelledby="todays-appointments-heading"
      className="bg-white border border-hv-border rounded-[18px] min-h-[604px] flex flex-col overflow-hidden"
    >
      <div className="px-[23px] pt-[21px] pb-[20px]">
        <h2
          id="todays-appointments-heading"
          className="text-[20px] font-bold leading-[28px] text-hv-ink"
        >
          {t("doctor.appointments.cardTitle")}
        </h2>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center px-6 py-12 text-[14px] text-hv-muted">
          {t("doctor.appointments.loading")}
        </div>
      ) : appointments.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center px-6 pb-16 text-center">
          <img
            src={calendarIconUrl}
            alt=""
            width={64}
            height={64}
            className="mb-6 block shrink-0"
          />
          <p className="text-[25px] font-bold leading-[32px] text-hv-ink">
            {t("doctor.appointments.emptyTitle")}
          </p>
          <p className="mt-3 text-[18px] leading-[27px] text-hv-muted max-w-[420px]">
            {hasActiveFilter
              ? t("doctor.appointments.emptySearch")
              : t("doctor.appointments.emptyDefault")}
          </p>
          {hasActiveFilter && onClearFilter && (
            <button
              type="button"
              onClick={onClearFilter}
              className="mt-5 px-4 py-2 rounded-[12px] border border-hv-border-btn text-[14px] font-bold text-hv-sidebar-active hover:bg-hv-mint-card transition-colors"
            >
              {t("doctor.appointments.clearSearchBtn")}
            </button>
          )}
        </div>
      ) : (
        <div className="px-[19px] pb-4">
          {appointments.map((appointment, index) => {
            const isLast = index === appointments.length - 1;
            return (
              <button
                key={appointment.id}
                type="button"
                onClick={() => onSelectAppointment(appointment)}
                className={`w-full min-h-[94px] px-[8px] py-2 flex items-center justify-between gap-3 text-left transition-colors hover:bg-hv-page/80 rounded-[12px] focus:outline-none focus-visible:ring-2 focus-visible:ring-hv-sidebar-active ${!isLast ? "border-b border-hv-border rounded-b-none" : ""
                  }`}
              >
                <div className="flex items-start sm:items-center gap-3 sm:gap-[14px] min-w-0 flex-1">
                  <span className="w-[62px] sm:w-[86px] shrink-0 text-[16px] font-bold leading-normal text-hv-ink">
                    {appointment.time}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[18px] font-normal leading-[27px] text-hv-ink truncate">
                      {appointment.patient}
                    </p>
                    <p className="text-[14px] font-normal leading-[21px] text-hv-muted truncate">
                      {appointment.subtitle}
                    </p>
                  </div>
                </div>
                <StatusChip status={appointment.status} />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
