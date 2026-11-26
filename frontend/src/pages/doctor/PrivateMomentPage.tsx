import { Link, useNavigate } from "react-router-dom";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";

/**
 * D4 · Private Moment, D4-A · Arranging, D4-L · Patient Alone
 * Supports discrete staff coordination before unlocking the private safety check result.
 */
export function PrivateMomentPage() {
  const navigate = useNavigate();
  const { alert, setPrivateMomentStage } = useDoctorWorkflow();

  const stage = alert.stage;

  const statusBadge =
    stage === "requested"
      ? { label: "Requested", cls: "bg-hv-status-checked-bg text-[#806018]" }
      : stage === "arranging"
        ? { label: "Arranging", cls: "bg-hv-mint-chip text-hv-sidebar-active" }
        : { label: "Patient is alone", cls: "bg-hv-mint-chip text-hv-sidebar-active" };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold leading-[42px] tracking-[-1.6px] text-hv-ink">
            Private Moment
          </h1>
          <p className="mt-1 text-[16px] sm:text-[18px] leading-[27px] text-hv-muted">
            {alert.patientName} · requested at {alert.requestedAt}
          </p>
        </div>
        <span
          className={`inline-flex items-center justify-center h-[48px] min-w-[160px] px-4 rounded-[18px] text-[14px] shrink-0 ${statusBadge.cls}`}
        >
          {statusBadge.label}
        </span>
      </div>

      {stage === "requested" ? (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-[560px_376px] gap-[24px] items-start">
            <div className="bg-white border border-hv-border rounded-[18px] p-6 min-h-[272px]">
              <h2 className="text-[25px] font-bold leading-[32px] text-hv-ink">
                Anjali asked to speak alone
              </h2>
              <p className="mt-6 text-[18px] leading-[27px] text-hv-ink max-w-[496px]">
                No reason was given. You do not need to ask for one.
              </p>
            </div>

            <div className="bg-hv-mint-panel border border-hv-border rounded-[18px] p-6 min-h-[272px]">
              <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
                Suggested words for staff
              </h2>
              <p className="mt-6 text-[18px] leading-[27px] text-hv-ink">
                We need a few minutes with the patient.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => setPrivateMomentStage("arranging")}
              className="h-[56px] w-[296px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
            >
              Acknowledge and arrange
            </button>
            <button
              type="button"
              onClick={() => navigate("/doctor")}
              className="h-[56px] w-[208px] bg-white hover:bg-hv-mint-card/40 border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[16px] font-bold transition-colors"
            >
              Need a moment
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="bg-hv-mint-chip border border-hv-border rounded-[16px] px-5 py-4 mb-6 max-w-[960px]">
            <p className="text-[16px] font-bold text-hv-ink">
              {stage === "alone"
                ? "Anjali was told: You can speak freely now."
                : "Anjali sees: Doctor is arranging"}
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[560px_376px] gap-[24px] items-start">
            <div className="bg-white border border-hv-border rounded-[18px] p-6 min-h-[240px] flex flex-col justify-between">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-[25px] font-bold leading-[32px] text-hv-ink">
                  Patient is alone
                </h2>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-[14px] font-bold ${
                      stage === "alone" ? "text-hv-sidebar-active" : "text-hv-muted"
                    }`}
                  >
                    {stage === "alone" ? "On" : "Off"}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={stage === "alone"}
                    aria-label="Patient is alone"
                    onClick={() =>
                      setPrivateMomentStage(stage === "alone" ? "arranging" : "alone")
                    }
                    className={`relative w-[52px] h-[32px] rounded-full transition-colors ${
                      stage === "alone" ? "bg-hv-sidebar" : "bg-[#d5e5dc]"
                    }`}
                  >
                    <span
                      className={`absolute top-[4px] size-[24px] rounded-full bg-white shadow transition-transform ${
                        stage === "alone" ? "left-[24px]" : "left-[4px]"
                      }`}
                    />
                  </button>
                </div>
              </div>
              <p className="mt-6 text-[16px] leading-[24px] text-hv-muted">
                Turn on only after the companion has left the room.
              </p>
            </div>

            {stage === "alone" ? (
              <div className="bg-white border border-hv-border rounded-[18px] p-6 min-h-[240px]">
                <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
                  Private details
                </h2>
                <p className="mt-4 text-[16px] leading-[24px] text-hv-muted">
                  The patient is alone. Continue with the safety check or consultation.
                </p>
              </div>
            ) : (
              <div className="bg-hv-status-scheduled-bg border border-hv-border rounded-[18px] p-6 min-h-[240px]">
                <h2 className="text-[16px] font-bold text-hv-body">Locked</h2>
                <p className="mt-4 text-[16px] leading-[24px] text-hv-body">
                  Private details and the safety check unlock when the patient is alone.
                </p>
              </div>
            )}
          </div>

          {stage === "alone" && (
            <div className="mt-6 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => navigate("/doctor/safety-check")}
                className="h-[52px] px-7 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
              >
                Open safety check result
              </button>
              <button
                type="button"
                onClick={() => navigate("/doctor/consultation/HV-042")}
                className="h-[52px] px-7 bg-hv-status-scheduled-bg hover:bg-hv-mint-card text-hv-ink rounded-[14px] text-[16px] font-bold transition-colors"
              >
                Open consultation
              </button>
            </div>
          )}

          <div className="mt-6">
            <Link
              to="/doctor"
              className="text-[14px] font-bold text-hv-sidebar-active underline hover:text-hv-sidebar"
            >
              Back to dashboard
            </Link>
          </div>
        </>
      )}
    </>
  );
}
