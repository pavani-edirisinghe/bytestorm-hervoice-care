import { useNavigate } from "react-router-dom";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import type { SafetyAnswer } from "../../types";

/**
 * D5-S (Safe), D5-N (Not sure), D5-H (Needs help), D5-B (Blurred privacy veil).
 * Clearly marked simulated private portal state — never appears in shared summary.
 */
export function SafetyCheckPage() {
  const navigate = useNavigate();
  const {
    alert,
    setSafetyAnswer,
    setSafetyBlurred,
    setConfidentialNote,
  } = useDoctorWorkflow();

  const answerOptions: { id: SafetyAnswer; label: string }[] = [
    { id: "safe", label: "Safe" },
    { id: "not_sure", label: "Not sure" },
    { id: "needs_help", label: "Needs help" },
  ];

  const answerDisplay =
    alert.safetyAnswer === "safe"
      ? { text: "✓  I feel safe", cls: "text-hv-sidebar-active" }
      : alert.safetyAnswer === "not_sure"
        ? { text: "I am not sure", cls: "text-[#805b12]" }
        : { text: "I need help", cls: "text-[#a63e3e]" };

  return (
    <div className="max-w-[960px]">
      <h1 className="text-[28px] sm:text-[32px] font-bold leading-[42px] tracking-[-1.6px] text-hv-ink">
        Safety check result
      </h1>
      <p className="mt-1 text-[16px] sm:text-[18px] leading-[27px] text-hv-muted">
        Private · visible only while the patient is alone
      </p>

      <div className="mt-5 bg-hv-status-warn-bg rounded-[16px] px-6 py-4">
        <p className="text-[16px] font-bold text-[#805b12]">
          This never appears in the shared summary.
        </p>
      </div>

      {/* State selector chips matching Figma D5 */}
      <div className="mt-4 flex flex-wrap gap-3">
        {answerOptions.map((opt) => {
          const selected = alert.safetyAnswer === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSafetyAnswer(opt.id)}
              className={`h-[48px] w-[160px] rounded-[18px] text-[14px] border transition-colors ${
                selected
                  ? "bg-hv-mint-chip border-hv-sidebar-active text-[#065f46]"
                  : "bg-white border-hv-border-soft text-[#065f46] hover:bg-hv-page"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Anjali's answer card with optional D5-B blur */}
      <div className="relative mt-4 bg-white border border-hv-border rounded-[16px] min-h-[136px] p-6 overflow-hidden">
        <div className={alert.safetyBlurred ? "blur-[6px] select-none" : ""}>
          <p className="text-[20px] font-bold leading-[28px] text-hv-ink">
            Anjali&apos;s answer
          </p>
          <p className={`mt-4 text-[25px] font-bold leading-[32px] ${answerDisplay.cls}`}>
            {answerDisplay.text}
          </p>
        </div>

        {alert.safetyBlurred && (
          <div className="absolute inset-0 bg-white/85 flex items-center justify-center px-6">
            <p className="text-[20px] font-bold text-hv-sidebar-active text-center">
              Hidden. Tap the switch to show.
            </p>
          </div>
        )}
      </div>

      {/* Protocol + confidential note shown for Not sure / Needs help */}
      {alert.safetyAnswer !== "safe" && (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-[1.5fr_1fr] gap-5 items-start">
          <div className="relative bg-hv-alert-soft rounded-[16px] p-6 min-h-[168px] overflow-hidden">
            <div className={alert.safetyBlurred ? "blur-[6px] select-none" : ""}>
              <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
                {alert.safetyAnswer === "needs_help"
                  ? "Follow your hospital protocol."
                  : "Offer support gently if needed."}
              </h2>
              <p className="mt-4 text-[18px] leading-[27px] text-hv-ink">
                {alert.safetyAnswer === "needs_help"
                  ? "Offer the support-centre referral. Do not contact anyone without the patient's consent."
                  : "Let the patient set the pace. Do not contact anyone without consent."}
              </p>
            </div>
            {alert.safetyBlurred && (
              <div className="absolute inset-0 bg-white/85 flex items-center justify-center px-6">
                <p className="text-[20px] font-bold text-hv-sidebar-active text-center">
                  Hidden. Tap the switch to show.
                </p>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="safety-confidential-note"
              className="block text-[14px] font-bold text-hv-ink mb-2"
            >
              Confidential note
            </label>
            <textarea
              id="safety-confidential-note"
              value={alert.confidentialNote}
              onChange={(e) => setConfidentialNote(e.target.value)}
              placeholder="Stays in this portal only"
              rows={4}
              className="w-full p-3.5 bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink placeholder:text-hv-muted focus:outline-none focus:border-hv-sidebar-active"
            />
          </div>
        </div>
      )}

      {/* Screen privacy (blur) toggle */}
      <div className="mt-8 bg-white border border-hv-border rounded-[16px] h-[64px] px-6 flex items-center justify-between">
        <span className="text-[16px] font-bold text-hv-ink">
          Screen privacy (blur)
        </span>
        <div className="flex items-center gap-4">
          <span
            className={`text-[16px] font-bold ${
              alert.safetyBlurred ? "text-hv-sidebar-active" : "text-hv-muted"
            }`}
          >
            {alert.safetyBlurred ? "On" : "Off"}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={alert.safetyBlurred}
            aria-label="Screen privacy blur"
            onClick={() => setSafetyBlurred(!alert.safetyBlurred)}
            className={`relative w-[52px] h-[32px] rounded-full transition-colors ${
              alert.safetyBlurred ? "bg-hv-sidebar" : "bg-[#d5e5dc]"
            }`}
          >
            <span
              className={`absolute top-[4px] size-[24px] rounded-full bg-white shadow transition-transform ${
                alert.safetyBlurred ? "left-[24px]" : "left-[4px]"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Footer actions */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate("/doctor/private-moment")}
          className="h-[56px] w-[272px] bg-white hover:bg-hv-mint-card/40 border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[16px] font-bold transition-colors"
        >
          Back to Private Moment
        </button>
        <button
          type="button"
          onClick={() => navigate("/doctor/consultation/HV-042")}
          className="h-[56px] w-[232px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
        >
          Open consultation
        </button>
      </div>

      <p className="mt-4 text-[14px] text-hv-muted">
        Only this doctor can see this. Nobody is contacted automatically.
      </p>
    </div>
  );
}
