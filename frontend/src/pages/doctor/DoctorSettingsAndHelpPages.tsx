import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";

const LANGUAGES: Array<"English" | "Sinhala" | "Tamil"> = [
  "English",
  "Sinhala",
  "Tamil",
];

export function DoctorSettingsPage() {
  const navigate = useNavigate();
  const {
    languageSetting,
    setLanguageSetting,
    notificationsEnabled,
    setNotificationsEnabled,
    setIsLocked,
    setNetworkError,
    simulateNoAppointments,
    setSimulateNoAppointments,
    resetAllDemoState,
  } = useDoctorWorkflow();

  const [resetNotice, setResetNotice] = useState(false);

  const cycleLanguage = () => {
    const idx = LANGUAGES.indexOf(languageSetting);
    setLanguageSetting(LANGUAGES[(idx + 1) % LANGUAGES.length]);
  };

  const handleResetDemo = async () => {
    await resetAllDemoState();
    setResetNotice(true);
    setTimeout(() => setResetNotice(false), 2500);
  };

  return (
    <div className="mx-auto max-w-[960px] pb-10">
      <div className="mb-7">
        <h1 className="font-serifDisplay text-[36px] leading-[1.15] text-[#103b34]">
          Profile and Settings
        </h1>
        <p className="mt-1 text-[15px] text-[#49645b]">
          Manage local demo preferences, clinic workspace state, and presenter tools.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,544px)_minmax(0,392px)]">
        {/* Left Profile & Settings card */}
        <section className="rounded-[18px] border border-[#d5e5dc] bg-white p-6">
          <div className="mb-5 flex items-center gap-4 border-b border-[#e7f0eb] pb-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#084a40] text-[18px] font-bold text-[#f4d998]">
              MS
            </div>
            <div>
              <h2 className="text-[20px] font-bold text-[#103b34]">Dr. Maya Silva</h2>
              <p className="text-[14px] text-[#49645b]">Kandy Teaching Clinic</p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={cycleLanguage}
              className="flex h-[72px] w-full items-center justify-between rounded-[18px] border border-[#d5e5dc] px-5 text-left transition-colors hover:bg-[#f6f9f4]"
            >
              <span className="text-[16px] font-semibold text-[#103b34]">
                Language
              </span>
              <span className="text-[15px] font-semibold text-[#136957]">
                {languageSetting}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
              className="flex h-[72px] w-full items-center justify-between rounded-[18px] border border-[#d5e5dc] px-5 text-left transition-colors hover:bg-[#f6f9f4]"
            >
              <span className="text-[16px] font-semibold text-[#103b34]">
                Notifications
              </span>
              <span
                className={`rounded-full px-3 py-1 text-[14px] font-semibold ${
                  notificationsEnabled
                    ? "bg-[#e3f3e9] text-[#136957]"
                    : "bg-[#f6f9f4] text-[#49645b]"
                }`}
              >
                {notificationsEnabled ? "On" : "Off"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsLocked(true)}
              className="flex h-[72px] w-full items-center justify-between rounded-[18px] border border-[#d5e5dc] px-5 text-left transition-colors hover:bg-[#f6f9f4]"
            >
              <span className="text-[16px] font-semibold text-[#103b34]">
                Lock screen
              </span>
              <ChevronRight size={20} className="text-[#49645b]" />
            </button>

            <button
              type="button"
              onClick={() => navigate("/doctor/help")}
              className="flex h-[72px] w-full items-center justify-between rounded-[18px] border border-[#d5e5dc] px-5 text-left transition-colors hover:bg-[#f6f9f4]"
            >
              <span className="text-[16px] font-semibold text-[#103b34]">
                Help
              </span>
              <ChevronRight size={20} className="text-[#49645b]" />
            </button>

            <button
              type="button"
              onClick={() => navigate("/doctor/sign-in")}
              className="flex h-[72px] w-full items-center justify-between rounded-[18px] border border-[#d5e5dc] px-5 text-left transition-colors hover:bg-[#fdf2f2]"
            >
              <span className="text-[16px] font-semibold text-[#b93d3e]">
                Sign out
              </span>
              <ChevronRight size={20} className="text-[#b93d3e]" />
            </button>
          </div>
        </section>

        {/* Right Presenter Controls card */}
        <aside className="h-fit rounded-[18px] border border-[#d5e5dc] bg-white p-6">
          <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
            PRESENTER TOOLS
          </p>
          <h2 className="mt-1 text-[20px] font-bold text-[#103b34]">Presenter</h2>
          <p className="mt-1.5 text-[14px] text-[#49645b]">
            Preview simulated edge states for clinic demos without modifying real patient records.
          </p>

          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={() => setNetworkError(true)}
              className="h-[52px] w-full rounded-[14px] border border-[#d5e5dc] bg-[#f6f9f4] px-4 text-left text-[15px] font-semibold text-[#103b34] transition-colors hover:bg-[#eaf7f1]"
            >
              Show: network error
            </button>

            <button
              type="button"
              onClick={() => {
                setSimulateNoAppointments(!simulateNoAppointments);
                navigate("/doctor");
              }}
              className="flex h-[52px] w-full items-center justify-between rounded-[14px] border border-[#d5e5dc] bg-[#f6f9f4] px-4 text-left text-[15px] font-semibold text-[#103b34] transition-colors hover:bg-[#eaf7f1]"
            >
              <span>Show: no appointments</span>
              <span className="text-[13px] text-[#136957]">
                {simulateNoAppointments ? "Active" : "Off"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleResetDemo}
              className="h-[52px] w-full rounded-[14px] bg-[#084a40] px-4 text-[15px] font-semibold text-white transition-colors hover:bg-[#136957]"
            >
              {resetNotice ? "Demo workflow reset" : "Reset demo workflow"}
            </button>
          </div>
        </aside>
      </div>

      <div className="mt-7">
        <button
          type="button"
          onClick={() => navigate("/doctor")}
          className="text-[15px] font-semibold text-[#136957] hover:underline"
        >
          Back to dashboard
        </button>
      </div>
    </div>
  );
}

