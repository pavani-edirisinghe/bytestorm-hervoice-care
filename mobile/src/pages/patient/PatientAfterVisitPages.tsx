import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import iconTick from "../../assets/figma/icon-tick.svg";
import {
  PatientPhoneShell,
  PatientSwitch,
} from "../../components/patient/PatientChrome";
import { useAuth } from "../../context/AuthContext";
import { usePatientWorkflow } from "../../context/PatientWorkflowContext";

/* 12. Care Summary (AV1 · Care Summary, 1:493) */
export function CareSummaryPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    activeAppointment,
    carePlanRecord,
    refreshCarePlan,
    remindersEnabled,
    setRemindersEnabled,
    summarySavedToPhone,
    setSummarySavedToPhone,
  } = usePatientWorkflow();

  const [inPictures, setInPictures] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);

  useEffect(() => {
    if (user?.role === "PATIENT" && activeAppointment) {
      void refreshCarePlan();
    }
  }, [user?.role, activeAppointment, refreshCarePlan]);

  const isRealCarePlan = user?.role === "PATIENT" && carePlanRecord !== null;
  const medicinesText = isRealCarePlan
    ? carePlanRecord.medicinesPlanJson
        .map((m) => `${m.timeOfDay}: ${m.instruction}`)
        .join(" · ") || t("patient.share.nothingAdded")
    : t("patient.careSummary.medicineBody");

  const summaryCards = [
    {
      key: "found",
      heading: t("patient.careSummary.foundHeading"),
      body: isRealCarePlan
        ? carePlanRecord.findings
        : inPictures
          ? t("patient.careSummary.foundPicturesBody")
          : t("patient.careSummary.foundStandardBody"),
      icon: "🩺",
    },
    {
      key: "todo",
      heading: t("patient.careSummary.todoHeading"),
      body: isRealCarePlan
        ? carePlanRecord.actionsSummary
        : t("patient.careSummary.todoBody"),
      icon: "💧",
    },
    {
      key: "med",
      heading: t("patient.careSummary.medicineHeading"),
      body: medicinesText,
      icon: "💊",
    },
  ];

  return (
    <PatientPhoneShell onBack={() => navigate("/patient/show-me")}>
      <div className="flex min-h-[calc(100vh-140px)] sm:min-h-[700px] flex-col justify-between pt-1">
        <div className="space-y-2.5 pb-4">
          <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#065f46]">
            {t("patient.careSummary.eyebrow")}
          </p>
          <h1 className="text-[25px] font-bold leading-[32px] text-[#103b34]">
            {t("patient.careSummary.title")}
          </h1>

          {/* TODAY'S VISIT banner */}
          <div className="rounded-[22px] bg-[#065f46] px-4 py-3 text-white">
            <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#e3f3e9]">
              {t("patient.careSummary.todayVisitEyebrow")}
            </p>
            <p className="mt-1 text-[14px] leading-[21px]">
              {user?.role === "PATIENT" && activeAppointment
                ? `${activeAppointment.doctor.fullName} · ${activeAppointment.clinic.name}`
                : t("patient.careSummary.todayVisitDetails")}
            </p>
          </div>

          {user?.role === "PATIENT" && !carePlanRecord ? (
            <div className="rounded-[18px] border border-[#d5e5dc] bg-white p-4 text-[14px] text-[#49645b]">
              {t("patient.careSummary.noCarePlanYet")}
            </div>
          ) : (
            <>
              {/* SummaryCards — doctor-entered text preserved verbatim without machine translation */}
              {summaryCards.map((card) => (
                <div
                  key={card.key}
                  className="rounded-[18px] border border-[#d5e5dc] bg-white p-3.5"
                >
                  <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#065f46]">
                    {inPictures ? `${card.icon} ` : ""}
                    {card.heading}
                  </p>
                  <p className="mt-1 text-[14px] leading-[21px] text-[#103b34]">
                    {card.body}
                  </p>
                </div>
              ))}

              {/* Warning Gold SummaryCard */}
              <div className="rounded-[18px] border border-[#d8b86f] bg-[#fff5db] p-3.5">
                <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#065f46]">
                  {inPictures ? "⚠️ " : ""}
                  {isRealCarePlan
                    ? t("patient.careSummary.warningSignsHeading")
                    : t("clinicalReviewGlossary.careWarningRedFlagsTitle")}
                </p>
                <p className="mt-1 text-[14px] leading-[21px] text-[#103b34]">
                  {isRealCarePlan
                    ? carePlanRecord.warningSigns
                    : t("clinicalReviewGlossary.careWarningRedFlagsBody")}
                </p>
              </div>

              <div className="rounded-[18px] border border-[#d5e5dc] bg-white p-3.5">
                <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#065f46]">
                  {inPictures ? "📅 " : ""}
                  {t("patient.careSummary.followUpHeading")}
                </p>
                <p className="mt-1 text-[14px] leading-[21px] text-[#103b34]">
                  {isRealCarePlan && carePlanRecord.nextVisitLabel
                    ? carePlanRecord.nextVisitLabel
                    : t("patient.careSummary.followUpBody")}
                </p>
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setRemindersOpen(!remindersOpen)}
              className="min-h-[52px] rounded-[14px] border border-[#c6d9ce] bg-white px-2.5 py-2 font-bold text-[14px] leading-snug text-[#136957]"
            >
              {remindersEnabled
                ? t("patient.careSummary.remindersOnBtn")
                : t("patient.careSummary.setRemindersBtn")}
            </button>
            <button
              type="button"
              onClick={() => setSummarySavedToPhone(true)}
              className="min-h-[52px] rounded-[14px] border border-[#c6d9ce] bg-white px-2.5 py-2 font-bold text-[14px] leading-snug text-[#136957]"
            >
              {summarySavedToPhone
                ? t("patient.careSummary.savedDemoBtn")
                : t("patient.careSummary.saveToPhoneBtn")}
            </button>
          </div>

          {remindersOpen && (
            <div className="rounded-[16px] border border-[#d5e5dc] bg-[#e3f3e9]/65 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[14px] font-bold text-[#103b34]">
                    {t("patient.careSummary.remindersPanelTitle")}
                  </p>
                  <p className="text-[12px] text-[#49645b]">
                    {t("patient.careSummary.remindersPanelSub")}
                  </p>
                </div>
                <PatientSwitch
                  checked={remindersEnabled}
                  onChange={() => setRemindersEnabled(!remindersEnabled)}
                  label={t("patient.careSummary.remindersSwitchAria")}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setInPictures(!inPictures)}
            className="min-h-[46px] w-full py-2 text-center font-bold text-[16px] text-[#136957] hover:underline"
          >
            {inPictures
              ? t("patient.careSummary.readStandardBtn")
              : t("patient.careSummary.readPicturesBtn")}
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate("/patient/visit-complete")}
          className="min-h-[52px] w-full rounded-[14px] bg-[#084a40] px-4 py-2 font-bold text-[16px] text-white"
        >
          {t("patient.careSummary.finishBtn")}
        </button>
      </div>
    </PatientPhoneShell>
  );
}

