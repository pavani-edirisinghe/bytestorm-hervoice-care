import { useState } from "react";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import iconTick from "../../assets/figma/icon-tick.svg";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import type { ExamConsentState, ShowMeStatus } from "@hervoice/shared";

function getUnderstandingBadge(
  status: ShowMeStatus,
  t: TFunction,
): {
  label: string;
  bgClass: string;
  textClass: string;
} {
  switch (status) {
    case "matched":
      return {
        label: t("doctor.summaryClose.badgeMatched"),
        bgClass: "bg-[#e3f3e9]",
        textClass: "text-[#136957]",
      };
    case "waiting":
      return {
        label: t("doctor.summaryClose.badgeWaiting"),
        bgClass: "bg-[#fff5d9]",
        textClass: "text-[#8a6116]",
      };
    case "wrong":
    case "not_sure":
      return {
        label:
          status === "wrong"
            ? t("doctor.summaryClose.badgeNeedsReview")
            : t("doctor.summaryClose.badgeNotSure"),
        bgClass: "bg-[#fff5d9]",
        textClass: "text-[#8a6116]",
      };
    case "reexplain":
      return {
        label: t("doctor.summaryClose.badgeReexplaining"),
        bgClass: "bg-[#eaf7f1]",
        textClass: "text-[#136957]",
      };
    default:
      return {
        label: t("doctor.summaryClose.badgeReady"),
        bgClass: "bg-[#e3f3e9]",
        textClass: "text-[#136957]",
      };
  }
}

function getConsentLine(
  status: ExamConsentState,
  respondedAt: string | null,
  t: TFunction,
): { text: string; toneClass: string } {
  const time = respondedAt ?? "10:44 AM";
  switch (status) {
    case "yes":
      return {
        text: t("doctor.summaryClose.consentYes", { time }),
        toneClass: "text-[#136957]",
      };
    case "wait":
      return {
        text: t("doctor.summaryClose.consentWait", { time }),
        toneClass: "text-[#8a6116]",
      };
    case "stop":
      return {
        text: t("doctor.summaryClose.consentStop", { time }),
        toneClass: "text-[#b42c32]",
      };
    case "waiting":
      return {
        text: t("doctor.summaryClose.consentWaiting"),
        toneClass: "text-[#8a6116]",
      };
    default:
      return {
        text: t("doctor.summaryClose.consentDefault", { time }),
        toneClass: "text-[#136957]",
      };
  }
}

