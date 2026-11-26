import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import calendarSvg from "../../assets/figma/icon-calendar.svg";
import clockSvg from "../../assets/figma/icon-clock.svg";
import pinSvg from "../../assets/figma/icon-pin.svg";
import tabletSvg from "../../assets/figma/icon-tablet.svg";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import type { ShowMeTopic } from "../../types";

interface TopicConfig {
  question: string;
  options: { id: string; label: string; correct: boolean; icon: "calendar" | "tablet" }[];
}

const topicConfigs: Record<ShowMeTopic, TopicConfig> = {
  "Next visit": {
    question: "When is your next visit?",
    options: [
      { id: "opt-1", label: "23 November, 10:30", correct: true, icon: "calendar" },
      { id: "opt-2", label: "30 November", correct: false, icon: "calendar" },
    ],
  },
  Medicine: {
    question: "When do you take your medicine?",
    options: [
      { id: "opt-1", label: "Morning & night after meals", correct: true, icon: "tablet" },
      { id: "opt-2", label: "Once a week before sleep", correct: false, icon: "tablet" },
    ],
  },
  Instruction: {
    question: "What should you do if fever starts?",
    options: [
      { id: "opt-1", label: "Come back or call clinic", correct: true, icon: "calendar" },
      { id: "opt-2", label: "Wait for two weeks", correct: false, icon: "calendar" },
    ],
  },
};

/**
 * D9 · Show-Me Setup, D9-W · Waiting, D9-M · Matched,
 * D9-X · Wrong, D9-N · Not sure, D9-P · Re-explain
 */
