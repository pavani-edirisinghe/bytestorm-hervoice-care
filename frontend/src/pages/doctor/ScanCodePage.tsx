import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { mockApi } from "../../services/mockApi";
import type { VisitCodeLookupResult } from "../../types";

/**
 * D2 · Scan Code, D2-I · Invalid Code, D2-X · Expired Code, D2-S · Access Granted
 * Simulated QR / visit code check for local frontend demo (no real QR cryptography).
 */
export function ScanCodePage() {
  const navigate = useNavigate();
  const [code, setCode] = useState("HV-042");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<VisitCodeLookupResult | null>(null);

  const runCheck = async (targetCode: string) => {
    setCode(targetCode);
    setChecking(true);
    try {
      const lookup = await mockApi.lookupVisitCode(targetCode);
      setResult(lookup);
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void runCheck(code);
  };

  const isGranted = result?.status === "valid";

  return (
    <>
      <div className="mb-[24px]">
        <h1 className="text-[28px] sm:text-[32px] font-bold leading-[42px] tracking-[-1.6px] text-hv-ink">
          Scan or enter visit code
        </h1>
        <p className="mt-2 text-[16px] sm:text-[18px] leading-[27px] text-hv-muted">
          Scan the patient&apos;s QR or enter their visit code.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[520px_408px] gap-[32px] items-start">
        {/* Left column — Camera scanner frame */}
        <div>
          {isGranted ? (
            <div className="bg-hv-sidebar-active rounded-[18px] h-[440px] p-[24px] flex flex-col justify-between text-white">
              <span className="text-[14px] leading-[21px] text-hv-mint-chip uppercase tracking-[0.04em]">
                ACCESS GRANTED
              </span>
              <div className="flex flex-col items-center text-center">
                <Check size={64} strokeWidth={2.5} className="text-white mb-6" />
                <p className="text-[20px] font-bold leading-[28px]">Code verified</p>
                <p className="mt-2 text-[14px] text-hv-mint-chip">
                  Patient-approved access is ready
                </p>
              </div>
              <div />
            </div>
          ) : (
            <div className="bg-hv-ink rounded-[18px] h-[440px] p-[24px] flex flex-col justify-between">
              <span className="text-[14px] leading-[21px] text-hv-border-btn uppercase">
                CAMERA VIEW
              </span>
              <div className="relative mx-auto size-[260px] sm:size-[280px] border border-[#729a8e] rounded-[12px] flex items-center justify-center">
                <span className="absolute -top-0.5 -left-0.5 w-[32px] h-[4px] bg-white rounded-[2px]" />
                <span className="absolute -top-0.5 -left-0.5 w-[4px] h-[32px] bg-white rounded-[2px]" />
                <span className="absolute -top-0.5 -right-0.5 w-[32px] h-[4px] bg-white rounded-[2px]" />
                <span className="absolute -top-0.5 -right-0.5 w-[4px] h-[32px] bg-white rounded-[2px]" />
                <span className="absolute -bottom-0.5 -left-0.5 w-[32px] h-[4px] bg-white rounded-[2px]" />
                <span className="absolute -bottom-0.5 -left-0.5 w-[4px] h-[32px] bg-white rounded-[2px]" />
                <span className="absolute -bottom-0.5 -right-0.5 w-[32px] h-[4px] bg-white rounded-[2px]" />
                <span className="absolute -bottom-0.5 -right-0.5 w-[4px] h-[32px] bg-white rounded-[2px]" />
                <div className="w-[240px] h-[2px] bg-hv-border-btn/60" />
              </div>
              <p className="text-center text-[14px] leading-[21px] text-white">
                Keep the QR inside the frame
              </p>
            </div>
          )}

          <p className="mt-4 text-center text-[18px] leading-[27px] text-hv-ink">
            {isGranted
              ? "Continue to the patient-approved summary"
              : "Point the camera at the patient's QR"}
          </p>
        </div>

        {/* Right column — Visit code card + presenter demo links */}
        <div>
          {isGranted && result ? (
            <div className="bg-white border border-hv-border rounded-[18px] p-[31px] min-h-[416px] flex flex-col justify-between">
              <div>
                <h2 className="text-[25px] font-bold leading-[32px] text-hv-ink">
                  Access granted for {result.durationMinutes ?? 30} minutes
                </h2>
                <div className="mt-6 bg-hv-mint-card rounded-[14px] p-4 border border-hv-border-soft">
                  <p className="text-[16px] font-bold text-hv-ink">
                    Patient: {result.patientName}
                  </p>
                  <p className="mt-1 text-[14px] text-hv-body">Code {result.code}</p>
                </div>
              </div>

              <div className="space-y-3 mt-8">
                <button
                  type="button"
                  onClick={() => navigate("/doctor/approved-summary")}
                  className="w-full h-[56px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
                >
                  Open patient summary
                </button>
                <Link
                  to="/doctor"
                  className="flex items-center justify-center h-[40px] text-[16px] font-bold text-hv-sidebar-active underline"
                >
                  Back to dashboard
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-hv-border rounded-[18px] p-[31px] min-h-[416px] flex flex-col justify-between">
              <form onSubmit={handleSubmit} className="space-y-6">
                <h2 className="text-[25px] font-bold leading-[32px] text-hv-ink">
                  Enter a visit code
                </h2>

                <div>
                  <label
                    htmlFor="scan-visit-code"
                    className="block text-[14px] font-bold leading-[20px] text-hv-ink mb-2"
                  >
                    Enter code
                  </label>
                  <input
                    id="scan-visit-code"
                    type="text"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value);
                      setResult(null);
                    }}
                    placeholder="HV-042"
                    className="w-full h-[48px] px-[15px] bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-body focus:outline-none focus:border-hv-sidebar-active focus:ring-2 focus:ring-hv-mint-chip"
                  />
                  {result && result.status !== "valid" && (
                    <div
                      role="alert"
                      className={`mt-3 rounded-[12px] p-3 text-[13px] border ${
                        result.status === "expired"
                          ? "bg-hv-status-checked-bg border-hv-gold text-hv-status-checked-text"
                          : "bg-hv-alert-bg border-hv-alert-border text-hv-alert-text"
                      }`}
                    >
                      <p className="font-bold">
                        {result.status === "expired" ? "Code expired" : "Invalid code"}
                      </p>
                      <p className="mt-0.5">{result.message}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-3 pt-4">
                  <button
                    type="submit"
                    disabled={checking}
                    className="w-full h-[56px] bg-hv-sidebar hover:bg-[#063b33] disabled:opacity-70 text-white rounded-[14px] text-[16px] font-bold transition-colors"
                  >
                    {checking ? "Checking…" : "Check code"}
                  </button>
                  <Link
                    to="/doctor"
                    className="flex items-center justify-center h-[40px] text-[16px] font-bold text-hv-sidebar-active underline"
                  >
                    Back to dashboard
                  </Link>
                </div>
              </form>
            </div>
          )}

          {/* Presenter simulation links matching Figma D2 */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-[14px] text-hv-sidebar-active">
            <button
              type="button"
              onClick={() => void runCheck("HV-999")}
              className="underline hover:text-hv-sidebar"
            >
              Show invalid code
            </button>
            <button
              type="button"
              onClick={() => void runCheck("HV-000")}
              className="underline hover:text-hv-sidebar"
            >
              Show expired code
            </button>
            <button
              type="button"
              onClick={() => void runCheck("HV-042")}
              className="underline hover:text-hv-sidebar"
            >
              Simulate scan
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
