import { useTranslation } from "react-i18next";
import type { AppointmentStatus } from "@hervoice/shared";

interface StatusChipProps {
  status: AppointmentStatus;
}

const statusStyles: Record<AppointmentStatus, string> = {
  Completed: "bg-hv-status-done-bg text-hv-status-done-text",
  "Checked in": "bg-hv-status-checked-bg text-hv-status-checked-text",
  Scheduled: "bg-hv-status-scheduled-bg text-hv-muted",
  "In consultation": "bg-hv-mint-chip text-hv-sidebar-active",
  Waiting: "bg-hv-status-checked-bg text-hv-status-checked-text",
};

const statusKeyMap: Record<AppointmentStatus, string> = {
  Completed: "common.statuses.completed",
  "Checked in": "common.statuses.checkedIn",
  Scheduled: "common.statuses.scheduled",
  "In consultation": "common.statuses.inConsultation",
  Waiting: "common.statuses.waiting",
};

/**
 * Reusable appointment status pill matching Figma `EX / Status Chip`.
 */
export function StatusChip({ status }: StatusChipProps) {
  const { t } = useTranslation();
  return (
    <span
      className={`inline-flex items-center justify-center min-h-[32px] min-w-[140px] px-[12px] py-1 rounded-[16px] text-[12px] leading-[18px] font-normal shrink-0 text-center ${statusStyles[status]}`}
    >
      {t(statusKeyMap[status])}
    </span>
  );
}
