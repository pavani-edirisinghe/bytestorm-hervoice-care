import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import type { SafetyAnswer } from "@hervoice/shared";

/**
 * D5-S (Safe), D5-N (Not sure), D5-H (Needs help), D5-B (Blurred privacy veil).
 */
export function SafetyCheckPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
    alert,
    setSafetyAnswer,
    setSafetyBlurred,
    setConfidentialNote,
  } = useDoctorWorkflow();

  const answerOptions: { id: SafetyAnswer; label: string }[] = [
    { id: "safe", label: t("doctor.safetyCheck.safeOption") },
    { id: "not_sure", label: t("doctor.safetyCheck.notSureOption") },
    { id: "needs_help", label: t("doctor.safetyCheck.needsHelpOption") },
  ];

  const answerDisplay =
    alert.safetyAnswer === "safe"
      ? {
          text: t("doctor.safetyCheck.safeOption"),
          cls: "text-hv-sidebar-active",
        }
      : alert.safetyAnswer === "not_sure"
        ? {
            text: t("doctor.safetyCheck.notSureOption"),
            cls: "text-[#805b12]",
          }
        : {
            text: t("doctor.safetyCheck.needsHelpOption"),
            cls: "text-[#a63e3e]",
          };

  return (
    <div className="max-w-[960px]">
      <h1 className="text-[28px] sm:text-[32px] font-bold leading-[42px] tracking-[-1.2px] text-hv-ink">
        {t("doctor.safetyCheck.title")}
      </h1>
      <p className="mt-1 text-[16px] sm:text-[18px] leading-[27px] text-hv-muted">
        {t("doctor.safetyCheck.subtitle")}
      </p>

      <div className="mt-5 bg-hv-status-warn-bg rounded-[16px] px-6 py-4">
        <p className="text-[16px] font-bold text-[#805b12]">
          {t("clinicalReviewGlossary.safetyNeverInSharedSummary")}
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
              className={`min-h-[48px] min-w-[160px] px-4 py-2 rounded-[18px] text-[14px] border transition-colors ${
                selected
                  ? "bg-hv-mint-chip border-hv-sidebar-active text-[#065f46] font-semibold"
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
            {t("doctor.safetyCheck.answerLabel")}
          </p>
          <p className={`mt-4 text-[25px] font-bold leading-[32px] ${answerDisplay.cls}`}>
            {answerDisplay.text}
          </p>
        </div>

        {alert.safetyBlurred && (
          <div className="absolute inset-0 bg-white/85 flex items-center justify-center px-6">
            <p className="text-[20px] font-bold text-hv-sidebar-active text-center">
              {t("doctor.safetyCheck.hiddenMsg")}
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
                  ? t("doctor.safetyCheck.needsHelpOption")
                  : t("doctor.safetyCheck.notSureOption")}
              </h2>
              <p className="mt-4 text-[17px] leading-[26px] text-hv-ink">
                {alert.safetyAnswer === "needs_help"
                  ? t("clinicalReviewGlossary.safetyHelpProtocol")
                  : t("clinicalReviewGlossary.safetyUnsureProtocol")}
              </p>
            </div>
            {alert.safetyBlurred && (
              <div className="absolute inset-0 bg-white/85 flex items-center justify-center px-6">
                <p className="text-[20px] font-bold text-hv-sidebar-active text-center">
                  {t("doctor.safetyCheck.hiddenMsg")}
                </p>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="safety-confidential-note"
              className="block text-[14px] font-bold text-hv-ink mb-2"
            >
              {t("doctor.safetyCheck.confidentialNoteLabel")}
            </label>
            <textarea
              id="safety-confidential-note"
              value={alert.confidentialNote}
              onChange={(e) => setConfidentialNote(e.target.value)}
              placeholder={t("doctor.safetyCheck.confidentialNotePlaceholder")}
              rows={4}
              className="w-full p-3.5 bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink placeholder:text-hv-muted focus:outline-none focus:border-hv-sidebar-active"
            />
          </div>
        </div>
      )}

      {/* Screen privacy (blur) toggle */}
      <div className="mt-8 bg-white border border-hv-border rounded-[16px] min-h-[64px] px-6 py-3 flex items-center justify-between gap-4">
        <span className="text-[16px] font-bold text-hv-ink">
          {t("doctor.safetyCheck.blurLabel")}
        </span>
        <div className="flex items-center gap-4 shrink-0">
          <span
            className={`text-[16px] font-bold ${
              alert.safetyBlurred ? "text-hv-sidebar-active" : "text-hv-muted"
            }`}
          >
            {alert.safetyBlurred
              ? t("doctor.settings.onLabel")
              : t("doctor.settings.offLabel")}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={alert.safetyBlurred}
            aria-label={
              alert.safetyBlurred
                ? t("doctor.safetyCheck.hideAria")
                : t("doctor.safetyCheck.showAria")
            }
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
          className="min-h-[56px] min-w-[240px] px-6 py-2 bg-white hover:bg-hv-mint-card/40 border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[16px] font-bold transition-colors"
        >
          {t("doctor.safetyCheck.backPrivateMomentBtn")}
        </button>
        <button
          type="button"
          onClick={() => navigate("/doctor/consultation/HV-042")}
          className="min-h-[56px] min-w-[220px] px-6 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
        >
          {t("doctor.safetyCheck.openConsultationBtn")}
        </button>
      </div>

      <p className="mt-4 text-[14px] text-hv-muted">
        {t("clinicalReviewGlossary.safetySafeProtocol")}
      </p>
    </div>
  );
}