/* 13. Secure Session Closure (AV4 · Visit Complete 1:517 & AV5/AV6 delete flow) */
export function VisitCompletePage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    activeAppointment,
    closureSummary,
    refreshClosureSummary,
    permissions,
    sharingEndedAt,
    stopSharingNow,
    sharingHistory,
    visitDataDeleted,
    deleteAllVisitData,
  } = usePatientWorkflow();

  const [showFullHistory, setShowFullHistory] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    if (user?.role === "PATIENT" && activeAppointment) {
      void refreshClosureSummary();
    }
  }, [user?.role, activeAppointment, refreshClosureSummary]);

  const handleBackHome = () => {
    void stopSharingNow();
    navigate("/patient/dashboard");
  };

  if (visitDataDeleted) {
    return (
      <PatientPhoneShell onBack={() => navigate("/patient/dashboard")}>
        <div className="pt-10 text-center space-y-4">
          <div className="mx-auto flex h-[64px] w-[64px] items-center justify-center rounded-full bg-[#e3f3e9]">
            <img src={iconTick} alt="" className="h-8 w-8" />
          </div>
          <h1 className="text-[25px] font-bold text-[#103b34]">
            {t("patient.visitComplete.deletedTitle")}
          </h1>
          <p className="text-[14px] leading-[21px] text-[#49645b]">
            {t("patient.visitComplete.deletedBody")}
          </p>
          <button
            type="button"
            onClick={() => navigate("/patient/dashboard")}
            className="mt-4 min-h-[52px] w-full rounded-[14px] bg-[#084a40] px-4 py-2 font-bold text-[16px] text-white"
          >
            {t("patient.visitComplete.backHomeBtn")}
          </button>
        </div>
      </PatientPhoneShell>
    );
  }

  return (
    <PatientPhoneShell onBack={() => navigate("/patient/care-summary")}>
      <div className="flex min-h-[calc(100vh-140px)] sm:min-h-[700px] flex-col justify-between pt-2">
        <div className="space-y-2.5 pb-4">
          <div className="mx-auto flex h-[64px] w-[64px] items-center justify-center rounded-full bg-[#e3f3e9]">
            <img src={iconTick} alt="" className="h-8 w-8" />
          </div>

          <h1 className="text-center text-[25px] font-bold leading-[32px] text-[#103b34]">
            {t("patient.visitComplete.title")}
          </h1>
          <p className="text-center text-[14px] leading-[21px] text-[#49645b]">
            {t("patient.visitComplete.subtitle")}
          </p>

          <p className="pt-2 text-[12px] font-bold uppercase tracking-[1.1px] text-[#065f46]">
            {t("patient.visitComplete.whatSharedEyebrow")}
          </p>

          {closureSummary && (
            <div className="rounded-[12px] border border-[#d5e5dc] bg-[#f6f9f4] p-3 text-[12px] text-[#49645b]">
              {t("patient.visitComplete.retentionPreservedNotice", {
                days: closureSummary.retentionPolicyDays,
              })}
            </div>
          )}

          {[
            {
              key: "basics",
              label: t("common.sections.basics"),
              status: permissions.basics
                ? t("patient.visitComplete.sharedStatus")
                : t("patient.visitComplete.notSharedStatus"),
              green: permissions.basics,
            },
            {
              key: "symptoms",
              label: t("common.sections.symptoms"),
              status: permissions.symptoms
                ? t("patient.visitComplete.sharedStatus")
                : t("patient.visitComplete.notSharedStatus"),
              green: permissions.symptoms,
            },
            {
              key: "history",
              label: t("common.sections.history"),
              status: permissions.history
                ? t("patient.visitComplete.sharedStatus")
                : t("patient.visitComplete.notSharedStatus"),
              green: permissions.history,
            },
            {
              key: "privateNotes",
              label: t("common.sections.privateNotes"),
              status: t("patient.visitComplete.neverSharedStatus"),
              green: false,
            },
            {
              key: "opened",
              label: t("patient.visitComplete.openedAtRow"),
              status: "10:32 AM",
              green: false,
            },
            {
              key: "stopped",
              label: t("patient.visitComplete.stoppedAtRow"),
              status: sharingEndedAt
                ? t("patient.visitComplete.stoppedClosedValue", {
                    time: sharingEndedAt,
                  })
                : t("patient.visitComplete.stoppedDefaultValue"),
              green: false,
            },
          ].map((row) => (
            <div
              key={row.key}
              className="flex min-h-[48px] items-center justify-between gap-2 rounded-[14px] border border-[#d5e5dc] bg-white px-3.5 py-2 text-[14px]"
            >
              <span className="font-bold text-[#103b34]">{row.label}</span>
              <span
                className={`text-right ${
                  row.green ? "text-[#065f46] font-medium" : "text-[#49645b]"
                }`}
              >
                {row.status}
              </span>
            </div>
          ))}

          <button
            type="button"
            onClick={() => setShowFullHistory(!showFullHistory)}
            className="min-h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white px-4 py-2 font-bold text-[15px] text-[#136957]"
          >
            {showFullHistory
              ? t("patient.visitComplete.hideFullHistory")
              : t("patient.visitComplete.viewFullHistory")}
          </button>

          {showFullHistory && (
            <div className="space-y-2 rounded-[14px] border border-[#d5e5dc] bg-white p-3.5">
              {sharingHistory.map((item) => (
                <div key={item.id} className="text-[12px]">
                  <span className="font-bold text-[#103b34]">{item.action}</span> ·{" "}
                  <span className="text-[#49645b]">{item.time}</span>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="min-h-[52px] w-full rounded-[14px] border border-[#b93d3e] bg-white px-4 py-2 font-bold text-[15px] text-[#b93d3e]"
          >
            {t("patient.visitComplete.deleteVisitDataBtn")}
          </button>
        </div>

        <button
          type="button"
          onClick={handleBackHome}
          className="min-h-[52px] w-full rounded-[14px] bg-[#084a40] px-4 py-2 font-bold text-[16px] text-white"
        >
          {t("patient.visitComplete.backHomeBtn")}
        </button>
      </div>

      {confirmDeleteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#103b34]/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[360px] rounded-[20px] border border-[#d5e5dc] bg-white p-5 space-y-3 shadow-2xl">
            <h2 className="text-[20px] font-bold text-[#103b34]">
              {t("patient.visitComplete.deleteDialogTitle")}
            </h2>
            <p className="text-[14px] text-[#49645b]">
              {t("patient.visitComplete.deleteDialogBody")}
            </p>
            <button
              type="button"
              onClick={() => {
                setConfirmDeleteOpen(false);
                deleteAllVisitData();
              }}
              className="min-h-[48px] w-full rounded-[14px] bg-[#b93d3e] px-4 py-2 font-bold text-[15px] text-white"
            >
              {t("patient.visitComplete.confirmDeleteBtn")}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(false)}
              className="min-h-[48px] w-full rounded-[14px] border border-[#c6d9ce] bg-white px-4 py-2 font-bold text-[15px] text-[#136957]"
            >
              {t("common.cancel")}
            </button>
          </div>
        </div>
      )}
    </PatientPhoneShell>
  );
}