export function ShowMeCheckPage() {
  const navigate = useNavigate();
  const {
    showMeTopic,
    setShowMeTopic,
    showMeStatus,
    setShowMeStatus,
    setShowMeConfirmed,
  } = useDoctorWorkflow();

  const [selectedIds, setSelectedIds] = useState<string[]>(["opt-1"]);
  const [reexplainSteps, setReexplainSteps] = useState<string[]>([
    "calendar",
    "clock",
    "place",
  ]);

  const config = topicConfigs[showMeTopic];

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
          <h1 className="text-[32px] sm:text-[44px] font-bold leading-[1.12] tracking-[-1.6px] text-hv-ink">
            Show-Me Check
          </h1>
          <p className="mt-1 text-[16px] sm:text-[18px] leading-[27px] text-hv-body">
            Anjali Perera
          </p>
        </div>
        <Link
          to="/doctor/consultation/HV-042"
          className="h-[48px] px-3 inline-flex items-center text-[16px] font-bold text-hv-sidebar-active hover:underline shrink-0"
        >
          ‹ &nbsp;Back to consultation
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[544px_392px] gap-[24px] items-start">
        {/* Left column */}
        {isReexplain ? (
          /* D9-P · Re-explain picture steps */
          <section className="bg-white border border-hv-border-soft rounded-[18px] p-[23px]">
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              Picture steps
            </h2>
            <p className="mt-2 text-[18px] leading-[27px] text-hv-ink">Your next visit</p>

            <div className="mt-5 space-y-4">
              {[
                { id: "calendar", title: "1. Calendar", sub: "23 November", icon: calendarSvg },
                { id: "clock", title: "2. Clock", sub: "10:30 AM", icon: clockSvg },
                {
                  id: "place",
                  title: "3. Place",
                  sub: "Kandy Teaching Clinic",
                  icon: pinSvg,
                },
              ].map((step) => {
                const checked = reexplainSteps.includes(step.id);
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => toggleReexplainStep(step.id)}
                    className="w-full h-[92px] px-4 bg-white border border-hv-border-soft rounded-[18px] flex items-center gap-4 text-left hover:bg-hv-page"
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
                      className={`size-[20px] rounded-[4px] border flex items-center justify-center text-[13px] font-bold ${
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

            <p className="mt-5 text-[14px] text-hv-body">
              {reexplainSteps.length === 3
                ? "All three picture steps selected"
                : `${reexplainSteps.length} picture steps selected`}
            </p>
          </section>
        ) : (
          <div className="flex flex-col gap-6">
            {/* What to check */}
            <section className="bg-white border border-hv-border-soft rounded-[18px] p-[23px]">
              <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
                What to check
              </h2>
              <div className="mt-4 space-y-3">
                {(["Next visit", "Medicine", "Instruction"] as ShowMeTopic[]).map(
                  (topic) => {
                    const selected = showMeTopic === topic;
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
                          className={`size-[24px] rounded-full border-2 flex items-center justify-center ${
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
                          {topic}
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
                Cards to send
              </h2>
              <p className="mt-2 text-[18px] leading-[27px] text-hv-ink">
                {config.question}
              </p>

              <div className="mt-4 space-y-4">
                {config.options.map((opt) => {
                  const checked = selectedIds.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleCard(opt.id)}
                      className="w-full h-[92px] px-4 bg-white border border-hv-border-soft rounded-[18px] flex items-center gap-4 text-left hover:bg-hv-page"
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
                        className={`size-[20px] rounded-[4px] border flex items-center justify-center text-[13px] font-bold ${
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
                Tap the picture that matches.
              </p>
            </section>
          </div>
        )}

        {/* Right column — Live status */}
        <aside className="bg-white border border-hv-border-soft rounded-[18px] p-[23px] min-h-[600px] flex flex-col justify-between">
          <div>
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              Live status
            </h2>

            {showMeStatus === "ready" && (
              <>
                <div className="mt-8 h-[40px] px-3 rounded-[12px] bg-[#f0f3f1] flex items-center">
                  <span className="text-[12px] text-hv-body">Ready</span>
                </div>
                <p className="mt-6 text-[25px] font-bold leading-[32px] text-hv-body">
                  Choose the cards to send.
                </p>
                <button
                  type="button"
                  onClick={() => setShowMeStatus("waiting")}
                  className="mt-10 w-full h-[52px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold"
                >
                  Send to patient
                </button>
              </>
            )}

            {showMeStatus === "waiting" && (
              <>
                <div className="mt-8 h-[40px] px-3 rounded-[12px] bg-hv-status-warn-bg flex items-center">
                  <span className="text-[12px] text-hv-status-warn-text">Waiting</span>
                </div>
                <p className="mt-6 text-[25px] font-bold leading-[32px] text-hv-ink">
                  Sent to Anjali. Waiting for her answer.
                </p>
                <button
                  type="button"
                  onClick={() => setShowMeStatus("matched")}
                  className="mt-10 w-full h-[52px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold"
                >
                  Simulate matched answer
                </button>
              </>
            )}

            {showMeStatus === "matched" && (
              <>
                <div className="mt-8 h-[40px] px-3 rounded-[12px] bg-hv-mint-chip flex items-center">
                  <span className="text-[12px] text-hv-sidebar-active">Matched</span>
                </div>
                <p className="mt-6 text-[25px] font-bold leading-[32px] text-hv-sidebar-active">
                  Matched. She chose {config.options[0].label.split(",")[0]}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowMeConfirmed(true);
                    navigate("/doctor/care-plan");
                  }}
                  className="mt-10 w-full h-[52px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold"
                >
                  Mark understanding confirmed
                </button>
                <p className="mt-6 text-[14px] text-hv-body">
                  This is not medical consent.
                </p>
              </>
            )}

            {(showMeStatus === "wrong" || showMeStatus === "not_sure") && (
              <>
                <div className="mt-8 h-[40px] px-3 rounded-[12px] bg-hv-status-warn-bg flex items-center">
                  <span className="text-[12px] text-hv-status-warn-text">
                    {showMeStatus === "not_sure" ? "Not sure" : "Explain again"}
                  </span>
                </div>
                <p className="mt-6 text-[25px] font-bold leading-[32px] text-hv-status-warn-text">
                  {showMeStatus === "not_sure"
                    ? "She tapped Not sure. Let's explain again."
                    : "She chose 30 November. Let's explain again."}
                </p>
                <div className="mt-8 space-y-3">
                  <button
                    type="button"
                    onClick={() => setShowMeStatus("reexplain")}
                    className="w-full h-[52px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold"
                  >
                    Re-explain with pictures
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMeStatus("waiting")}
                    className="w-full h-[52px] bg-white border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[16px] font-bold hover:bg-hv-mint-card/40"
                  >
                    Try again
                  </button>
                </div>
              </>
            )}

            {showMeStatus === "reexplain" && (
              <>
                <div className="mt-8 h-[40px] px-3 rounded-[12px] bg-[#f0f3f1] flex items-center">
                  <span className="text-[12px] text-hv-body">Ready</span>
                </div>
                <p className="mt-6 text-[25px] font-bold leading-[32px] text-hv-body">
                  Re-explain with pictures
                </p>
                <div className="mt-10 space-y-3">
                  <button
                    type="button"
                    onClick={() => setShowMeStatus("matched")}
                    className="w-full h-[52px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold"
                  >
                    Send re-explanation
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMeStatus("ready")}
                    className="text-[14px] text-hv-sidebar-active underline pt-2"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="pt-5 border-t border-hv-border-soft/70">
            <p className="text-[12px] text-hv-body mb-2">Presenter</p>
            <div className="flex flex-col items-start gap-2 text-[14px] text-hv-sidebar-active">
              {showMeStatus !== "matched" && (
                <button
                  type="button"
                  onClick={() => setShowMeStatus("matched")}
                  className="hover:underline"
                >
                  Show: Matched
                </button>
              )}
              {showMeStatus !== "wrong" && (
                <button
                  type="button"
                  onClick={() => setShowMeStatus("wrong")}
                  className="hover:underline"
                >
                  Show: Wrong
                </button>
              )}
              {showMeStatus !== "not_sure" && (
                <button
                  type="button"
                  onClick={() => setShowMeStatus("not_sure")}
                  className="hover:underline"
                >
                  Show: Not sure
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>

      <p className="mt-5 text-[14px] text-hv-body">
        This does not replace consent or an interpreter.
      </p>
    </>
  );
}
