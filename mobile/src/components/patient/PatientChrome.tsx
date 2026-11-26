import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import hervoiceLeaf from "../../assets/figma/hervoice-leaf.svg";
import { usePatientWorkflow } from "../../context/PatientWorkflowContext";
import { DOCTOR_WEB_URL } from "../../services/patientApi";
import { isNativeMobileApp } from "../../utils/platform";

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
  const { t } = useTranslation();
  const { largeText, highContrast } = usePatientWorkflow();
  const [helpOpen, setHelpOpen] = useState(false);
  const nativeApp = isNativeMobileApp();

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    navigate(-1);
  };

  return (
    <div
      className={
        nativeApp
          ? "h-[100dvh] w-full bg-[#fcfdf9] flex justify-center overflow-hidden"
          : "min-h-screen w-full bg-[#eef4f0] flex justify-center sm:py-5 sm:px-4"
      }
    >
      <div
        className={`relative w-full flex flex-col overflow-hidden ${bgClass} ${
          nativeApp
            ? "h-full max-w-none"
            : "max-w-[402px] min-h-screen sm:min-h-[844px] sm:max-h-[900px] sm:rounded-[32px] sm:shadow-[0_18px_48px_rgba(16,59,52,0.12)]"
        } ${
          highContrast
            ? "border-2 border-[#103b34] text-[#0b2924]"
            : nativeApp
              ? "text-[#103b34]"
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
                  alt={t("common.appName")}
                  className="h-[25px] w-[25px] shrink-0"
                />
                <span className="font-bold text-[20px] leading-[28px] text-[#103d34] tracking-[-0.2px]">
                  {t("common.appName")}
                </span>
              </Link>

              {!hideBackHome && (
                <div className="mt-[6px] flex flex-wrap items-center gap-x-[22px] gap-y-1">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="min-h-[32px] font-bold text-[14px] leading-[20px] text-[#136957] hover:underline text-left"
                  >
                    ‹ {t("common.back")}
                  </button>
                  <Link
                    to="/patient/dashboard"
                    className="min-h-[32px] inline-flex items-center font-bold text-[14px] leading-[20px] text-[#136957] hover:underline"
                  >
                    {t("common.home")}
                  </Link>
                </div>
              )}
            </div>

            <div className="flex items-center gap-[8px] shrink-0">
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                aria-label={t("common.helpAndPhrasesAria")}
                className={`h-[44px] w-[44px] shrink-0 rounded-full bg-white flex items-center justify-center font-bold text-[20px] text-[#103d34] transition-colors hover:bg-[#e3f3e9] ${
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
                className="min-h-[44px] max-w-[132px] px-[10px] py-1.5 rounded-[16px] bg-white border border-[#b93d3e] font-bold text-[13px] leading-tight text-[#b93d3e] hover:bg-[#fff3f2] transition-colors text-center"
              >
                {t("common.quickExit")}
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable main viewport */}
        <main className="flex-1 min-h-0 overflow-y-auto px-[24px] pb-[20px]">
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
                    {t("patient.helpSheet.eyebrow")}
                  </p>
                  <h2
                    id="patient-help-title"
                    className="text-[22px] font-bold text-[#103b34] mt-0.5 leading-snug"
                  >
                    {t("patient.helpSheet.title")}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setHelpOpen(false)}
                  className="min-h-[36px] shrink-0 px-3 py-1 rounded-[12px] border border-[#c6d9ce] bg-white text-[13px] font-bold text-[#136957]"
                >
                  {t("common.close")}
                </button>
              </div>

              <div className="space-y-2.5">
                <div className="rounded-[16px] border border-[#d5e5dc] bg-white p-3.5">
                  <p className="font-bold text-[15px] text-[#103b34] leading-snug">
                    {t("patient.helpSheet.phrase1")}
                  </p>
                  <p className="text-[12px] text-[#49645b] mt-1 leading-snug">
                    {t("patient.helpSheet.phrase1Caption")}
                  </p>
                </div>
                <div className="rounded-[16px] border border-[#d5e5dc] bg-white p-3.5">
                  <p className="font-bold text-[15px] text-[#103b34] leading-snug">
                    {t("patient.helpSheet.phrase2")}
                  </p>
                </div>
                <div className="rounded-[16px] border border-[#d5e5dc] bg-white p-3.5">
                  <p className="font-bold text-[15px] text-[#103b34] leading-snug">
                    {t("patient.helpSheet.phrase3")}
                  </p>
                </div>
              </div>

              <div
                className={`grid gap-2.5 pt-1 ${
                  nativeApp ? "grid-cols-1" : "grid-cols-2"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setHelpOpen(false);
                    navigate("/patient/private-moment");
                  }}
                  className="min-h-[48px] rounded-[14px] bg-[#084a40] px-3 py-2 font-bold text-[13px] leading-snug text-white"
                >
                  {t("patient.helpSheet.privateMomentBtn")}
                </button>
                {!nativeApp && (
                  <a
                    href={DOCTOR_WEB_URL}
                    onClick={() => setHelpOpen(false)}
                    className="min-h-[48px] rounded-[14px] border border-[#c6d9ce] bg-white px-3 py-2 flex items-center justify-center text-center font-bold text-[13px] leading-snug text-[#136957]"
                  >
                    {t("common.doctorWebView")}
                  </a>
                )}
              </div>
              <p className="text-[11px] text-[#49645b] text-center leading-snug">
                {t("clinicalReviewGlossary.emergencyNotConnectedNotice")}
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
  const { t } = useTranslation();
  const navItems = [
    { to: "/patient/dashboard", label: t("patient.nav.home"), glyph: "⌂" },
    { to: "/patient/health-card", label: t("patient.nav.health"), glyph: "✚" },
    { to: "/patient/visit-pass", label: t("patient.nav.visit"), glyph: "▣" },
    { to: "/patient/settings", label: t("patient.nav.settings"), glyph: "⚙" },
  ];

  return (
    <nav
      aria-label={t("patient.nav.navAria")}
      className="shrink-0 mx-[24px] mb-[16px] mt-1 min-h-[64px] rounded-[18px] bg-white border border-[#d5e5dc] grid grid-cols-4 items-center px-1 py-1"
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
            className={`min-h-[54px] rounded-[12px] px-1 py-1 flex flex-col items-center justify-center text-center transition-colors ${
              active
                ? "text-[#136957] bg-[#e3f3e9]/55"
                : "text-[#49645b] hover:bg-[#f6f9f4]"
            }`}
          >
            <span className="font-bold text-[18px] leading-[22px]">{item.glyph}</span>
            <span className="text-[11px] leading-[15px] font-medium break-words">
              {item.label}
            </span>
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
  const { t } = useTranslation();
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
    setPinError(t("patient.disguisedNotes.pinError"));
  };

  return (
    <div className="min-h-screen w-full bg-[#f5f6f7] flex justify-center sm:py-5 sm:px-4">
      <div className="relative w-full max-w-[402px] min-h-screen sm:min-h-[844px] sm:rounded-[32px] bg-white sm:border sm:border-[#e2e5e8] sm:shadow-xl flex flex-col p-6">
        <div className="flex items-center justify-between gap-2 border-b border-[#eceff2] pb-4 pt-2">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6e7781]">
              {t("patient.disguisedNotes.eyebrow")}
            </p>
            <h1 className="text-[22px] font-bold text-[#1f2328] leading-snug">
              {t("patient.disguisedNotes.title")}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setShowPinSheet(true)}
            className="shrink-0 rounded-[12px] border border-[#d0d7de] px-3 py-2 text-[12px] font-semibold text-[#49645b] hover:bg-[#f6f8fa]"
          >
            {t("patient.disguisedNotes.unlockBtn")}
          </button>
        </div>

        <div className="mt-5 space-y-3 flex-1">
          {[
            {
              title: t("patient.disguisedNotes.sample1Title"),
              body: t("patient.disguisedNotes.sample1Body"),
            },
            {
              title: t("patient.disguisedNotes.sample2Title"),
              body: t("patient.disguisedNotes.sample2Body"),
            },
            {
              title: t("patient.disguisedNotes.sample3Title"),
              body: t("patient.disguisedNotes.sample3Body"),
            },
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
          {t("patient.disguisedNotes.footerNotice")}
        </div>

        {showPinSheet && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/35 p-4">
            <div className="w-full max-w-[360px] rounded-[20px] bg-white p-5 space-y-3 shadow-2xl">
              <h2 className="text-[18px] font-bold text-[#103b34]">
                {t("patient.disguisedNotes.pinTitle")}
              </h2>
              <p className="text-[13px] text-[#49645b]">
                {t("patient.disguisedNotes.pinPromptPrefix")}{" "}
                <span className="font-bold">1234</span>).
              </p>
              <input
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder={t("patient.disguisedNotes.pinPlaceholder")}
                className="h-[46px] w-full rounded-[12px] border border-[#d5e5dc] px-3.5 text-[16px] tracking-widest"
              />
              {pinError && <p className="text-[12px] font-medium text-[#b93d3e]">{pinError}</p>}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowPinSheet(false)}
                  className="min-h-[44px] rounded-[12px] border border-[#c6d9ce] font-bold text-[14px] text-[#49645b] px-2 py-2"
                >
                  {t("patient.disguisedNotes.stayHereBtn")}
                </button>
                <button
                  type="button"
                  onClick={handleUnlock}
                  className="min-h-[44px] rounded-[12px] bg-[#084a40] font-bold text-[14px] text-white px-2 py-2"
                >
                  {t("patient.disguisedNotes.unlockActionBtn")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
