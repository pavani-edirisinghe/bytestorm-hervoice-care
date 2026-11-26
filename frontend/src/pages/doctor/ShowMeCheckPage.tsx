import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import calendarSvg from "../../assets/figma/icon-calendar.svg";
import clockSvg from "../../assets/figma/icon-clock.svg";
import pinSvg from "../../assets/figma/icon-pin.svg";
import tabletSvg from "../../assets/figma/icon-tablet.svg";
import { useAuth } from "../../context/AuthContext";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import type { ShowMeTopic } from "@hervoice/shared";

const topicKeyMap: Record<ShowMeTopic, "nextVisit" | "medicine" | "instruction"> = {
  "Next visit": "nextVisit",
  Medicine: "medicine",
  Instruction: "instruction",
};

/**
 * D9 · Show-Me Setup, D9-W · Waiting, D9-M · Matched,
 * D9-X · Wrong, D9-N · Not sure, D9-P · Re-explain
 */
export function ShowMeCheckPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    showMeTopic,
    setShowMeTopic,
    showMeStatus,
    setShowMeStatus,
    setShowMeConfirmed,
    showMeResponses,
    startRealShowMeSession,
    triggerDoctorShowMeAction,
  } = useDoctorWorkflow();

  const [selectedIds, setSelectedIds] = useState<string[]>(["opt-1"]);
  const [reexplainSteps, setReexplainSteps] = useState<string[]>([
    "calendar",
    "clock",
    "place",
  ]);

  const topicKey = topicKeyMap[showMeTopic];
  const optionIcon = showMeTopic === "Medicine" ? "tablet" : "calendar";
  const questionText = t(`doctor.showMe.topicContent.${topicKey}.question`);
  const optionLabels = [
    t(`doctor.showMe.topicContent.${topicKey}.options.0`),
    t(`doctor.showMe.topicContent.${topicKey}.options.1`),
  ];

  const options = [
    { id: "opt-1", label: optionLabels[0], icon: optionIcon },
    { id: "opt-2", label: optionLabels[1], icon: optionIcon },
  ];

  const toggleCard = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleReexplainStep = (id: string) => {
    setReexplainSteps((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const isReexplain = showMeStatus === "reexplain";

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
        <div>
          <h1 className="text-[32px] sm:text-[42px] font-bold leading-[1.15] tracking-[-1.2px] text-hv-ink">
            {t("doctor.showMe.title")}
          </h1>
          <p className="mt-1 text-[16px] sm:text-[18px] leading-[27px] text-hv-body">
            {t("doctor.summaryClose.patientName")}
          </p>
        </div>
        <Link
          to="/doctor/consultation/HV-042"
          className="min-h-[48px] px-3 py-2 inline-flex items-center text-[15px] font-bold text-hv-sidebar-active hover:underline shrink-0"
        >
          ‹ &nbsp;{t("doctor.showMe.backConsultationBtn")}
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[544px_392px] gap-[24px] items-start">
        {/* Left column */}
        {isReexplain ? (
          /* D9-P · Re-explain picture steps */
          <section className="bg-white border border-hv-border-soft rounded-[18px] p-[23px]">
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              {t("doctor.showMe.pictureStepsHeading")}
            </h2>
            <p className="mt-2 text-[18px] leading-[27px] text-hv-ink">
              {t(`doctor.showMe.topics.${topicKey}`)}
            </p>

            <div className="mt-5 space-y-4">
              {[
                {
                  id: "calendar",
                  title: t(`doctor.showMe.topicContent.${topicKey}.step1Title`),
                  sub: t(`doctor.showMe.topicContent.${topicKey}.step1Detail`),
                  icon: calendarSvg,
                },
                {
                  id: "clock",
                  title: t(`doctor.showMe.topicContent.${topicKey}.step2Title`),
                  sub: t(`doctor.showMe.topicContent.${topicKey}.step2Detail`),
                  icon: clockSvg,
                },
                {
                  id: "place",
                  title: t(`doctor.showMe.topicContent.${topicKey}.step3Title`),
                  sub: t(`doctor.showMe.topicContent.${topicKey}.step3Detail`),
                  icon: pinSvg,
                },
              ].map((step) => {
                const checked = reexplainSteps.includes(step.id);
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => toggleReexplainStep(step.id)}
                    className="w-full min-h-[92px] px-4 py-2 bg-white border border-hv-border-soft rounded-[18px] flex items-center gap-4 text-left hover:bg-hv-page"
                  >
                    <span className="size-[60px] rounded-[12px] bg-hv-mint-chip flex items-center justify-center shrink-0">
                      <img src={step.icon} alt="" width={34} height={34} />
                    </span>
                    <span className="flex-1 min-w-0">
                      <strong className="block text-[16px] font-bold text-hv-ink">
                        {step.title}
                      </strong>
                      <span className="text-[14px] text-hv-body">{step.sub}</span>
                    </span>
                    <span
                      className={`size-[20px] rounded-[4px] border flex items-center justify-center text-[13px] font-bold shrink-0 ${
                        checked
                          ? "bg-[#065f46] border-hv-sidebar-active text-white"
                          : "bg-white border-hv-sidebar-active"
                      }`}
                    >
                      {checked ? "✓" : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          <div className="flex flex-col gap-6">
            {/* What to check */}
            <section className="bg-white border border-hv-border-soft rounded-[18px] p-[23px]">
              <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
                {t("doctor.showMe.whatToCheckHeading")}
              </h2>
              <div className="mt-4 space-y-3">
                {(["Next visit", "Medicine", "Instruction"] as ShowMeTopic[]).map(
                  (topic) => {
                    const selected = showMeTopic === topic;
                    const key = topicKeyMap[topic];
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => {
                          setShowMeTopic(topic);
                          setShowMeStatus("ready");
                        }}
                        className="w-full flex items-center gap-4 py-1 text-left"
                      >
                        <span
                          className={`size-[24px] shrink-0 rounded-full border-2 flex items-center justify-center ${
                            selected ? "border-hv-sidebar-active" : "border-hv-border-btn"
                          }`}
                        >
                          {selected && (
                            <span className="size-[12px] rounded-full bg-hv-sidebar-active" />
                          )}
                        </span>
                        <span
                          className={`text-[16px] font-bold ${
                            selected ? "text-hv-sidebar-active" : "text-hv-body"
                          }`}
                        >
                          {t(`doctor.showMe.topics.${key}`)}
                        </span>
                      </button>
                    );
                  },
                )}
              </div>
            </section>

            {/* Cards to send */}
            <section className="bg-white border border-hv-border-soft rounded-[18px] p-[23px]">
              <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
                {t("doctor.showMe.cardsToSendHeading")}
              </h2>
              <p className="mt-2 text-[18px] leading-[27px] text-hv-ink">
                {questionText}
              </p>

              <div className="mt-4 space-y-4">
                {options.map((opt) => {
                  const checked = selectedIds.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleCard(opt.id)}
                      className="w-full min-h-[92px] px-4 py-2 bg-white border border-hv-border-soft rounded-[18px] flex items-center gap-4 text-left hover:bg-hv-page"
                    >
                      <span className="size-[60px] rounded-[12px] bg-hv-mint-chip flex items-center justify-center shrink-0">
                        <img
                          src={opt.icon === "calendar" ? calendarSvg : tabletSvg}
                          alt=""
                          width={40}
                          height={40}
                        />
                      </span>
                      <span className="flex-1 text-[16px] font-bold text-hv-ink">
                        {opt.label}
                      </span>
                      <span
                        className={`size-[20px] rounded-[4px] border flex items-center justify-center text-[13px] font-bold shrink-0 ${
                          checked
                            ? "bg-[#065f46] border-hv-sidebar-active text-white"
                            : "bg-white border-hv-sidebar-active"
                        }`}
                      >
                        {checked ? "✓" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 text-[14px] text-hv-body">
                {t("doctor.sharedPreview.showMeQ1Prompt")}
              </p>
            </section>
          </div>
        )}

        {/* Right column — Live status */}
        <aside className="bg-white border border-hv-border-soft rounded-[18px] p-[23px] min-h-[600px] flex flex-col justify-between">
          <div>
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              {t("doctor.showMe.liveStatusHeading")}
            </h2>

            {showMeStatus === "ready" && (
              <>
                <div className="mt-8 min-h-[40px] px-3 py-1.5 rounded-[12px] bg-[#f0f3f1] flex items-center">
                  <span className="text-[12px] text-hv-body">
                    {t("doctor.showMe.badgeReady")}
                  </span>
                </div>
                <p className="mt-6 text-[23px] font-bold leading-[30px] text-hv-body">
                  {t("doctor.showMe.cardsToSendHeading")}
                </p>
                <button
                  type="button"
                  onClick={() => void startRealShowMeSession(selectedIds)}
                  className="mt-10 w-full min-h-[52px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold"
                >
                  {t("doctor.showMe.sendCheckBtn")}
                </button>
              </>
            )}

            {showMeStatus === "waiting" && (
              <>
                <div className="mt-8 min-h-[40px] px-3 py-1.5 rounded-[12px] bg-hv-status-warn-bg flex items-center">
                  <span className="text-[12px] text-hv-status-warn-text">
                    {t("doctor.showMe.badgeWaiting")}
                  </span>
                </div>
                <p className="mt-6 text-[23px] font-bold leading-[30px] text-hv-ink">
                  {t("doctor.showMe.sendingCheckBtn")}
                </p>
                {user?.role !== "DOCTOR" && (
                  <button
                    type="button"
                    onClick={() => setShowMeStatus("matched")}
                    className="mt-10 w-full min-h-[52px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold"
                  >
                    {t("doctor.showMe.simMatchedBtn")}
                  </button>
                )}
              </>
            )}

            {showMeStatus === "matched" && (
              <>
                <div className="mt-8 min-h-[40px] px-3 py-1.5 rounded-[12px] bg-hv-mint-chip flex items-center">
                  <span className="text-[12px] text-hv-sidebar-active">
                    {t("doctor.showMe.badgeMatched")}
                  </span>
                </div>
                <p className="mt-6 text-[23px] font-bold leading-[30px] text-hv-sidebar-active">
                  {t("doctor.showMe.badgeMatched")} · {options[0].label}
                </p>
                {showMeResponses.length > 0 && (
                  <p className="mt-2 text-[13px] text-hv-muted">
                    {showMeResponses
                      .map((r) => `${r.questionKey}: ${r.selectedChoice}`)
                      .join(" · ")}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowMeConfirmed(true);
                    navigate("/doctor/care-plan");
                  }}
                  className="mt-10 w-full min-h-[52px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold"
                >
                  {t("doctor.carePlan.title")} →
                </button>
                <p className="mt-6 text-[14px] text-hv-body">
                  {t("clinicalReviewGlossary.showMeNotConsentTitle")}
                </p>
              </>
            )}

            {(showMeStatus === "wrong" || showMeStatus === "not_sure") && (
              <>
                <div className="mt-8 min-h-[40px] px-3 py-1.5 rounded-[12px] bg-hv-status-warn-bg flex items-center">
                  <span className="text-[12px] text-hv-status-warn-text">
                    {showMeStatus === "not_sure"
                      ? t("doctor.showMe.badgeNotSure")
                      : t("doctor.showMe.badgeWrong")}
                  </span>
                </div>
                <p className="mt-6 text-[23px] font-bold leading-[30px] text-hv-status-warn-text">
                  {showMeStatus === "not_sure"
                    ? t("doctor.showMe.badgeNotSure")
                    : t("doctor.showMe.badgeWrong")}
                </p>
                <div className="mt-8 space-y-3">
                  <button
                    type="button"
                    onClick={() =>
                      void triggerDoctorShowMeAction("REEXPLAIN", reexplainSteps)
                    }
                    className="w-full min-h-[52px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold"
                  >
                    {t("doctor.showMe.askAnotherWayBtn")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void triggerDoctorShowMeAction("WAITING")}
                    className="w-full min-h-[52px] px-4 py-2 bg-white border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[16px] font-bold hover:bg-hv-mint-card/40"
                  >
                    {t("doctor.layout.tryAgainBtn")}
                  </button>
                </div>
              </>
            )}

            {showMeStatus === "reexplain" && (
              <>
                <div className="mt-8 min-h-[40px] px-3 py-1.5 rounded-[12px] bg-[#f0f3f1] flex items-center">
                  <span className="text-[12px] text-hv-body">
                    {t("doctor.showMe.badgeReady")}
                  </span>
                </div>
                <p className="mt-6 text-[23px] font-bold leading-[30px] text-hv-body">
                  {t("doctor.showMe.pictureStepsHeading")}
                </p>
                <div className="mt-10 space-y-3">
                  <button
                    type="button"
                    onClick={() => void triggerDoctorShowMeAction("COMPLETED")}
                    className="w-full min-h-[52px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold"
                  >
                    {t("doctor.showMe.sendCheckBtn")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMeStatus("ready")}
                    className="text-[14px] text-hv-sidebar-active underline pt-2"
                  >
                    {t("common.cancel")}
                  </button>
                </div>
              </>
            )}
          </div>

          {user?.role !== "DOCTOR" && (
            <div className="pt-5 border-t border-hv-border-soft/70">
            <p className="text-[12px] text-hv-body mb-2">
              {t("doctor.showMe.presenterSimLabel")}
            </p>
            <div className="flex flex-col items-start gap-2 text-[14px] text-hv-sidebar-active">
              {showMeStatus !== "matched" && (
                <button
                  type="button"
                  onClick={() => setShowMeStatus("matched")}
                  className="hover:underline"
                >
                  {t("doctor.showMe.simMatchedBtn")}
                </button>
              )}
              {showMeStatus !== "wrong" && (
                <button
                  type="button"
                  onClick={() => setShowMeStatus("wrong")}
                  className="hover:underline"
                >
                  {t("doctor.showMe.simWrongBtn")}
                </button>
              )}
              {showMeStatus !== "not_sure" && (
                <button
                  type="button"
                  onClick={() => setShowMeStatus("not_sure")}
                  className="hover:underline"
                >
                  {t("doctor.showMe.simNotSureBtn")}
                </button>
              )}
            </div>
          </div>
          )}
        </aside>
      </div>

      <p className="mt-5 text-[14px] text-hv-body">
        {t("clinicalReviewGlossary.showMeNotConsentDetail")}
      </p>
    </>
  );
}
