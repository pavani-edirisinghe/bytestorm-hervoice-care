import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import gentleTouchSvg from "../../assets/figma/exam-gentle-touch.svg";
import pressureFingerSvg from "../../assets/figma/exam-pressure-finger.svg";
import pressureMarksSvg from "../../assets/figma/exam-pressure-marks.svg";
import pressureSurfaceSvg from "../../assets/figma/exam-pressure-surface.svg";
import tickSvg from "../../assets/figma/icon-tick.svg";
import { useAuth } from "../../context/AuthContext";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import type { ExamConsentState } from "@hervoice/shared";

/**
 * D8 · Exam Communication Support, D8-W · Waiting, D8-Y · Patient Said YES,
 * D8-T · Patient Said WAIT, D8-S · Patient Said STOP
 */
export function ExamConsentPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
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
      label: t("doctor.examConsent.statusNotSent"),
      bg: "bg-[#f1f3f2]",
      text: "text-hv-body",
    },
    waiting: {
      label: t("doctor.examConsent.statusWaiting"),
      bg: "bg-hv-status-warn-bg",
      text: "text-hv-status-warn-text",
      message: t("doctor.examConsent.waitingPatientSub"),
      msgColor: "text-hv-ink",
    },
    yes: {
      label: t("doctor.examConsent.statusYes"),
      bg: "bg-hv-mint-chip",
      text: "text-hv-sidebar-active",
      message: t("doctor.examConsent.statusYes"),
      msgColor: "text-hv-sidebar-active",
    },
    wait: {
      label: t("doctor.examConsent.statusWait"),
      bg: "bg-hv-status-warn-bg",
      text: "text-hv-status-warn-text",
      message: t("doctor.examConsent.statusWait"),
      msgColor: "text-hv-status-warn-text",
    },
    stop: {
      label: t("doctor.examConsent.statusStop"),
      bg: "bg-hv-alert-bg",
      text: "text-hv-alert-text",
    },
  };

  const current = statusPill[examConsentStatus];

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
        <div>
          <h1 className="text-[32px] sm:text-[42px] font-bold leading-[1.15] tracking-[-1.2px] text-hv-ink">
            {t("doctor.examConsent.title")}
          </h1>
          <p className="mt-1 text-[16px] sm:text-[18px] leading-[27px] text-hv-body">
            {t("doctor.summaryClose.patientName")}
          </p>
        </div>
        <Link
          to="/doctor/consultation/HV-042"
          className="min-h-[48px] px-3 py-2 inline-flex items-center text-[15px] font-bold text-hv-sidebar-active hover:underline shrink-0"
        >
          ‹ &nbsp;{t("doctor.examConsent.backConsultationBtn")}
        </Link>
      </div>

      {examConsentStatus === "stop" && (
        <div
          role="alert"
          className="mb-5 max-w-[960px] bg-hv-alert-text text-white rounded-[16px] px-6 py-4"
        >
          <p className="text-[16px] font-bold">
            {t("clinicalReviewGlossary.examConsentStopMeansStop")}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[544px_392px] gap-[24px] items-start">
        {/* Left card — What the patient will see */}
        <section className="bg-white border border-hv-border-soft rounded-[18px] p-[23px] min-h-[544px]">
          <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
            {t("doctor.examConsent.patientWillSeeEyebrow")}
          </h2>

          <div className="mt-4 bg-hv-status-warn-bg border border-hv-gold-border rounded-[18px] px-4 py-2">
            <p className="text-[14px] leading-[21px] text-hv-status-warn-text">
              {t("doctor.examConsent.femalePreferredTitle")}
            </p>
          </div>

          <p className="mt-6 text-[18px] leading-[27px] text-hv-ink">
            {t("doctor.examConsent.stepExamineTitle")}
          </p>

          {/* Horizontal 3-step picture strip */}
          <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
            <div className="bg-hv-mint-chip rounded-[24px] w-[176px] sm:w-[196px] min-h-[176px] shrink-0 flex flex-col items-center justify-center p-4">
              <img src={gentleTouchSvg} alt="" width={56} height={56} />
              <p className="mt-4 text-[17px] text-hv-ink text-center leading-snug">
                {t("doctor.examConsent.stepGentleTitle")}
              </p>
            </div>

            <div className="bg-hv-mint-chip rounded-[24px] w-[176px] sm:w-[196px] min-h-[176px] shrink-0 flex flex-col items-center justify-center p-4">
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
              <p className="mt-4 text-[17px] text-hv-ink text-center leading-snug">
                {t("doctor.examConsent.stepPressureTitle")}
              </p>
            </div>

            <div className="bg-hv-mint-chip rounded-[24px] w-[176px] sm:w-[196px] min-h-[176px] shrink-0 flex flex-col items-center justify-center p-4">
              <img src={tickSvg} alt="" width={56} height={56} />
              <p className="mt-4 text-[17px] text-hv-ink text-center leading-snug">
                {t("doctor.examConsent.stepFinishedTitle")}
              </p>
            </div>
          </div>

          <dl className="mt-6 space-y-4">
            <div className="grid grid-cols-[110px_1fr] gap-3">
              <dt className="text-[15px] font-bold text-hv-ink">
                {t("doctor.examConsent.whyBtn")}
              </dt>
              <dd className="text-[14px] leading-[21px] text-hv-body">
                {t("doctor.examConsent.whyDetail")}
              </dd>
            </div>
            <div className="grid grid-cols-[110px_1fr] gap-3">
              <dt className="text-[15px] font-bold text-hv-ink">
                {t("doctor.examConsent.howLongBtn")}
              </dt>
              <dd className="text-[14px] leading-[21px] text-hv-body">
                {t("doctor.examConsent.howLongDetail")}
              </dd>
            </div>
            <div className="grid grid-cols-[110px_1fr] gap-3">
              <dt className="text-[15px] font-bold text-hv-ink">
                {t("doctor.examConsent.whoBtn")}
              </dt>
              <dd className="text-[14px] leading-[21px] text-hv-body">
                {t("doctor.examConsent.whoDetail")}
              </dd>
            </div>
          </dl>
        </section>

        {/* Right card — Live status */}
        <aside className="bg-white border border-hv-border-soft rounded-[18px] p-[23px] min-h-[544px] flex flex-col justify-between">
          <div>
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              {t("doctor.examConsent.liveStatusHeading")}
            </h2>

            <div
              className={`mt-8 min-h-[64px] w-full max-w-[300px] rounded-[24px] px-6 py-2 flex items-center ${current.bg}`}
            >
              <span className={`text-[20px] font-bold leading-snug ${current.text}`}>
                {current.label}
              </span>
            </div>

            {current.message && (
              <p className={`mt-6 text-[20px] font-bold leading-[28px] ${current.msgColor}`}>
                {current.message}
              </p>
            )}

            <button
              type="button"
              onClick={sendExamConsentRequest}
              className="mt-10 w-full min-h-[52px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
            >
              {examConsentStatus === "not_sent"
                ? t("doctor.examConsent.sendToPatientBtn")
                : t("doctor.examConsent.sentResendBtn")}
            </button>
          </div>

          {user?.role !== "DOCTOR" && (
            <div className="pt-6 border-t border-hv-border-soft/70">
              <p className="text-[12px] text-hv-body mb-3">
                {t("doctor.examConsent.simPatientChoiceLabel")}
              </p>
              <div className="flex flex-wrap gap-4 text-[14px]">
                <button
                  type="button"
                  onClick={() => setExamConsentStatus("yes")}
                  className={
                    examConsentStatus === "yes"
                      ? "text-hv-body font-bold"
                      : "text-hv-sidebar-active underline"
                  }
                >
                  {t("doctor.examConsent.simYesBtn")}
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
                  {t("doctor.examConsent.simWaitBtn")}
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
                  {t("doctor.examConsent.simStopBtn")}
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>

      <p className="mt-5 text-[14px] font-semibold text-hv-ink">
        {t("doctor.examConsent.communicationAidNotice")}
      </p>
      <p className="mt-1 text-[14px] text-hv-body">
        {t("clinicalReviewGlossary.examConsentCanChangeMind")}{" "}
        {t("clinicalReviewGlossary.examConsentAskBeforeTouch")}
      </p>
    </>
  );
}
