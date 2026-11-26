import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";

/**
 * D3 · Patient-Approved Summary, D3-Q · Request Sent, D3-R · Revoked / Expired / Pass Required
 */
export function ApprovedSummaryPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    appointments,
    selectedAppointmentId,
    approvedSummary,
    loadingSummary,
    summaryErrorReason,
    loadApprovedSummary,
    requestMoreInfoFromPatient,
    infoRequestSent,
    alert,
  } = useDoctorWorkflow();

  const [secondsLeft, setSecondsLeft] = useState(0);
  const [requestingInfo, setRequestingInfo] = useState(false);

  useEffect(() => {
    if (user?.role === "DOCTOR" && selectedAppointmentId) {
      void loadApprovedSummary(selectedAppointmentId);
    }
  }, [user?.role, selectedAppointmentId, loadApprovedSummary]);

  useEffect(() => {
    if (!approvedSummary?.sharing.secondsRemaining) {
      setSecondsLeft(0);
      return;
    }
    setSecondsLeft(approvedSummary.sharing.secondsRemaining);
  }, [approvedSummary?.sharing.secondsRemaining]);

  useEffect(() => {
    if (!approvedSummary || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [approvedSummary, secondsLeft]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const selectedQueueItem =
    appointments.find((a) => a.appointmentId === selectedAppointmentId) ??
    appointments[0];

  const isBlocked =
    user?.role === "DOCTOR" &&
    !loadingSummary &&
    (summaryErrorReason !== null || !approvedSummary);

  const blockedCopy = (() => {
    switch (summaryErrorReason) {
      case "REVOKED":
        return {
          title: t("doctor.approvedSummary.revokedTitle"),
          body: t("doctor.approvedSummary.revokedBody"),
        };
      case "EXPIRED":
        return {
          title: t("doctor.approvedSummary.expiredTitle"),
          body: t("doctor.approvedSummary.expiredBody"),
        };
      case "PASS_REQUIRED":
        return {
          title: t("doctor.approvedSummary.passRequiredTitle"),
          body: t("doctor.approvedSummary.passRequiredBody"),
        };
      default:
        return {
          title: t("doctor.approvedSummary.unapprovedTitle"),
          body: t("doctor.approvedSummary.unapprovedBody"),
        };
    }
  })();

  const sharing = approvedSummary?.sharing;
  const summary = approvedSummary?.sharedSummary;
  const commPref = approvedSummary?.patient.communicationPreference;

  const commNeedsList = commPref
    ? [
        commPref.supportsWritten ? t("doctor.approvedSummary.badgeWritten") : null,
        commPref.supportsSignInterpreter
          ? t("doctor.approvedSummary.badgeInterpreter")
          : null,
        commPref.languageCode?.toUpperCase(),
      ].filter(Boolean)
    : [];

  const symptomSummaryText =
    summary && summary.symptoms.length > 0
      ? summary.symptoms
          .map((s) => `${s.area} (${s.strength} · ${s.duration})`)
          .join(" · ")
      : summary?.visitReason ?? t("doctor.approvedSummary.noSymptomsShared");

  const medsSummaryText = summary
    ? [
        ...summary.medicines.map((m) => `${m.name} (${m.schedule})`),
        ...(summary.allergies.length > 0
          ? [`${t("doctor.approvedSummary.allergiesEyebrow")}: ${summary.allergies.join(", ")}`]
          : []),
      ].join(" · ") || t("doctor.approvedSummary.medsValue")
    : "";

  const sharedSections = approvedSummary
    ? [
        sharing?.shareBasics && summary?.basics
          ? {
              title: t("common.sections.basics"),
              detail: summary.basics,
            }
          : null,
        commNeedsList.length > 0
          ? {
              title: t("doctor.approvedSummary.commNeedsEyebrow"),
              detail: commNeedsList.join(" · "),
            }
          : null,
        sharing?.shareSymptoms
          ? {
              title: t("doctor.approvedSummary.symptomsEyebrow"),
              detail: summary?.visitReason
                ? `${t("doctor.approvedSummary.visitReasonLabel")}: ${summary.visitReason} — ${symptomSummaryText}`
                : symptomSummaryText,
            }
          : null,
        sharing?.shareMedicines
          ? {
              title: t("doctor.approvedSummary.medsEyebrow"),
              detail: medsSummaryText,
            }
          : null,
        sharing?.shareHistory && summary?.medicalHistory
          ? {
              title: t("doctor.approvedSummary.historyEyebrow"),
              detail: summary.medicalHistory,
            }
          : null,
      ].filter((item): item is { title: string; detail: string } => Boolean(item))
    : [];

  const unsharedSections = approvedSummary
    ? [
        !sharing?.shareBasics ? t("common.sections.basics") : null,
        !sharing?.shareSymptoms ? t("doctor.approvedSummary.symptomsEyebrow") : null,
        !sharing?.shareMedicines ? t("doctor.approvedSummary.medsEyebrow") : null,
        !sharing?.shareHistory ? t("doctor.approvedSummary.historyEyebrow") : null,
        t("common.sections.privateNotes"),
      ].filter((item): item is string => Boolean(item))
    : [];

  const handleRequestMoreInfo = async () => {
    setRequestingInfo(true);
    try {
      await requestMoreInfoFromPatient();
    } finally {
      setRequestingInfo(false);
    }
  };

  return (
    <>
      <div className="mb-[20px]">
        <h1 className="text-[28px] sm:text-[32px] font-bold leading-[42px] tracking-[-1.2px] text-hv-ink">
          {approvedSummary
            ? `${approvedSummary.patient.fullName}${
                approvedSummary.patient.age
                  ? ` · ${approvedSummary.patient.age}`
                  : ""
              }`
            : selectedQueueItem?.patient ?? t("doctor.approvedSummary.patientHeader")}
        </h1>
        <p className="mt-[2px] text-[16px] sm:text-[18px] font-normal leading-[27px] text-hv-muted">
          {approvedSummary
            ? `${approvedSummary.clinic.name} · ${approvedSummary.appointment.visitCode}`
            : selectedQueueItem?.visitCode
              ? `${t("doctor.sharedPreview.visitCodeLabel")}: ${selectedQueueItem.visitCode}`
              : t("doctor.approvedSummary.visitMeta")}
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,584px)_minmax(300px,360px)] gap-[20px] items-start">
        {/* Left column — Patient-approved information */}
        <div className="flex flex-col gap-[12px]">
          {loadingSummary ? (
            <div className="bg-white border border-hv-border-soft rounded-[18px] p-[24px] text-[15px] text-hv-muted">
              {t("doctor.approvedSummary.loadingSummary")}
            </div>
          ) : isBlocked ? (
            <>
              <div className="bg-hv-alert-bg border border-hv-alert-border rounded-[18px] px-[15px] py-[14px]">
                <p className="text-[16px] font-bold text-hv-alert-text">
                  {blockedCopy.title}
                </p>
              </div>
              <div className="bg-hv-status-scheduled-bg border border-hv-border-soft rounded-[18px] px-[18px] py-[28px] space-y-4">
                <p className="text-[16px] font-bold text-hv-ink">
                  {blockedCopy.body}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate("/doctor/scan-code")}
                    className="min-h-[46px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[12px] text-[14px] font-bold"
                  >
                    {t("doctor.approvedSummary.scanVisitPassBtn")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void loadApprovedSummary()}
                    className="min-h-[46px] px-4 py-2 bg-white border border-hv-border-btn text-hv-sidebar-active rounded-[12px] text-[14px] font-bold"
                  >
                    {t("doctor.approvedSummary.refreshSummaryBtn")}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              {!alert.acknowledged && (
                <div className="bg-hv-status-checked-bg border border-hv-gold-border rounded-[18px] px-[15px] py-[10px]">
                  <p className="text-[16px] font-bold text-hv-ink-deep">
                    {t("doctor.privateMomentCard.requestedTitle")} –{" "}
                    {t("doctor.privateMoment.askedToSpeakAlone")}
                  </p>
                  <Link
                    to="/doctor/private-moment"
                    className="inline-block mt-1 text-[14px] text-hv-ink-deep underline hover:text-hv-sidebar-active"
                  >
                    {t("doctor.layout.openPrivateMoment")}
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
                    {t("doctor.approvedSummary.statusShared")}
                  </span>
                </div>
              ))}

              {unsharedSections.map((title) => (
                <div
                  key={title}
                  className="bg-hv-status-scheduled-bg border border-dashed border-hv-border-soft rounded-[18px] px-[15px] py-2 min-h-[52px] flex items-center justify-between gap-3"
                >
                  <span className="text-[16px] font-bold text-hv-body">{title}</span>
                  <span className="shrink-0 bg-[#dee5e0] text-hv-body text-[12px] font-bold leading-[18px] px-[10px] py-[4px] rounded-[13px]">
                    {t("doctor.approvedSummary.statusNotShared")}
                  </span>
                </div>
              ))}

              <p className="text-[12px] text-hv-muted px-1">
                {t("doctor.approvedSummary.privateNotesLockedNote")}
              </p>
            </>
          )}
        </div>

        {/* Right column — Access panel */}
        <div>
          <aside className="bg-white border border-hv-border-soft rounded-[18px] p-[19px]">
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink-deep">
              {t("doctor.approvedSummary.accessEyebrow")}
            </h2>

            {isBlocked ? (
              <>
                <p className="mt-4 text-[14px] text-hv-body">
                  {blockedCopy.title}
                </p>
                <p className="mt-1 text-[16px] font-bold text-hv-ink">
                  {t("doctor.sharedPreview.defaultDoctorName")}
                </p>
                <p className="mt-3 text-[14px] text-hv-body">
                  {t("doctor.approvedSummary.accessDetail")}
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/doctor/scan-code")}
                  className="mt-5 w-full min-h-[50px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[15px] font-bold transition-colors"
                >
                  {t("doctor.approvedSummary.scanVisitPassBtn")}
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/doctor")}
                  className="mt-3 w-full min-h-[48px] px-4 py-2 bg-white border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[15px] font-bold transition-colors"
                >
                  {t("doctor.approvedSummary.backDashboardBtn")}
                </button>
              </>
            ) : (
              <>
                <p className="mt-4 text-[14px] text-hv-body">
                  {t("doctor.approvedSummary.accessEyebrow")} ·{" "}
                  {sharing?.durationMinutes ?? 60} min
                </p>
                <p className="text-[16px] font-bold text-hv-ink">
                  {approvedSummary?.clinic.name ?? t("doctor.sharedPreview.defaultClinicName")}
                </p>

                <p className="mt-4 text-[14px] text-hv-body">
                  {t("doctor.approvedSummary.timeRemainingEyebrow")}
                </p>
                <p className="mt-1 text-[44px] font-bold leading-[49px] tracking-[-1.6px] text-hv-ink-deep tabular-nums">
                  {mins}:{secs}
                </p>
                <p className="mt-2 text-[14px] text-hv-body">
                  {t("doctor.approvedSummary.accessDetail")}
                </p>

                {commPref && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {commPref.supportsWritten && (
                      <span className="bg-hv-mint-chip text-hv-sidebar-active text-[12px] px-3 py-1.5 rounded-[15px]">
                        {t("doctor.approvedSummary.badgeWritten")}
                      </span>
                    )}
                    {commPref.supportsSignInterpreter && (
                      <span className="bg-hv-mint-chip text-hv-sidebar-active text-[12px] px-3 py-1.5 rounded-[15px]">
                        {t("doctor.approvedSummary.badgeInterpreter")}
                      </span>
                    )}
                  </div>
                )}

                <div className="my-4 h-px bg-hv-border-soft" />

                {infoRequestSent && (
                  <div className="mb-3 rounded-[12px] bg-hv-mint-card border border-hv-border p-3 text-[13px] text-hv-ink">
                    {t("doctor.approvedSummary.infoRequestSentBanner")}
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    disabled={requestingInfo}
                    onClick={() => void handleRequestMoreInfo()}
                    className="w-full min-h-[52px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] disabled:opacity-70 text-white rounded-[14px] text-[15px] font-bold transition-colors leading-snug"
                  >
                    {t("doctor.approvedSummary.requestMoreInfoBtn")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void loadApprovedSummary()}
                    className="w-full min-h-[48px] px-4 py-2 bg-white hover:bg-hv-mint-card/40 border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[14px] font-bold transition-colors leading-snug"
                  >
                    {t("doctor.approvedSummary.refreshSummaryBtn")}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/doctor/consultation/${approvedSummary?.appointment.visitCode ?? "HV-042"}`,
                      )
                    }
                    className="w-full min-h-[52px] px-4 py-2 bg-white hover:bg-hv-mint-card/40 border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[15px] font-bold transition-colors leading-snug"
                  >
                    {t("doctor.approvedSummary.openConsultationBtn")}
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}
