import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { mockApi } from "../../services/mockApi";
import type { VisitCodeLookupResult } from "../../types";

interface VisitCodeModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Interactive local demo modal for "Scan or enter visit code" (D2 · Scan Code).
 * Uses mock lookup only — no camera hardware or real QR verification.
 */
export function VisitCodeModal({ open, onClose }: VisitCodeModalProps) {
  const navigate = useNavigate();
  const [code, setCode] = useState("HV-042");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<VisitCodeLookupResult | null>(null);

  if (!open) return null;

  const handleCheck = async (event?: FormEvent, overrideCode?: string) => {
    event?.preventDefault();
    const target = overrideCode ?? code;
    if (overrideCode !== undefined) setCode(overrideCode);
    setChecking(true);
    try {
      const lookup = await mockApi.lookupVisitCode(target);
      setResult(lookup);
    } finally {
      setChecking(false);
    }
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
              Scan or enter visit code
            </h2>
            <p className="mt-1 text-[15px] text-hv-muted">
              Scan the patient&apos;s QR or enter their visit code (mock demo).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="size-10 rounded-[12px] bg-white border border-hv-border flex items-center justify-center text-hv-ink hover:bg-hv-mint-card"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mock camera scanner frame matching Figma D2 · Scan Code */}
          <div className="bg-hv-ink rounded-[18px] p-5 flex flex-col justify-between min-h-[290px]">
            <span className="text-[12px] tracking-[0.06em] text-hv-border-btn uppercase">
              CAMERA VIEW · DEMO PREVIEW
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
              Keep the QR inside the frame
            </p>
          </div>

          {/* Visit code entry card */}
          <div className="bg-white border border-hv-border rounded-[18px] p-6 flex flex-col justify-between">
            <form onSubmit={handleCheck} className="space-y-4">
              <h3 className="text-[22px] font-bold leading-[28px] text-hv-ink">
                Enter a visit code
              </h3>

              <div>
                <label
                  htmlFor="visit-code-input"
                  className="block text-[14px] font-bold text-hv-ink mb-2"
                >
                  Enter code
                </label>
                <input
                  id="visit-code-input"
                  type="text"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setResult(null);
                  }}
                  placeholder="HV-042"
                  className="w-full h-[48px] px-[15px] bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink focus:outline-none focus:border-hv-sidebar-active focus:ring-2 focus:ring-hv-mint-chip"
                />
              </div>

              {result && (
                <div
                  className={`rounded-[12px] p-3 text-[13px] border ${
                    result.status === "valid"
                      ? "bg-hv-mint-card border-hv-border text-hv-ink"
                      : result.status === "expired"
                        ? "bg-hv-status-checked-bg border-hv-gold text-hv-status-checked-text"
                        : "bg-hv-alert-bg border-hv-alert-border text-hv-alert-text"
                  }`}
                >
                  <p className="font-bold">
                    {result.status === "valid"
                      ? `Access granted · ${result.patientName}`
                      : result.status === "expired"
                        ? "Code expired"
                        : "Invalid code"}
                  </p>
                  <p className="mt-0.5">{result.message}</p>
                </div>
              )}

              <div className="flex flex-col gap-2 pt-1">
                {result?.status === "valid" ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate("/doctor/approved-summary");
                    }}
                    className="w-full h-[52px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
                  >
                    Open approved summary
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={checking}
                    className="w-full h-[52px] bg-hv-sidebar hover:bg-[#063b33] disabled:opacity-70 text-white rounded-[14px] text-[16px] font-bold transition-colors"
                  >
                    {checking ? "Checking…" : "Check code"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full h-[40px] text-[14px] font-bold text-hv-sidebar-active underline hover:text-hv-sidebar"
                >
                  Back to dashboard
                </button>
              </div>
            </form>

            <div className="pt-3 mt-3 border-t border-hv-border/60 flex flex-wrap gap-3 text-[12px] text-hv-sidebar-active">
              <button
                type="button"
                onClick={() => void handleCheck(undefined, "HV-042")}
                className="underline hover:text-hv-sidebar"
              >
                Simulate valid (HV-042)
              </button>
              <button
                type="button"
                onClick={() => void handleCheck(undefined, "HV-000")}
                className="underline hover:text-hv-sidebar"
              >
                Show expired
              </button>
              <button
                type="button"
                onClick={() => void handleCheck(undefined, "INVALID")}
                className="underline hover:text-hv-sidebar"
              >
                Show invalid
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
