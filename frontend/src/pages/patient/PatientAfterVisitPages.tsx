import { useState } from "react";
import { useNavigate } from "react-router-dom";
import iconTick from "../../assets/figma/icon-tick.svg";
import {
  PatientPhoneShell,
  PatientSwitch,
} from "../../components/patient/PatientChrome";
import { usePatientWorkflow } from "../../context/PatientWorkflowContext";

/* 12. Care Summary (AV1 · Care Summary, 1:493) */
export function CareSummaryPage() {
  const navigate = useNavigate();
  const {
    remindersEnabled,
    setRemindersEnabled,
    summarySavedToPhone,
    setSummarySavedToPhone,
  } = usePatientWorkflow();

  const [inPictures, setInPictures] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);

  return (
    <PatientPhoneShell onBack={() => navigate("/patient/show-me")}>
      <div className="flex min-h-[calc(100vh-140px)] sm:min-h-[700px] flex-col justify-between pt-1">
        <div className="space-y-2.5 pb-4">
          <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#065f46]">
            FROM DR. SILVA
          </p>
          <h1 className="text-[25px] font-bold leading-[32px] text-[#103b34]">
            Your care summary
          </h1>

          {/* TODAY'S VISIT banner */}
          <div className="rounded-[22px] bg-[#065f46] px-4 py-3 text-white">
            <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#e3f3e9]">
              TODAY&apos;S VISIT
            </p>
            <p className="mt-1 text-[14px] leading-[21px]">
              Tue, 23 Nov 2026 · Dr. Maya Silva · Kandy Teaching Clinic
            </p>
          </div>

          {/* 5 SummaryCards */}
          {[
            {
              heading: "WHAT DR. SILVA FOUND",
              body: inPictures
                ? "Stomach check ok · Nothing serious found."
                : "Mild stomach pain for a few days. The gentle exam showed nothing serious.",
              icon: "🩺",
            },
            {
              heading: "WHAT TO DO",
              body: "Rest today · Drink water often · Eat light meals",
              icon: "💧",
            },
            {
              heading: "MEDICINE",
              body: "Antacid tablet · 1 after meals · 3 days",
              icon: "💊",
            },
          ].map((card) => (
            <div
              key={card.heading}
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
              {inPictures ? "⚠️ " : ""}COME BACK OR CALL IF
            </p>
            <p className="mt-1 text-[14px] leading-[21px] text-[#103b34]">
              The pain gets worse · You have a fever · You cannot eat or drink
            </p>
          </div>

          <div className="rounded-[18px] border border-[#d5e5dc] bg-white p-3.5">
            <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#065f46]">
              {inPictures ? "📅 " : ""}FOLLOW-UP VISIT
            </p>
            <p className="mt-1 text-[14px] leading-[21px] text-[#103b34]">
              Tue, 30 Nov 2026 · 10:30 AM
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setRemindersOpen(!remindersOpen)}
              className="h-[52px] rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[15px] text-[#136957]"
            >
              {remindersEnabled ? "Reminders: On" : "Set reminders"}
            </button>
            <button
              type="button"
              onClick={() => setSummarySavedToPhone(true)}
              className="h-[52px] rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[15px] text-[#136957]"
            >
              {summarySavedToPhone ? "Saved (Demo) ✓" : "Save to my phone"}
            </button>
          </div>

          {remindersOpen && (
            <div className="rounded-[16px] border border-[#d5e5dc] bg-[#e3f3e9]/65 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[14px] font-bold text-[#103b34]">
                    Vibrate &amp; screen flash alerts
                  </p>
                  <p className="text-[12px] text-[#49645b]">
                    Morning, afternoon, night · Follow-up day before (simulated)
                  </p>
                </div>
                <PatientSwitch
                  checked={remindersEnabled}
                  onChange={() => setRemindersEnabled(!remindersEnabled)}
                  label="Medicine and follow-up reminders"
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setInPictures(!inPictures)}
            className="h-[46px] w-full text-center font-bold text-[16px] text-[#136957] hover:underline"
          >
            {inPictures ? "Read in standard text" : "Read in pictures"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate("/patient/visit-complete")}
          className="h-[52px] w-full rounded-[14px] bg-[#084a40] font-bold text-[16px] text-white"
        >
          Finish
        </button>
      </div>
    </PatientPhoneShell>
  );
}

/* 13. Secure Session Closure (AV4 · Visit Complete 1:517 & AV5/AV6 delete flow) */
export function VisitCompletePage() {
  const navigate = useNavigate();
  const {
    permissions,
    sharingEndedAt,
    stopSharingNow,
    sharingHistory,
    visitDataDeleted,
    deleteAllVisitData,
  } = usePatientWorkflow();

  const [showFullHistory, setShowFullHistory] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const handleBackHome = () => {
    stopSharingNow();
    navigate("/patient/dashboard");
  };

  if (visitDataDeleted) {
    return (
      <PatientPhoneShell onBack={() => navigate("/patient/dashboard")}>
        <div className="pt-10 text-center space-y-4">
          <div className="mx-auto flex h-[64px] w-[64px] items-center justify-center rounded-full bg-[#e3f3e9]">
            <img src={iconTick} alt="" className="h-8 w-8" />
          </div>
          <h1 className="text-[25px] font-bold text-[#103b34]">Visit data deleted</h1>
          <p className="text-[14px] leading-[21px] text-[#49645b]">
            Your simulated Health Card details and conversation entries for this visit have been cleared from this session.
          </p>
          <button
            type="button"
            onClick={() => navigate("/patient/dashboard")}
            className="mt-4 h-[52px] w-full rounded-[14px] bg-[#084a40] font-bold text-[16px] text-white"
          >
            Back to home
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
            Visit complete
          </h1>
          <p className="text-center text-[14px] leading-[21px] text-[#49645b]">
            Sharing has ended. Dr. Silva can no longer see your card.
          </p>

          <p className="pt-2 text-[12px] font-bold uppercase tracking-[1.1px] text-[#065f46]">
            WHAT WAS SHARED
          </p>

          {[
            { label: "Basics", status: permissions.basics ? "Shared" : "Not shared", green: permissions.basics },
            { label: "Symptoms", status: permissions.symptoms ? "Shared" : "Not shared", green: permissions.symptoms },
            { label: "Medical history", status: permissions.history ? "Shared" : "Not shared", green: permissions.history },
            { label: "Private notes", status: "Never shared", green: false },
            { label: "Doctor opened your card", status: "10:32 AM", green: false },
            {
              label: "Sharing stopped",
              status: sharingEndedAt ? `${sharingEndedAt} · closed` : "10:58 AM · 1 hour",
              green: false,
            },
          ].map((row) => (
            <div
              key={row.label}
              className="flex min-h-[48px] items-center justify-between rounded-[14px] border border-[#d5e5dc] bg-white px-3.5 text-[14px]"
            >
              <span className="font-bold text-[#103b34]">{row.label}</span>
              <span className={row.green ? "text-[#065f46] font-medium" : "text-[#49645b]"}>
                {row.status}
              </span>
            </div>
          ))}

          <button
            type="button"
            onClick={() => setShowFullHistory(!showFullHistory)}
            className="h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[16px] text-[#136957]"
          >
            {showFullHistory ? "Hide full sharing history" : "View full sharing history"}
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
            className="h-[52px] w-full rounded-[14px] border border-[#b93d3e] bg-white font-bold text-[16px] text-[#b93d3e]"
          >
            Delete my visit data
          </button>
        </div>

        <button
          type="button"
          onClick={handleBackHome}
          className="h-[52px] w-full rounded-[14px] bg-[#084a40] font-bold text-[16px] text-white"
        >
          Back to home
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
              Are you sure?
            </h2>
            <p className="text-[14px] text-[#49645b]">
              This clears your simulated visit details, symptoms, and messages from this browser session.
            </p>
            <button
              type="button"
              onClick={() => {
                setConfirmDeleteOpen(false);
                deleteAllVisitData();
              }}
              className="h-[48px] w-full rounded-[14px] bg-[#b93d3e] font-bold text-[15px] text-white"
            >
              Yes, delete visit data
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(false)}
              className="h-[48px] w-full rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[15px] text-[#136957]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </PatientPhoneShell>
  );
}
