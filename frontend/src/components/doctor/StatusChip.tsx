import type { AppointmentStatus } from "../../types";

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

/**
 * Reusable appointment status pill matching Figma `EX / Status Chip` (140x32px).
 */
export function StatusChip({ status }: StatusChipProps) {
  return (
    <span
      className={`inline-flex items-center h-[32px] w-[140px] px-[12px] rounded-[16px] text-[12px] leading-[18px] font-normal shrink-0 ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}