export function DoctorHelpPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-[760px] pb-10">
      <div className="mb-7">
        <h1 className="font-serifDisplay text-[36px] leading-[1.15] text-[#103b34]">
          Help for doctors
        </h1>
        <p className="mt-1 text-[15px] text-[#49645b]">
          Quick clinic guidance for communication-first, trauma-informed consultations.
        </p>
      </div>

      <div className="space-y-4">
        <section className="rounded-[18px] border border-[#cedfd7] bg-white p-[23px]">
          <h2 className="text-[20px] font-bold text-[#103b34]">
            How Private Moment works
          </h2>
          <p className="mt-2 text-[16px] leading-relaxed text-[#49645b]">
            She asks without a reason. Acknowledge, arrange, and confirm she is alone.
          </p>
        </section>

        <section className="rounded-[18px] border border-[#cedfd7] bg-white p-[23px]">
          <h2 className="text-[20px] font-bold text-[#103b34]">
            Interpreter note
          </h2>
          <p className="mt-2 text-[16px] leading-relaxed text-[#49645b]">
            Check the interpreter chip first. Never use a family member.
          </p>
        </section>

        <section className="rounded-[18px] border border-[#cedfd7] bg-white p-[23px]">
          <h2 className="text-[20px] font-bold text-[#103b34]">
            What you must not do
          </h2>
          <p className="mt-2 text-[16px] leading-relaxed text-[#49645b]">
            Never contact anyone without her consent. Never override STOP. Never ask why she asked to be alone.
          </p>
        </section>
      </div>

      <div className="mt-7">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="h-[48px] rounded-[14px] border border-[#c6d9ce] bg-white px-6 text-[15px] font-semibold text-[#136957] transition-colors hover:bg-[#f6f9f4]"
        >
          Back
        </button>
      </div>
    </div>
  );
}
