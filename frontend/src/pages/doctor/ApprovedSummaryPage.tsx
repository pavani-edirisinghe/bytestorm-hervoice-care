import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";

/**
 * D3 · Patient Summary, D3-Q · Request Sent, D3-R · Access Ended
 * Displays only patient-approved sections with simulated countdown and access revocation.
 */
export function ApprovedSummaryPage() {
  const navigate = useNavigate();
  const {
    accessEnded,
    setAccessEnded,
    infoRequestSent,
    setInfoRequestSent,
    alert,
  } = useDoctorWorkflow();

  // Simulated 28:41 countdown matching Figma D3
  const [secondsLeft, setSecondsLeft] = useState(28 * 60 + 41);

  useEffect(() => {
    if (accessEnded) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [accessEnded]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const sharedSections = [
    { title: "Visit reason", detail: "Stomach pain" },
    {
      title: "Communication needs",
      detail: "Written messages · Visual prompts · Sign interpreter requested",
    },
    { title: "Symptoms today", detail: "Stomach · Pain 3 of 4 · A few days" },
  ];

  const unsharedSections = ["Medicines and allergies", "Medical history"];

  return (
    <>
      <div className="mb-[20px]">
        <h1 className="text-[28px] sm:text-[32px] font-bold leading-[42px] tracking-[-1.6px] text-hv-ink">
          Anjali Perera · 29
        </h1>
        <p className="mt-[2px] text-[16px] sm:text-[18px] font-normal leading-[27px] text-hv-muted">
          Patient-approved summary · Visit code HV-042
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,584px)_minmax(300px,360px)] gap-[20px] items-start">
        {/* Left column — Patient-approved information */}
        <div className="flex flex-col gap-[12px]">
          {accessEnded ? (
            <>
              <div className="bg-hv-alert-bg border border-hv-alert-border rounded-[18px] px-[15px] py-[14px]">
                <p className="text-[16px] font-bold text-hv-alert-text">
                  Patient ended access
                </p>
              </div>
              <div className="bg-hv-status-scheduled-bg border border-hv-border-soft rounded-[18px] px-[18px] py-[28px]">
                <p className="text-[16px] font-bold text-hv-ink">
                  Patient data is hidden.
                </p>
              </div>
            </>
          ) : (
            <>
              {!alert.acknowledged && (
                <div className="bg-hv-status-checked-bg border border-hv-gold-border rounded-[18px] px-[15px] py-[10px]">
                  <p className="text-[16px] font-bold text-hv-ink-deep">
                    Private Moment requested – Anjali asked to speak alone.
                  </p>
                  <Link
                    to="/doctor/private-moment"
                    className="inline-block mt-1 text-[14px] text-hv-ink-deep underline hover:text-hv-sidebar-active"
                  >
                    Open Private Moment
                  </Link>
                </div>
              )}

              {sharedSections.map((section) => (
                <div
                  key={section.title}
                  className="bg-white border border-hv-border-soft rounded-[18px] p-[14px] min-h-[100px] flex items-start justify-between gap-3"
                >
                  <div>
                    <h2 className="text-[16px] font-bold text-hv-ink-deep">
                      {section.title}
                    </h2>
                    <p className="mt-1 text-[14px] leading-[21px] text-hv-ink">
                      {section.detail}
                    </p>
                  </div>
                  <span className="shrink-0 bg-hv-mint-chip text-hv-sidebar-active text-[12px] font-bold leading-[18px] px-[10px] py-[4px] rounded-[13px]">
                    Shared by patient
                  </span>
                </div>
              ))}
            </>
          )}

          {unsharedSections.map((title) => (
            <div
              key={title}
              className="bg-hv-status-scheduled-bg border border-dashed border-hv-border-soft rounded-[18px] px-[15px] min-h-[52px] flex items-center justify-between gap-3"
            >
              <span className="text-[16px] font-bold text-hv-body">{title}</span>
              <span className="shrink-0 bg-[#dee5e0] text-hv-body text-[12px] font-bold leading-[18px] px-[10px] py-[4px] rounded-[13px]">
                Not shared by patient
              </span>
            </div>
          ))}
        </div>

        {/* Right column — Access panel */}
        <div>
          <aside className="bg-white border border-hv-border-soft rounded-[18px] p-[19px]">
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink-deep">
              Access
            </h2>

            {accessEnded ? (
              <>
                <p className="mt-4 text-[14px] text-hv-body">Previously shared with</p>
                <p className="text-[16px] font-bold text-hv-ink">Dr. Maya Silva</p>

                <p className="mt-4 text-[14px] text-hv-body">Status</p>
                <p className="mt-1 text-[28px] font-bold leading-[34px] text-hv-alert-text">
                  Access ended
                </p>
                <p className="mt-3 text-[14px] text-hv-body">
                  Previous scope: 3 items · 30 minutes
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/doctor")}
                  className="mt-6 w-full h-[52px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
                >
                  Back to dashboard
                </button>
              </>
            ) : (
              <>
                <p className="mt-4 text-[14px] text-hv-body">Shared with</p>
                <p className="text-[16px] font-bold text-hv-ink">Dr. Maya Silva</p>

                <p className="mt-4 text-[14px] text-hv-body">Time remaining</p>
                <p className="mt-1 text-[44px] font-bold leading-[49px] tracking-[-1.6px] text-hv-ink-deep tabular-nums">
                  {mins}:{secs}
                </p>
                <p className="mt-2 text-[14px] text-hv-body">
                  Scope: 3 items · 30 minutes
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="bg-hv-mint-chip text-hv-sidebar-active text-[12px] px-3 py-1.5 rounded-[15px]">
                    Prefers written
                  </span>
                  <span className="bg-hv-mint-chip text-hv-sidebar-active text-[12px] px-3 py-1.5 rounded-[15px]">
                    Interpreter requested
                  </span>
                </div>

                <div className="my-4 h-px bg-hv-border-soft" />

                {infoRequestSent && (
                  <div className="mb-3 rounded-[12px] bg-hv-mint-card border border-hv-border p-3 text-[13px] text-hv-ink">
                    Request sent to Anjali for Medicines and allergies (demo).
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => setInfoRequestSent(true)}
                    className="w-full h-[52px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
                  >
                    {infoRequestSent
                      ? "Information request sent"
                      : "Request more information"}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/doctor/consultation/HV-042")}
                    className="w-full h-[52px] bg-white hover:bg-hv-mint-card/40 border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[16px] font-bold transition-colors"
                  >
                    Open consultation
                  </button>
                </div>
              </>
            )}
          </aside>

          <button
            type="button"
            onClick={() => setAccessEnded(!accessEnded)}
            className="mt-4 text-[14px] text-hv-sidebar-active underline hover:text-hv-sidebar"
          >
            {accessEnded ? "Restore patient access (demo)" : "Show: patient ended access"}
          </button>
        </div>
      </div>
    </>
  );
}
