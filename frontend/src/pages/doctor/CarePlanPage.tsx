import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import calendarSvg from "../../assets/figma/icon-calendar.svg";
import tabletSvg from "../../assets/figma/icon-tablet.svg";
import tickSvg from "../../assets/figma/icon-tick.svg";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";

/**
 * D10 · Care Plan & D10-S · Plan Sent
 * Syncs reminder toggles to the live patient-phone preview.
 */
export function CarePlanPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
    carePlan,
    updateCarePlan,
    saveCarePlanToServer,
    savingCarePlan,
    showMeConfirmed,
  } = useDoctorWorkflow();

  return (
    <>
      <div className="mb-5">
        <h1 className="text-[32px] sm:text-[42px] font-bold leading-[1.15] tracking-[-1.2px] text-hv-ink">
          {t("doctor.carePlan.title")}
        </h1>
        <p className="mt-1 text-[16px] sm:text-[18px] leading-[27px] text-hv-body">
          {t("doctor.summaryClose.patientName")}
        </p>
        <p className="mt-2 text-[14px] leading-[21px] text-hv-body">
          {carePlan.sentToPatient
            ? t("doctor.carePlan.planSentBtn")
            : t("doctor.carePlan.patientPreviewSummary")}
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[472px_464px] gap-[24px] items-start">
        {/* Left column — Next visit, Medicine schedule, Reminders */}
        <div className="flex flex-col gap-4">
          <section className="bg-white border border-hv-border-soft rounded-[18px] p-[23px]">
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              {t("doctor.carePlan.nextVisitHeading")}
            </h2>
            <div className="mt-4 flex items-center gap-4">
              <span className="w-[64px] h-[56px] rounded-[12px] bg-hv-mint-chip flex items-center justify-center shrink-0">
                <img src={calendarSvg} alt="" width={40} height={40} />
              </span>
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  aria-label={t("doctor.carePlan.nextVisitInputAria")}
                  value={carePlan.nextVisitLabel}
                  onChange={(e) => updateCarePlan({ nextVisitLabel: e.target.value })}
                  className="w-full h-[40px] px-3 rounded-[10px] border border-hv-border-soft text-[15px] font-bold text-hv-ink"
                />
                <p className="mt-1 text-[14px] text-hv-body">{carePlan.clinicName}</p>
              </div>
            </div>
          </section>

          <section className="bg-white border border-hv-border-soft rounded-[18px] p-[23px] space-y-3">
            <div>
              <label className="block text-[13px] font-bold text-hv-ink mb-1">
                {t("doctor.carePlan.findingsLabel")}
              </label>
              <textarea
                rows={2}
                value={carePlan.findings}
                onChange={(e) => updateCarePlan({ findings: e.target.value })}
                className="w-full p-2.5 rounded-[10px] border border-hv-border-soft text-[13px] text-hv-ink"
              />
            </div>
            <div>
              <label className="block text-[13px] font-bold text-hv-ink mb-1">
                {t("doctor.carePlan.actionsSummaryLabel")}
              </label>
              <textarea
                rows={2}
                value={carePlan.actionsSummary}
                onChange={(e) => updateCarePlan({ actionsSummary: e.target.value })}
                className="w-full p-2.5 rounded-[10px] border border-hv-border-soft text-[13px] text-hv-ink"
              />
            </div>
            <div>
              <label className="block text-[13px] font-bold text-hv-ink mb-1">
                {t("doctor.carePlan.warningSignsLabel")}
              </label>
              <textarea
                rows={2}
                value={carePlan.warningSigns}
                onChange={(e) => updateCarePlan({ warningSigns: e.target.value })}
                className="w-full p-2.5 rounded-[10px] border border-hv-border-soft text-[13px] text-hv-ink"
              />
            </div>
          </section>

          <section className="bg-white border border-hv-border-soft rounded-[18px] p-[23px]">
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              {t("doctor.carePlan.medicinesHeading")}
            </h2>
            <div className="mt-4 space-y-4">
              {carePlan.medicines.map((med) => (
                <div key={med.id} className="flex items-center gap-4">
                  <span className="size-[64px] rounded-[12px] bg-hv-mint-chip flex items-center justify-center shrink-0">
                    <img src={tabletSvg} alt="" width={40} height={40} />
                  </span>
                  <div>
                    <p className="text-[16px] font-bold text-hv-ink">
                      {med.timeOfDay}
                    </p>
                    <p className="mt-1 text-[14px] text-hv-body">{med.instruction}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-hv-border-soft rounded-[18px] p-[23px] space-y-4">
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              {t("doctor.carePlan.remindersHeading")}
            </h2>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[14px] text-hv-ink">
                {t("doctor.carePlan.vibrateReminder")}
              </span>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[14px] text-hv-sidebar-active">
                  {carePlan.vibrateAndFlash
                    ? t("doctor.settings.onLabel")
                    : t("doctor.settings.offLabel")}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={carePlan.vibrateAndFlash}
                  aria-label={t("doctor.carePlan.vibrateReminder")}
                  onClick={() =>
                    updateCarePlan({ vibrateAndFlash: !carePlan.vibrateAndFlash })
                  }
                  className={`relative w-[52px] h-[32px] rounded-full transition-colors ${
                    carePlan.vibrateAndFlash ? "bg-hv-sidebar" : "bg-[#d5e5dc]"
                  }`}
                >
                  <span
                    className={`absolute top-[4px] size-[24px] rounded-full bg-white shadow transition-transform ${
                      carePlan.vibrateAndFlash ? "left-[24px]" : "left-[4px]"
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[14px] text-hv-ink">
                {t("doctor.carePlan.dayBeforeReminder")}
              </span>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[14px] text-hv-sidebar-active">
                  {carePlan.dayBeforeReminder
                    ? t("doctor.settings.onLabel")
                    : t("doctor.settings.offLabel")}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={carePlan.dayBeforeReminder}
                  aria-label={t("doctor.carePlan.dayBeforeReminder")}
                  onClick={() =>
                    updateCarePlan({ dayBeforeReminder: !carePlan.dayBeforeReminder })
                  }
                  className={`relative w-[52px] h-[32px] rounded-full transition-colors ${
                    carePlan.dayBeforeReminder ? "bg-hv-sidebar" : "bg-[#d5e5dc]"
                  }`}
                >
                  <span
                    className={`absolute top-[4px] size-[24px] rounded-full bg-white shadow transition-transform ${
                      carePlan.dayBeforeReminder ? "left-[24px]" : "left-[4px]"
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Right column — What Anjali will see + actions */}
        <div className="flex flex-col gap-3">
          <section className="bg-white border border-hv-border-soft rounded-[18px] p-[23px]">
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              {t("doctor.carePlan.patientPreviewHeading")}
            </h2>

            {/* Phone preview frame */}
            <div className="mx-auto mt-4 w-[288px] bg-hv-page-warm border-[3px] border-hv-ink rounded-[28px] px-3 pt-2 pb-3">
              <div className="mx-auto w-[56px] h-[4px] rounded-[2px] bg-hv-ink mb-3" />
              <p className="text-[14px] text-hv-sidebar-active">
                {t("common.appName")}
              </p>
              <p className="mt-1 text-[20px] font-bold leading-[28px] text-hv-ink">
                {t("doctor.sharedPreview.careSummaryTitle")}
              </p>

              <div className="mt-3 space-y-2">
                <div className="bg-white border border-hv-border-soft rounded-[14px] p-2.5 flex items-center gap-2.5">
                  <img src={calendarSvg} alt="" width={30} height={30} />
                  <div>
                    <p className="text-[9px] font-bold tracking-[0.8px] text-[#065f46] uppercase">
                      {t("doctor.summaryClose.nextVisitEyebrow")}
                    </p>
                    <p className="text-[11px] leading-[15px] text-hv-ink">
                      {carePlan.nextVisitLabel} · {carePlan.clinicName}
                    </p>
                  </div>
                </div>

                {carePlan.medicines.map((med) => (
                  <div
                    key={med.id}
                    className="bg-white border border-hv-border-soft rounded-[14px] p-2.5 flex items-center gap-2.5"
                  >
                    <img src={tabletSvg} alt="" width={30} height={30} />
                    <div>
                      <p className="text-[9px] font-bold tracking-[0.8px] text-[#065f46] uppercase">
                        {med.timeOfDay}
                      </p>
                      <p className="text-[11px] leading-[15px] text-hv-ink">
                        {med.instruction}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-1 text-[12px] text-hv-body">
                <p>
                  {t("doctor.carePlan.vibrateReminder")} ·{" "}
                  {carePlan.vibrateAndFlash
                    ? t("doctor.settings.onLabel")
                    : t("doctor.settings.offLabel")}
                </p>
                <p>
                  {t("doctor.carePlan.dayBeforeReminder")} ·{" "}
                  {carePlan.dayBeforeReminder
                    ? t("doctor.settings.onLabel")
                    : t("doctor.settings.offLabel")}
                </p>
              </div>

              <div className="mx-auto mt-4 w-[80px] h-[4px] rounded-[2px] bg-hv-ink" />
            </div>

            <p className="mt-3 text-[12px] text-hv-body">
              {t("doctor.carePlan.patientPreviewSummary")}
            </p>
          </section>

          <div className="bg-hv-mint-chip rounded-[12px] min-h-[40px] px-3 py-2 flex items-center gap-2.5">
            <img src={tickSvg} alt="" width={24} height={24} />
            <span className="text-[15px] font-bold text-hv-sidebar-active leading-snug">
              {showMeConfirmed
                ? t("doctor.carePlan.understandingMatched")
                : t("doctor.carePlan.understandingPending")}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {carePlan.sentToPatient ? (
              <button
                type="button"
                onClick={() => navigate("/doctor/summary-close")}
                className="min-h-[48px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[15px] font-bold transition-colors leading-snug"
              >
                {t("doctor.carePlan.summaryAndCloseBtn")}
              </button>
            ) : (
              <button
                type="button"
                disabled={savingCarePlan}
                onClick={() => void saveCarePlanToServer(true)}
                className="min-h-[48px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] disabled:opacity-70 text-white rounded-[14px] text-[15px] font-bold transition-colors leading-snug"
              >
                {savingCarePlan
                  ? t("doctor.carePlan.savingPlanBtn")
                  : t("doctor.carePlan.sendPlanBtn")}
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate("/doctor/consultation/HV-042")}
              className="min-h-[48px] px-4 py-2 bg-white hover:bg-hv-mint-card/40 border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[15px] font-bold transition-colors leading-snug"
            >
              {t("doctor.carePlan.backConsultationBtn")}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
