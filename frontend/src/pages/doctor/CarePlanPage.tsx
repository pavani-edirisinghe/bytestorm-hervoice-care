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
  const { carePlan, updateCarePlan, showMeConfirmed } = useDoctorWorkflow();

  return (
    <>
      <div className="mb-5">
        <h1 className="text-[32px] sm:text-[44px] font-bold leading-[1.12] tracking-[-1.6px] text-hv-ink">
          Care plan
        </h1>
        <p className="mt-1 text-[16px] sm:text-[18px] leading-[27px] text-hv-body">
          Anjali Perera · for the patient to keep
        </p>
        <p className="mt-2 text-[14px] leading-[21px] text-hv-body">
          {carePlan.sentToPatient
            ? "Care plan sent to Anjali's phone (mock demo)."
            : "Review the plan before sending."}
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[472px_464px] gap-[24px] items-start">
        {/* Left column — Next visit, Medicine schedule, Reminders */}
        <div className="flex flex-col gap-4">
          <section className="bg-white border border-hv-border-soft rounded-[18px] p-[23px]">
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              Next visit
            </h2>
            <div className="mt-4 flex items-center gap-4">
              <span className="w-[64px] h-[56px] rounded-[12px] bg-hv-mint-chip flex items-center justify-center shrink-0">
                <img src={calendarSvg} alt="" width={40} height={40} />
              </span>
              <div>
                <p className="text-[20px] font-bold leading-[28px] text-hv-ink">
                  {carePlan.nextVisitLabel}
                </p>
                <p className="mt-1 text-[14px] text-hv-body">{carePlan.clinicName}</p>
              </div>
            </div>
          </section>

          <section className="bg-white border border-hv-border-soft rounded-[18px] p-[23px]">
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              Medicine schedule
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
              Reminders
            </h2>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[14px] text-hv-ink">
                Remind with vibration and flash
              </span>
              <div className="flex items-center gap-3">
                <span className="text-[14px] text-hv-sidebar-active">
                  {carePlan.vibrateAndFlash ? "On" : "Off"}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={carePlan.vibrateAndFlash}
                  aria-label="Remind with vibration and flash"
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
              <span className="text-[14px] text-hv-ink">Remind the day before</span>
              <div className="flex items-center gap-3">
                <span className="text-[14px] text-hv-sidebar-active">
                  {carePlan.dayBeforeReminder ? "On" : "Off"}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={carePlan.dayBeforeReminder}
                  aria-label="Remind the day before"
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
              What Anjali will see
            </h2>

            {/* Phone preview frame */}
            <div className="mx-auto mt-4 w-[288px] bg-hv-page-warm border-[3px] border-hv-ink rounded-[28px] px-3 pt-2 pb-3">
              <div className="mx-auto w-[56px] h-[4px] rounded-[2px] bg-hv-ink mb-3" />
              <p className="text-[14px] text-hv-sidebar-active">HerVoice Care</p>
              <p className="mt-1 text-[20px] font-bold leading-[28px] text-hv-ink">
                Your care summary
              </p>

              <div className="mt-3 space-y-2">
                <div className="bg-white border border-hv-border-soft rounded-[14px] p-2.5 flex items-center gap-2.5">
                  <img src={calendarSvg} alt="" width={30} height={30} />
                  <div>
                    <p className="text-[9px] font-bold tracking-[0.8px] text-[#065f46]">
                      NEXT VISIT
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
                <p>Vibration and flash · {carePlan.vibrateAndFlash ? "On" : "Off"}</p>
                <p>Day-before reminder · {carePlan.dayBeforeReminder ? "On" : "Off"}</p>
              </div>

              <div className="mx-auto mt-4 w-[80px] h-[4px] rounded-[2px] bg-hv-ink" />
            </div>

            <p className="mt-3 text-[12px] text-hv-body">
              The same plan, in Anjali&apos;s picture style.
            </p>
          </section>

          <div className="bg-hv-mint-chip rounded-[12px] h-[40px] px-3 flex items-center gap-2.5">
            <img src={tickSvg} alt="" width={24} height={24} />
            <span className="text-[16px] font-bold text-hv-sidebar-active">
              {showMeConfirmed
                ? "Understanding checked: Matched"
                : "Understanding checked: Matched (demo)"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {carePlan.sentToPatient ? (
              <button
                type="button"
                onClick={() => navigate("/doctor/summary-close")}
                className="h-[48px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
              >
                Summary and close
              </button>
            ) : (
              <button
                type="button"
                onClick={() => updateCarePlan({ sentToPatient: true })}
                className="h-[48px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
              >
                Send plan to patient
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate("/doctor/consultation/HV-042")}
              className="h-[48px] bg-white hover:bg-hv-mint-card/40 border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[16px] font-bold transition-colors"
            >
              Back to consultation
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