export function SummaryClosePage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
    carePlan,
    showMeStatus,
    examConsentStatus,
    examConsentAskedAt,
    examConsentRespondedAt,
    closureSummary,
    completeConsultationSession,
  } = useDoctorWorkflow();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  const understanding = getUnderstandingBadge(showMeStatus, t);
  const consentLine = getConsentLine(examConsentStatus, examConsentRespondedAt, t);

  const handleConfirmClose = async () => {
    setClosing(true);
    try {
      await completeConsultationSession();
      setConfirmOpen(false);
      navigate("/doctor/session-completed");
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="mx-auto max-w-[960px] pb-10">
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serifDisplay text-[36px] leading-[1.15] text-[#103b34]">
            {t("doctor.summaryClose.title")}
          </h1>
          <p className="mt-1.5 text-[18px] text-[#49645b]">
            {t("doctor.summaryClose.patientName")}
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-[#d5e5dc] bg-[#eaf7f1] px-3.5 py-1.5 text-[12px] font-semibold text-[#136957]">
          {t("doctor.summaryClose.simReviewBadge")}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Card 1: Care summary */}
        <section className="flex flex-col justify-between rounded-[18px] border border-[#d5e5dc] bg-white p-6">
          <div>
            <h2 className="text-[20px] font-bold text-[#103b34]">
              {t("doctor.summaryClose.careSummaryHeading")}
            </h2>

            <div className="mt-5">
              <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
                {t("doctor.summaryClose.nextVisitEyebrow")}
              </p>
              <p className="mt-1 text-[17px] font-semibold text-[#103b34]">
                {carePlan.nextVisitLabel}
              </p>
            </div>

            <div className="mt-5">
              <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
                {t("doctor.summaryClose.medicinePlanEyebrow")}
              </p>
              <ul className="mt-2 space-y-2">
                {carePlan.medicines.map((med) => (
                  <li
                    key={med.id}
                    className="rounded-[12px] bg-[#f6f9f4] px-3.5 py-2.5 text-[15px] text-[#103b34]"
                  >
                    <span className="font-semibold">{med.timeOfDay}</span> ·{" "}
                    {med.instruction}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-5 border-t border-[#e7f0eb] pt-3.5 text-[14px] text-[#49645b]">
            {carePlan.clinicName}
          </p>
        </section>

        {/* Card 2: Understanding result */}
        <section className="flex flex-col justify-between rounded-[18px] border border-[#d5e5dc] bg-white p-6">
          <div>
            <h2 className="text-[20px] font-bold text-[#103b34]">
              {t("doctor.summaryClose.understandingHeading")}
            </h2>

            <div
              className={`mt-5 inline-flex items-center gap-2.5 rounded-[12px] px-4 py-3 text-[16px] font-semibold ${understanding.bgClass} ${understanding.textClass}`}
            >
              <img src={iconTick} alt="" className="h-5 w-5" />
              <span>{understanding.label}</span>
            </div>

            <p className="mt-4 text-[18px] font-medium text-[#103b34]">
              {t("clinicalReviewGlossary.showMeNotConsentTitle")}
            </p>
          </div>

          <p className="mt-5 text-[14px] text-[#49645b]">
            {t("clinicalReviewGlossary.showMeNotConsentPlain")}
          </p>
        </section>

        {/* Card 3: Examination consent log */}
        <section className="rounded-[18px] border border-[#d5e5dc] bg-white p-6">
          <h2 className="text-[20px] font-bold text-[#103b34]">
            {t("doctor.summaryClose.examConsentLogHeading")}
          </h2>
          <div className="mt-5 space-y-2.5 text-[16px]">
            <p className="text-[#49645b]">
              {t("doctor.summaryClose.askedAt", {
                time: examConsentAskedAt ?? "10:41 AM",
              })}
            </p>
            <p className={`font-semibold ${consentLine.toneClass}`}>
              {consentLine.text}
            </p>
          </div>
        </section>

        {/* Card 4: Sharing log */}
        <section className="rounded-[18px] border border-[#d5e5dc] bg-white p-6">
          <h2 className="text-[20px] font-bold text-[#103b34]">
            {t("doctor.summaryClose.sharingLogHeading")}
          </h2>
          <div className="mt-5 space-y-2 text-[16px] text-[#49645b]">
            <p>
              {closureSummary?.sharingSummary?.openedAt
                ? new Date(closureSummary.sharingSummary.openedAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : t("doctor.summaryClose.cardOpenedAt")}
            </p>
            <p>{t("doctor.summaryClose.retentionPreservedNotice")}</p>
            <p className="font-semibold text-[#103b34]">
              {closureSummary?.sharingSummary
                ? t("doctor.summaryClose.itemsShared")
                : t("doctor.summaryClose.itemsShared")}
            </p>
          </div>
        </section>
      </div>

      <div className="mt-8 flex flex-col items-start gap-4">
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="min-h-[56px] w-full max-w-[400px] rounded-[14px] border border-[#b42c32] bg-white px-6 py-2.5 text-[16px] font-semibold text-[#b42c32] transition-colors hover:bg-[#b42c32]/5"
        >
          {t("doctor.summaryClose.closeSessionBtn")}
        </button>

        <button
          type="button"
          onClick={() => navigate("/doctor/consultation/anjali-perera")}
          className="text-[15px] font-semibold text-[#136957] hover:underline"
        >
          {t("doctor.summaryClose.backConsultationBtn")}
        </button>
      </div>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#103b34]/35 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-close-title"
        >
          <div className="w-full max-w-[560px] rounded-[18px] border border-[#d5e5dc] bg-white p-[31px] shadow-xl">
            <h2
              id="confirm-close-title"
              className="text-[25px] font-bold leading-[1.25] text-[#103b34]"
            >
              {t("doctor.summaryClose.confirmModalTitle")}
            </h2>
            <p className="mt-2.5 text-[18px] text-[#49645b]">
              {t("doctor.summaryClose.confirmModalBody")}
            </p>
            <p className="mt-2 text-[13px] text-[#49645b]">
              {t("doctor.summaryClose.confirmModalDemoNote")}
            </p>

            <div className="mt-7 flex flex-col gap-3">
              <button
                type="button"
                disabled={closing}
                onClick={handleConfirmClose}
                className="min-h-[56px] w-full rounded-[14px] bg-[#b42c32] px-6 py-2 text-[16px] font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
              >
                {closing
                  ? t("doctor.summaryClose.closingBtn")
                  : t("doctor.summaryClose.confirmCloseBtn")}
              </button>
              <button
                type="button"
                disabled={closing}
                onClick={() => setConfirmOpen(false)}
                className="min-h-[56px] w-full rounded-[14px] border border-[#c6d9ce] bg-white px-6 py-2 text-[16px] font-semibold text-[#136957] transition-colors hover:bg-[#f6f9f4]"
              >
                {t("doctor.summaryClose.keepOpenBtn")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
