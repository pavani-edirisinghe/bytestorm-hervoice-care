import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  useDoctorWorkflow,
  type RedeemPassOutcome,
} from "../../context/DoctorWorkflowContext";

interface VisitCodeModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Interactive Visit Pass verification modal (D2 · Scan Code).
 */
export function VisitCodeModal({ open, onClose }: VisitCodeModalProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { redeemVisitPassToken } = useDoctorWorkflow();
  const [tokenInput, setTokenInput] = useState("");
  const [checking, setChecking] = useState(false);
  const [outcome, setOutcome] = useState<RedeemPassOutcome | null>(null);

  if (!open) return null;

  const handleCheck = async (event?: FormEvent) => {
    event?.preventDefault();
    setChecking(true);
    try {
      const res = await redeemVisitPassToken(tokenInput);
      setOutcome(res);
    } finally {
      setChecking(false);
    }
  };

  const getErrorText = (reason?: string) => {
    if (reason === "EXPIRED") return t("doctor.scanModal.expiredError");
    if (reason === "ALREADY_REDEEMED") return t("doctor.scanModal.alreadyRedeemedError");
    if (reason === "REVOKED") return t("doctor.scanModal.revokedError");
    if (reason === "UNAUTHORIZED_DOCTOR") return t("doctor.scanModal.unauthorizedError");
    if (reason === "RATE_LIMITED") return t("doctor.scanModal.rateLimitedError");
    return t("doctor.scanModal.invalidError");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-hv-ink/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scan-visit-code-title"
    >
      <div className="w-full max-w-[780px] bg-hv-page border border-hv-border rounded-[24px] p-6 sm:p-8 shadow-xl">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2
              id="scan-visit-code-title"
              className="text-[26px] sm:text-[32px] font-bold leading-[1.2] tracking-[-0.04em] text-hv-ink"
            >
              {t("doctor.scanModal.title")}
            </h2>
            <p className="mt-1 text-[15px] text-hv-muted">
              {t("doctor.scanModal.subtitle")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="size-10 shrink-0 rounded-[12px] bg-white border border-hv-border flex items-center justify-center text-hv-ink hover:bg-hv-mint-card"
            aria-label={t("common.close")}
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Camera scanner frame matching Figma D2 · Scan Code */}
          <div className="bg-hv-ink rounded-[18px] p-5 flex flex-col justify-between min-h-[290px]">
            <span className="text-[12px] tracking-[0.06em] text-hv-border-btn uppercase">
              {t("doctor.scanModal.cameraLabel")}
            </span>
            <div className="relative mx-auto my-4 size-[168px] border border-[#729a8e] rounded-[12px] flex items-center justify-center">
              <span className="absolute -top-0.5 -left-0.5 w-6 h-1 bg-white rounded" />
              <span className="absolute -top-0.5 -left-0.5 w-1 h-6 bg-white rounded" />
              <span className="absolute -top-0.5 -right-0.5 w-6 h-1 bg-white rounded" />
              <span className="absolute -top-0.5 -right-0.5 w-1 h-6 bg-white rounded" />
              <span className="absolute -bottom-0.5 -left-0.5 w-6 h-1 bg-white rounded" />
              <span className="absolute -bottom-0.5 -left-0.5 w-1 h-6 bg-white rounded" />
              <span className="absolute -bottom-0.5 -right-0.5 w-6 h-1 bg-white rounded" />
              <span className="absolute -bottom-0.5 -right-0.5 w-1 h-6 bg-white rounded" />
              <div className="w-[144px] h-[2px] bg-hv-border-btn/70" />
            </div>
            <p className="text-center text-[13px] text-white/90">
              {t("doctor.scanModal.cameraUnavailableNote")}
            </p>
          </div>

          {/* Visit Pass token entry card */}
          <div className="bg-white border border-hv-border rounded-[18px] p-6 flex flex-col justify-between">
            <form onSubmit={handleCheck} className="space-y-4">
              <h3 className="text-[22px] font-bold leading-[28px] text-hv-ink">
                {t("doctor.scanModal.inputLabel")}
              </h3>

              <div>
                <label
                  htmlFor="visit-code-input"
                  className="block text-[14px] font-bold text-hv-ink mb-2"
                >
                  {t("doctor.scanModal.tokenInputLabel")}
                </label>
                <input
                  id="visit-code-input"
                  type="text"
                  value={tokenInput}
                  onChange={(e) => {
                    setTokenInput(e.target.value);
                    setOutcome(null);
                  }}
                  placeholder={t("doctor.scanModal.tokenInputPlaceholder")}
                  className="w-full h-[48px] px-[15px] bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink focus:outline-none focus:border-hv-sidebar-active focus:ring-2 focus:ring-hv-mint-chip font-mono"
                />
              </div>

              {outcome && (
                <div
                  className={`rounded-[12px] p-3 text-[13px] border ${
                    outcome.ok
                      ? "bg-hv-mint-card border-hv-border text-hv-ink"
                      : outcome.reason === "EXPIRED"
                        ? "bg-hv-status-checked-bg border-hv-gold text-hv-status-checked-text"
                        : "bg-hv-alert-bg border-hv-alert-border text-hv-alert-text"
                  }`}
                >
                  <p className="font-bold">
                    {outcome.ok
                      ? `${t("doctor.scanModal.verifiedLabel")} · ${outcome.summary?.patient.fullName}`
                      : outcome.reason === "EXPIRED"
                        ? t("doctor.scanModal.expiredLabel")
                        : t("doctor.scanModal.invalidLabel")}
                  </p>
                  <p className="mt-0.5">
                    {outcome.ok
                      ? t("doctor.scanModal.accessGrantedSub", {
                          minutes: outcome.summary?.sharing.durationMinutes ?? 60,
                        })
                      : getErrorText(outcome.reason)}
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2 pt-1">
                {outcome?.ok ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate("/doctor/approved-summary");
                    }}
                    className="w-full min-h-[52px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
                  >
                    {t("doctor.scanModal.openSummaryBtn")}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={checking}
                    className="w-full min-h-[52px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] disabled:opacity-70 text-white rounded-[14px] text-[16px] font-bold transition-colors"
                  >
                    {checking
                      ? t("common.loading")
                      : t("doctor.scanModal.verifyPassBtn")}
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full min-h-[40px] px-2 py-1 text-[14px] font-bold text-hv-sidebar-active underline hover:text-hv-sidebar"
                >
                  {t("doctor.scanModal.backDashboardBtn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
