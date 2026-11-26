import { Link } from "react-router-dom";
import gentleTouchSvg from "../../assets/figma/exam-gentle-touch.svg";
import pressureFingerSvg from "../../assets/figma/exam-pressure-finger.svg";
import pressureMarksSvg from "../../assets/figma/exam-pressure-marks.svg";
import pressureSurfaceSvg from "../../assets/figma/exam-pressure-surface.svg";
import tickSvg from "../../assets/figma/icon-tick.svg";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import type { ExamConsentState } from "../../types";

/**
 * D8 · Exam Consent, D8-W · Waiting, D8-Y · Patient Said YES,
 * D8-T · Patient Said WAIT, D8-S · Patient Said STOP
 */
export function ExamConsentPage() {
  const {
    examConsentStatus,
    setExamConsentStatus,
    sendExamConsentRequest,
  } = useDoctorWorkflow();

  const statusPill: Record<
    ExamConsentState,
    { label: string; bg: string; text: string; message?: string; msgColor?: string }
  > = {
    not_sent: {
      label: "Not sent yet",
      bg: "bg-[#f1f3f2]",
      text: "text-hv-body",
    },
    waiting: {
      label: "Waiting",
      bg: "bg-hv-status-warn-bg",
      text: "text-hv-status-warn-text",
      message: "Waiting for Anjali's response on her phone.",
      msgColor: "text-hv-ink",
    },
    yes: {
      label: "YES",
      bg: "bg-hv-mint-chip",
      text: "text-hv-sidebar-active",
      message: "YES. Examination can begin.",
      msgColor: "text-hv-sidebar-active",
    },
    wait: {
      label: "WAIT",
      bg: "bg-hv-status-warn-bg",
      text: "text-hv-status-warn-text",
      message: "Please wait before continuing.",
      msgColor: "text-hv-status-warn-text",
    },
    stop: {
      label: "STOP",
      bg: "bg-hv-alert-bg",
      text: "text-hv-alert-text",
    },
  };

  const current = statusPill[examConsentStatus];

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
        <div>
          <h1 className="text-[32px] sm:text-[44px] font-bold leading-[1.12] tracking-[-1.6px] text-hv-ink">
            Examination consent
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

      {examConsentStatus === "stop" && (
        <div
          role="alert"
          className="mb-5 max-w-[960px] bg-hv-alert-text text-white rounded-[16px] px-6 py-4"
        >
          <p className="text-[16px] font-bold">
            Patient stopped the examination. Nothing proceeds until the patient says yes
            again.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[544px_392px] gap-[24px] items-start">
        {/* Left card — What the patient will see */}
        <section className="bg-white border border-hv-border-soft rounded-[18px] p-[23px] min-h-[544px]">
          <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
            What the patient will see
          </h2>

          <div className="mt-4 bg-hv-status-warn-bg border border-hv-gold-border rounded-[18px] px-4 py-2">
            <p className="text-[14px] leading-[21px] text-hv-status-warn-text">
              Patient prefers a female doctor or nurse
            </p>
          </div>

          <p className="mt-6 text-[18px] leading-[27px] text-hv-ink">
            Examine your stomach
          </p>

          {/* Horizontal 3-step picture strip */}
          <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
            <div className="bg-hv-mint-chip rounded-[24px] w-[176px] sm:w-[196px] h-[176px] shrink-0 flex flex-col items-center justify-center p-4">
              <img src={gentleTouchSvg} alt="" width={56} height={56} />
              <p className="mt-4 text-[20px] text-hv-ink text-center">Gentle touch</p>
            </div>

            <div className="bg-hv-mint-chip rounded-[24px] w-[176px] sm:w-[196px] h-[176px] shrink-0 flex flex-col items-center justify-center p-4">
              <div className="relative size-[56px] flex items-center justify-center">
                <img src={pressureFingerSvg} alt="" className="w-[28px] h-[28px]" />
                <img
                  src={pressureMarksSvg}
                  alt=""
                  className="absolute bottom-[12px] w-[28px] h-[6px]"
                />
                <img
                  src={pressureSurfaceSvg}
                  alt=""
                  className="absolute bottom-[6px] w-[28px] h-[4px]"
                />
              </div>
              <p className="mt-4 text-[20px] text-hv-ink text-center">Light pressure</p>
            </div>

            <div className="bg-hv-mint-chip rounded-[24px] w-[176px] sm:w-[196px] h-[176px] shrink-0 flex flex-col items-center justify-center p-4">
              <img src={tickSvg} alt="" width={56} height={56} />
              <p className="mt-4 text-[20px] text-hv-ink text-center">Finished</p>
            </div>
          </div>

          <dl className="mt-6 space-y-4">
            <div className="grid grid-cols-[100px_1fr] gap-3">
              <dt className="text-[16px] font-bold text-hv-ink">Why</dt>
              <dd className="text-[14px] leading-[21px] text-hv-body">
                To find where the pain comes from.
              </dd>
            </div>
            <div className="grid grid-cols-[100px_1fr] gap-3">
              <dt className="text-[16px] font-bold text-hv-ink">How long</dt>
              <dd className="text-[14px] leading-[21px] text-hv-body">
                About 2 minutes. You can stop at any time.
              </dd>
            </div>
            <div className="grid grid-cols-[100px_1fr] gap-3">
              <dt className="text-[16px] font-bold text-hv-ink">Who</dt>
              <dd className="text-[14px] leading-[21px] text-hv-body">
                Dr. Silva. A nurse can be there if you ask.
              </dd>
            </div>
          </dl>
        </section>

        {/* Right card — Live status */}
        <aside className="bg-white border border-hv-border-soft rounded-[18px] p-[23px] min-h-[544px] flex flex-col justify-between">
          <div>
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              Live status
            </h2>

            <div
              className={`mt-8 h-[64px] w-[280px] rounded-[24px] px-6 flex items-center ${current.bg}`}
            >
              <span className={`text-[24px] leading-[36px] ${current.text}`}>
                {current.label}
              </span>
            </div>

            {current.message && (
              <p className={`mt-6 text-[22px] font-bold leading-[30px] ${current.msgColor}`}>
                {current.message}
              </p>
            )}

            <button
              type="button"
              onClick={sendExamConsentRequest}
              className="mt-10 w-full h-[52px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
            >
              {examConsentStatus === "not_sent"
                ? "Send to patient"
                : examConsentStatus === "stop"
                  ? "Ask patient to confirm again"
                  : "Send consent prompt again"}
            </button>
          </div>

          <div className="pt-6 border-t border-hv-border-soft/70">
            <p className="text-[12px] text-hv-body mb-3">
              Presenter (simulate patient phone response)
            </p>
            <div className="flex flex-wrap gap-5 text-[14px]">
              <button
                type="button"
                onClick={() => setExamConsentStatus("yes")}
                className={
                  examConsentStatus === "yes"
                    ? "text-hv-body font-bold"
                    : "text-hv-sidebar-active underline"
                }
              >
                Show: YES
              </button>
              <button
                type="button"
                onClick={() => setExamConsentStatus("wait")}
                className={
                  examConsentStatus === "wait"
                    ? "text-hv-body font-bold"
                    : "text-hv-sidebar-active underline"
                }
              >
                Show: WAIT
              </button>
              <button
                type="button"
                onClick={() => setExamConsentStatus("stop")}
                className={
                  examConsentStatus === "stop"
                    ? "text-hv-body font-bold"
                    : "text-hv-sidebar-active underline"
                }
              >
                Show: STOP
              </button>
            </div>
          </div>
        </aside>
      </div>

      <p className="mt-5 text-[14px] text-hv-body">
        She can change her mind at any time. Simulated consent preview only.
      </p>
    </>
  );
}
