import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import hervoiceLeaf from "../../assets/figma/hervoice-leaf.svg";
import { usePatientWorkflow } from "../../context/PatientWorkflowContext";

interface PatientPhoneShellProps {
  children: ReactNode;
  showBottomNav?: boolean;
  hideBackHome?: boolean;
  onBack?: () => void;
  bgClass?: string;
}

export function PatientPhoneShell({
  children,
  showBottomNav = false,
  hideBackHome = false,
  onBack,
  bgClass = "bg-[#fcfdf9]",
}: PatientPhoneShellProps) {
  const navigate = useNavigate();
  const { largeText, highContrast } = usePatientWorkflow();
  const [helpOpen, setHelpOpen] = useState(false);

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    navigate(-1);
  };

  return (
    <div className="min-h-screen w-full bg-[#eef4f0] flex justify-center sm:py-5 sm:px-4">
      <div
        className={`relative w-full max-w-[402px] min-h-screen sm:min-h-[844px] sm:max-h-[900px] sm:rounded-[32px] sm:shadow-[0_18px_48px_rgba(16,59,52,0.12)] flex flex-col overflow-hidden ${bgClass} ${
          highContrast
            ? "border-2 border-[#103b34] text-[#0b2924]"
            : "sm:border sm:border-[#d5e5dc] text-[#103b34]"
        } ${largeText ? "text-[16px]" : "text-[14px]"}`}
        style={{
          paddingTop: "env(safe-area-inset-top)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        {/* Top Fixed Patient Header matching Figma Header / Patient (1:4288) */}
        <header className="shrink-0 px-[24px] pt-[18px] pb-[8px]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link
                to="/patient/dashboard"
                className="inline-flex items-center gap-[9px]"
              >
                <img
                  src={hervoiceLeaf}
                  alt="HerVoice Care"
                  className="h-[25px] w-[25px] shrink-0"
                />
                <span className="font-bold text-[20px] leading-[28px] text-[#103d34] tracking-[-0.2px]">
                  HerVoice Care
                </span>
              </Link>

              {!hideBackHome && (
                <div className="mt-[6px] flex items-center gap-[22px]">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="min-h-[32px] font-bold text-[14px] leading-[20px] text-[#136957] hover:underline text-left"
                  >
                    ‹ Back
                  </button>
                  <Link
                    to="/patient/dashboard"
                    className="min-h-[32px] inline-flex items-center font-bold text-[14px] leading-[20px] text-[#136957] hover:underline"
                  >
                    Home
                  </Link>
                </div>
              )}
            </div>

            <div className="flex items-center gap-[8px] shrink-0">
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                aria-label="Help and clinic phrases"
                className={`h-[44px] w-[44px] rounded-full bg-white flex items-center justify-center font-bold text-[20px] text-[#103d34] transition-colors hover:bg-[#e3f3e9] ${
                  highContrast
                    ? "border-2 border-[#103d34]"
                    : "border border-[#103d34]"
                }`}
              >
                ?
              </button>
              <button
                type="button"
                onClick={() => navigate("/patient/notes-disguise")}
                className="h-[46px] px-[12px] rounded-[16px] bg-white border border-[#b93d3e] font-bold text-[14px] leading-[20px] text-[#b93d3e] hover:bg-[#fff3f2] transition-colors whitespace-nowrap"
              >
                Quick Exit
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable main viewport */}
        <main className="flex-1 overflow-y-auto px-[24px] pb-[20px]">
          {children}
        </main>

        {/* Optional Bottom Nav matching Figma Bottom Nav (1:880 / 1:380) */}
        {showBottomNav && <PatientBottomNav />}

        {/* Help & Clinic Support Sheet (HP1 / 04D modal) */}
        {helpOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#103b34]/40 p-3"
            role="dialog"
            aria-modal="true"
            aria-labelledby="patient-help-title"
          >
            <div className="w-full max-w-[380px] rounded-[24px] border border-[#d5e5dc] bg-[#fcfdf9] p-5 shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[1.1px] text-[#136957]">
                    ALWAYS AVAILABLE
                  </p>
                  <h2
                    id="patient-help-title"
                    className="text-[22px] font-bold text-[#103b34] mt-0.5"
                  >
                    Show to clinic staff
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setHelpOpen(false)}
                  className="h-9 px-3 rounded-[12px] border border-[#c6d9ce] bg-white text-[13px] font-bold text-[#136957]"
                >
                  Close
                </button>
              </div>

              <div className="space-y-2.5">
                <div className="rounded-[16px] border border-[#d5e5dc] bg-white p-3.5">
                  <p className="font-bold text-[15px] text-[#103b34]">
                    “Please write it down or use pictures.”
                  </p>
                  <p className="text-[12px] text-[#49645b] mt-0.5">
                    Show this card to reception, nurses, or your doctor.
                  </p>
                </div>
                <div className="rounded-[16px] border border-[#d5e5dc] bg-white p-3.5">
                  <p className="font-bold text-[15px] text-[#103b34]">
                    “I need a sign language interpreter.”
                  </p>
                </div>
                <div className="rounded-[16px] border border-[#d5e5dc] bg-white p-3.5">
                  <p className="font-bold text-[15px] text-[#103b34]">
                    “Please give me a moment.”
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setHelpOpen(false);
                    navigate("/patient/private-moment");
                  }}
                  className="h-[48px] rounded-[14px] bg-[#084a40] px-3 font-bold text-[14px] text-white"
                >
                  Private Moment
                </button>
                <Link
                  to="/doctor"
                  onClick={() => setHelpOpen(false)}
                  className="h-[48px] rounded-[14px] border border-[#c6d9ce] bg-white px-3 flex items-center justify-center font-bold text-[14px] text-[#136957]"
                >
                  Doctor Web view
                </Link>
              </div>
              <p className="text-[11px] text-[#49645b] text-center">
                Demo preview only · No emergency service or live clinic dispatch connected.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function PatientBottomNav() {
  const { pathname } = useLocation();
  const navItems = [
    { to: "/patient/dashboard", label: "Home", glyph: "⌂" },
    { to: "/patient/health-card", label: "Health", glyph: "✚" },
    { to: "/patient/visit-pass", label: "Visit", glyph: "▣" },
    { to: "/patient/settings", label: "Settings", glyph: "⚙" },
  ];

  return (
    <nav
      aria-label="Patient Navigation"
      className="shrink-0 mx-[24px] mb-[16px] mt-1 h-[64px] rounded-[18px] bg-white border border-[#d5e5dc] grid grid-cols-4 items-center px-1"
    >
      {navItems.map((item) => {
        const active =
          pathname === item.to ||
          (item.to === "/patient/visit-pass" &&
            (pathname.startsWith("/patient/share") ||
              pathname.startsWith("/patient/consultation")));
        return (
          <Link
            key={item.to}
            to={item.to}
            className={`h-[54px] rounded-[12px] flex flex-col items-center justify-center transition-colors ${
              active
                ? "text-[#136957] bg-[#e3f3e9]/55"
                : "text-[#49645b] hover:bg-[#f6f9f4]"
            }`}
          >
            <span className="font-bold text-[18px] leading-[22px]">{item.glyph}</span>
            <span className="text-[12px] leading-[16px] font-medium">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function PatientSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-[32px] w-[52px] shrink-0 items-center rounded-[18px] transition-colors ${
        checked ? "bg-[#065f46]" : "bg-[#d5e5dc]"
      }`}
    >
      <span
        className={`inline-block h-[24px] w-[24px] transform rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-[24px]" : "translate-x-[4px]"
        }`}
      />
    </button>
  );
}

/**
 * 05A · Notes (disguised) Quick Exit screen
 */
export function DisguisedNotesPage() {
  const navigate = useNavigate();
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [showPinSheet, setShowPinSheet] = useState(false);

  const handleUnlock = () => {
    if (pin === "1234" || pin === "0000") {
      setPinError("");
      setShowPinSheet(false);
      navigate("/patient/dashboard");
      return;
    }
    setPinError("Enter demo PIN 1234 to return to HerVoice Care.");
  };

  return (
    <div className="min-h-screen w-full bg-[#f5f6f7] flex justify-center sm:py-5 sm:px-4">
      <div className="relative w-full max-w-[402px] min-h-screen sm:min-h-[844px] sm:rounded-[32px] bg-white sm:border sm:border-[#e2e5e8] sm:shadow-xl flex flex-col p-6">
        <div className="flex items-center justify-between border-b border-[#eceff2] pb-4 pt-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6e7781]">
              Personal Notes (Disguise Mode)
            </p>
            <h1 className="text-[24px] font-bold text-[#1f2328]">Shopping &amp; Tasks</h1>
          </div>
          <button
            type="button"
            onClick={() => setShowPinSheet(true)}
            className="rounded-[12px] border border-[#d0d7de] px-3 py-2 text-[12px] font-semibold text-[#49645b] hover:bg-[#f6f8fa]"
          >
            Unlock app
          </button>
        </div>

        <div className="mt-5 space-y-3 flex-1">
          {[
            { title: "Grocery list", body: "Rice, red lentils, green beans, ginger, tea leaves" },
            { title: "Bus schedule", body: "7:45 AM Kandy Express · Return 2:30 PM" },
            { title: "Tailor pickup", body: "Collect cotton blouse on Friday afternoon" },
          ].map((note) => (
            <div
              key={note.title}
              className="rounded-[16px] border border-[#e5e9ec] bg-[#fafbfc] p-4"
            >
              <h2 className="font-bold text-[15px] text-[#1f2328]">{note.title}</h2>
              <p className="mt-1 text-[13px] text-[#57606a]">{note.body}</p>
            </div>
          ))}
        </div>

        <div className="rounded-[14px] bg-[#f6f9f4] border border-[#d5e5dc] p-3.5 text-[12px] text-[#49645b]">
          Quick Exit disguise screen (Demo Safe Start · No real device lock integration).
        </div>

        {showPinSheet && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/35 p-4">
            <div className="w-full max-w-[360px] rounded-[20px] bg-white p-5 space-y-3 shadow-2xl">
              <h2 className="text-[18px] font-bold text-[#103b34]">
                Return to HerVoice Care
              </h2>
              <p className="text-[13px] text-[#49645b]">
                Simulated PIN check (enter <span className="font-bold">1234</span>).
              </p>
              <input
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter PIN (1234)"
                className="h-[46px] w-full rounded-[12px] border border-[#d5e5dc] px-3.5 text-[16px] tracking-widest"
              />
              {pinError && <p className="text-[12px] font-medium text-[#b93d3e]">{pinError}</p>}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowPinSheet(false)}
                  className="h-[44px] rounded-[12px] border border-[#c6d9ce] font-bold text-[14px] text-[#49645b]"
                >
                  Stay here
                </button>
                <button
                  type="button"
                  onClick={handleUnlock}
                  className="h-[44px] rounded-[12px] bg-[#084a40] font-bold text-[14px] text-white"
                >
                  Unlock
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
