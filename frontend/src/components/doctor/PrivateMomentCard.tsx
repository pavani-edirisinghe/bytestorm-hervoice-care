import tickIconUrl from "../../assets/figma/icon-tick.svg";
import type { PrivateMomentAlert } from "../../types";

interface PrivateMomentCardProps {
  alert: PrivateMomentAlert | null;
  acknowledging?: boolean;
  onAcknowledge: () => void;
  onResetDemoAlert?: () => void;
}

/**
 * Right-rail alert card matching Figma D1 · Dashboard (Private Moment requested)
 * and D1-C · Dashboard (No new alerts).
 */
export function PrivateMomentCard({
  alert,
  acknowledging = false,
  onAcknowledge,
  onResetDemoAlert,
}: PrivateMomentCardProps) {
  if (!alert || alert.acknowledged) {
    return (
      <section
        aria-label="Alert status"
        className="min-h-[174px] bg-hv-mint-card border border-hv-border rounded-[16px] px-[23px] py-6 flex flex-col justify-center"
      >
        <div className="flex items-center gap-[16px]">
          <img
            src={tickIconUrl}
            alt=""
            width={32}
            height={32}
            className="block shrink-0"
          />
          <p className="text-[20px] font-bold leading-[28px] text-hv-ink">
            No new alerts
          </p>
        </div>
        {onResetDemoAlert && (
          <button
            type="button"
            onClick={onResetDemoAlert}
            className="mt-4 self-start text-[12px] font-bold text-hv-sidebar-active underline hover:text-hv-sidebar"
          >
            Restore demo Private Moment alert
          </button>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Private Moment alert"
      className="min-h-[174px] bg-hv-alert-bg border border-hv-alert-border rounded-[16px] p-[15px] flex flex-col justify-between"
    >
      <div>
        <h2 className="text-[16px] font-bold leading-normal text-hv-alert-text">
          Private Moment requested
        </h2>
        <p className="mt-[10px] text-[18px] font-normal leading-[27px] text-hv-ink">
          {alert.message}
        </p>
      </div>

      <button
        type="button"
        disabled={acknowledging}
        onClick={onAcknowledge}
        className="mt-4 w-[176px] h-[48px] bg-hv-sidebar hover:bg-[#063b33] disabled:opacity-70 text-white rounded-[14px] text-[16px] font-bold leading-none flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-hv-sidebar-active"
      >
        {acknowledging ? "Acknowledging…" : "Acknowledge"}
      </button>
    </section>
  );
}
