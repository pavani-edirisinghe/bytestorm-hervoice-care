import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useNavigate } from "react-router-dom";
import leafMarkUrl from "../../assets/figma/hervoice-leaf.svg";
import bellIconUrl from "../../assets/figma/icon-bell.svg";
import lockIconUrl from "../../assets/figma/icon-lock.svg";
import navDashboardUrl from "../../assets/figma/nav-dashboard.svg";
import navSummaryUrl from "../../assets/figma/nav-approved-summary.svg";
import navConsultationUrl from "../../assets/figma/nav-consultation.svg";
import { useAuth } from "../../context/AuthContext";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import { MOBILE_WEB_URL } from "../../services/doctorAdminApi";
import type { PrivateMomentAlert } from "@hervoice/shared";

interface DoctorLayoutProps {
  children: ReactNode;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  searchInputRef?: React.RefObject<HTMLInputElement>;
  alert?: PrivateMomentAlert | null;
  onAcknowledgeAlert?: () => void;
}

/**
 * Shared clinician desktop shell matching the Figma Doctor Web frame:
 * 252px deep emerald sidebar (#084a40) and 78px clinic top bar (#f6f9f4),
 * plus D13-L (Session Locked) and D13-E (Network Error) supporting overlays/states.
 */
export function DoctorLayout({
  children,
  searchQuery = "",
  onSearchChange,
  searchInputRef,
  alert,
  onAcknowledgeAlert,
}: DoctorLayoutProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { doctorProfile, logout } = useAuth();
  const {
    isLocked,
    setIsLocked,
    networkError,
    setNetworkError,
    notificationsEnabled,
  } = useDoctorWorkflow();

  const navItems = [
    {
      to: "/doctor",
      label: t("doctor.layout.nav.dashboard"),
      icon: navDashboardUrl,
      end: true,
    },
    {
      to: "/doctor/approved-summary",
      label: t("doctor.layout.nav.approvedSummary"),
      icon: navSummaryUrl,
      end: false,
    },
    {
      to: "/doctor/consultation/HV-042",
      label: t("doctor.layout.nav.consultation"),
      icon: navConsultationUrl,
      end: false,
    },
  ];

  const doctorName = doctorProfile?.fullName ?? "Dr. Maya Silva";
  const clinicName = doctorProfile?.clinics?.[0]?.name ?? t("doctor.signIn.clinicName");
  const doctorInitials =
    doctorName
      .replace(/^Dr\.?\s+/i, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "MS";

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unlockPassword, setUnlockPassword] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notificationsEnabled && alert && !alert.acknowledged ? 1 : 0;

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleUnlock = (event: FormEvent) => {
    event.preventDefault();
    if (!unlockPassword.trim()) {
      setUnlockError(t("doctor.signIn.missingCredentialsError"));
      return;
    }
    setUnlockError("");
    setUnlockPassword("");
    setIsLocked(false);
  };

  return (
    <div className="min-h-screen bg-hv-page font-sans text-hv-ink flex">
      {/* Clinician navigation sidebar — 252px fixed on desktop */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-[252px] bg-hv-sidebar text-white flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          mobileNavOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
        aria-label={t("doctor.layout.sidebarCaption")}
      >
        <div className="flex items-center justify-between px-[25px] pt-[32px] pb-[40px]">
          <Link
            to="/doctor"
            onClick={() => setMobileNavOpen(false)}
            className="flex items-center gap-[13px] focus:outline-none focus-visible:ring-2 focus-visible:ring-hv-gold-leaf rounded-lg"
          >
            <span className="flex size-[31px] shrink-0 items-center justify-center">
              <img
                src={leafMarkUrl}
                alt=""
                width={25}
                height={26}
                className="block shrink-0"
              />
            </span>
            <span className="text-[22px] font-bold leading-none tracking-[-0.01em] text-white whitespace-nowrap">
              {t("common.appName")}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            aria-label={t("common.close")}
          >
            <X size={20} />
          </button>
        </div>

        <nav
          className="flex flex-col gap-[12px] px-[14px]"
          aria-label={t("doctor.layout.sidebarCaption")}
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileNavOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-[13px] min-h-[52px] px-[12px] py-2 rounded-[12px] text-[15px] font-bold leading-snug transition-colors ${
                  isActive
                    ? "bg-hv-sidebar-active text-white"
                    : "text-white/95 hover:bg-white/10"
                }`
              }
            >
              <span className="flex size-[23px] shrink-0 items-center justify-center">
                <img src={item.icon} alt="" className="block shrink-0" />
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {mobileNavOpen && (
        <button
          type="button"
          className="fixed inset-0 z-20 bg-hv-ink/30 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-label={t("common.close")}
        />
      )}

      {/* Main right column */}
      <div className="flex-1 min-w-0 lg:ml-[252px] flex flex-col min-h-screen">
        {/* Clinic top bar — 78px tall with inset 1px divider */}
        <header className="w-full bg-hv-page">
          <div className="max-w-[1028px] min-h-[78px] px-4 sm:px-[32px] flex items-center gap-3 sm:gap-[18px]">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden inline-flex items-center justify-center size-10 rounded-[12px] bg-white border border-hv-border text-hv-ink hover:bg-hv-mint-card"
              aria-label={t("doctor.layout.mobileMenuAria")}
            >
              <Menu size={20} />
            </button>

            <p className="text-[18px] sm:text-[20px] font-bold leading-[28px] text-hv-ink truncate mr-auto">
              {clinicName}
            </p>

            {/* Search patient input */}
            <div className="hidden md:block w-[280px] xl:w-[410px] shrink-0">
              <label htmlFor="clinic-search-patient" className="sr-only">
                {t("doctor.dashboard.searchAria")}
              </label>
              <input
                id="clinic-search-patient"
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  if (onSearchChange) {
                    onSearchChange(e.target.value);
                  } else {
                    navigate("/doctor");
                  }
                }}
                placeholder={t("doctor.dashboard.searchPlaceholder")}
                className="w-full h-[46px] px-[15px] bg-white border border-hv-border rounded-[12px] text-[14px] leading-[21px] text-hv-ink placeholder:text-hv-muted focus:outline-none focus:border-hv-sidebar-active focus:ring-2 focus:ring-hv-mint-chip transition"
              />
            </div>

            {/* Notifications button */}
            <div className="relative shrink-0" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((open) => !open)}
                className="relative flex items-center justify-center w-[48px] h-[46px] bg-white border border-hv-border rounded-[12px] hover:bg-hv-mint-card/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-hv-sidebar-active"
                aria-label={t("doctor.layout.notificationsAria")}
              >
                <img
                  src={bellIconUrl}
                  alt=""
                  width={40}
                  height={40}
                  className="block shrink-0"
                />
                {unreadCount > 0 && (
                  <span className="absolute -top-[5px] right-[-1px] min-w-[20px] h-[24px] px-1.5 rounded-[10px] bg-hv-badge-red text-white text-[12px] leading-[24px] text-center font-normal">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-[310px] bg-white border border-hv-border rounded-[16px] shadow-lg p-4 z-40">
                  <div className="flex items-center justify-between mb-2 gap-2">
                    <span className="text-[14px] font-bold text-hv-ink">
                      {t("doctor.layout.notificationsTitle")}
                    </span>
                    <span className="text-[12px] text-hv-muted">
                      {unreadCount > 0
                        ? t("doctor.layout.notificationsPending")
                        : t("doctor.layout.notificationsClear")}
                    </span>
                  </div>
                  {unreadCount > 0 && alert ? (
                    <div className="rounded-[12px] bg-hv-alert-bg border border-hv-alert-border p-3">
                      <p className="text-[13px] font-bold text-hv-alert-text">
                        {t("doctor.privateMomentCard.requestedTitle")}
                      </p>
                      <p className="text-[13px] text-hv-ink mt-1">{alert.message}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {onAcknowledgeAlert && (
                          <button
                            type="button"
                            onClick={() => {
                              onAcknowledgeAlert();
                              setNotifOpen(false);
                            }}
                            className="px-3 py-1.5 rounded-[10px] bg-hv-sidebar text-white text-[12px] font-bold hover:bg-hv-sidebar-active transition-colors"
                          >
                            {t("doctor.privateMomentCard.acknowledgeBtn")}
                          </button>
                        )}
                        <Link
                          to="/doctor/private-moment"
                          onClick={() => setNotifOpen(false)}
                          className="px-3 py-1.5 rounded-[10px] bg-white border border-hv-border-btn text-hv-sidebar-active text-[12px] font-bold"
                        >
                          {t("doctor.layout.openPrivateMoment")}
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[13px] text-hv-muted py-2">
                      {t("doctor.layout.noAlertsBody")}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Doctor Avatar */}
            <div className="relative shrink-0" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((open) => !open)}
                className="flex items-center justify-center size-[48px] rounded-full bg-hv-sidebar-active text-white text-[20px] font-bold leading-[28px] hover:bg-hv-sidebar transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-hv-sidebar-active"
                aria-label={t("doctor.layout.doctorMenuAria")}
              >
                {doctorInitials}
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-[260px] bg-white border border-hv-border rounded-[16px] shadow-lg p-3 z-40">
                  <div className="px-2 py-1.5 border-b border-hv-border/60 mb-1.5">
                    <p className="text-[14px] font-bold text-hv-ink">{doctorName}</p>
                    <p className="text-[12px] text-hv-muted">{clinicName}</p>
                  </div>
                  <Link
                    to="/doctor/settings"
                    onClick={() => setProfileOpen(false)}
                    className="block px-2 py-2 rounded-[10px] text-[13px] text-hv-ink hover:bg-hv-mint-card"
                  >
                    {t("doctor.layout.profileAndSettings")}
                  </Link>
                  <Link
                    to="/doctor/help"
                    onClick={() => setProfileOpen(false)}
                    className="block px-2 py-2 rounded-[10px] text-[13px] text-hv-ink hover:bg-hv-mint-card"
                  >
                    {t("doctor.help.title")}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setIsLocked(true);
                    }}
                    className="w-full text-left px-2 py-2 rounded-[10px] text-[13px] text-hv-ink hover:bg-hv-mint-card"
                  >
                    {t("doctor.layout.lockScreen")}
                  </button>
                  <Link
                    to="/doctor/appointments"
                    onClick={() => setProfileOpen(false)}
                    className="block px-2 py-2 rounded-[10px] text-[13px] text-hv-ink hover:bg-hv-mint-card"
                  >
                    {t("doctor.supportingPages.appointmentsTitle")}
                  </Link>
                  <a
                    href={MOBILE_WEB_URL}
                    onClick={() => setProfileOpen(false)}
                    className="block px-2 py-2 rounded-[10px] font-bold text-[13px] text-hv-sidebar-active hover:bg-hv-mint-card"
                  >
                    {t("common.patientView")}
                  </a>
                  <button
                    type="button"
                    onClick={async () => {
                      setProfileOpen(false);
                      await logout();
                      navigate("/doctor/sign-in", { replace: true });
                    }}
                    className="w-full text-left px-2 py-2 rounded-[10px] text-[13px] text-hv-alert-text hover:bg-hv-alert-bg"
                  >
                    {t("doctor.layout.signOut")}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Inset divider matching Figma */}
          <div className="max-w-[1028px] px-4 sm:px-[32px]">
            <div className="h-px bg-hv-border w-full" />
          </div>
        </header>

        {/* Mobile search bar below header on small screens */}
        <div className="md:hidden px-4 pt-3">
          <label htmlFor="clinic-search-patient-mobile" className="sr-only">
            {t("doctor.dashboard.searchAria")}
          </label>
          <input
            id="clinic-search-patient-mobile"
            type="search"
            value={searchQuery}
            onChange={(e) => {
              if (onSearchChange) {
                onSearchChange(e.target.value);
              } else {
                navigate("/doctor");
              }
            }}
            placeholder={t("doctor.dashboard.searchPlaceholder")}
            className="w-full h-[44px] px-[15px] bg-white border border-hv-border rounded-[12px] text-[14px] text-hv-ink placeholder:text-hv-muted focus:outline-none focus:border-hv-sidebar-active"
          />
        </div>

        <main className="flex-1 w-full max-w-[1028px] px-4 sm:px-[32px] pt-[28px] pb-[26px]">
          {networkError ? (
            /* D13-E · Network Error */
            <div className="min-h-[580px] flex items-center justify-center">
              <div className="w-full max-w-[560px] bg-white border border-hv-border rounded-[18px] px-6 sm:px-[47px] py-10 text-center">
                <h1 className="text-[25px] font-bold leading-[32px] text-hv-ink">
                  {t("doctor.layout.networkBannerTitle")}
                </h1>
                <p className="mt-4 text-[18px] leading-[27px] text-hv-muted">
                  {t("doctor.layout.networkBannerBody")}
                </p>
                <button
                  type="button"
                  onClick={() => setNetworkError(false)}
                  className="mt-10 w-full min-h-[56px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
                >
                  {t("doctor.layout.tryAgainBtn")}
                </button>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* D13-L · Session Locked overlay */}
      {isLocked && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="session-locked-title"
          className="fixed inset-0 z-50 bg-[#082e27]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-[560px] bg-white border border-hv-border rounded-[18px] px-6 sm:px-[47px] py-8">
            <div className="flex justify-center">
              <img src={lockIconUrl} alt="" width={48} height={48} />
            </div>
            <h2
              id="session-locked-title"
              className="mt-5 text-[25px] font-bold leading-[32px] text-hv-ink text-center"
            >
              {t("doctor.layout.lockTitle")}
            </h2>
            <p className="mt-3 text-[18px] leading-[27px] text-hv-muted text-center">
              {t("doctor.layout.lockSubtitle")}
            </p>

            <form onSubmit={handleUnlock} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="unlock-password"
                  className="block text-[14px] font-bold leading-[20px] text-hv-ink mb-2"
                >
                  {t("doctor.signIn.passwordLabel")}
                </label>
                <input
                  id="unlock-password"
                  type="password"
                  value={unlockPassword}
                  onChange={(e) => {
                    setUnlockPassword(e.target.value);
                    setUnlockError("");
                  }}
                  placeholder={t("doctor.sharedPreview.passwordEnterPlaceholder")}
                  className="w-full h-[48px] px-[15px] bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink focus:outline-none focus:border-hv-sidebar-active"
                />
                {unlockError && (
                  <p className="mt-2 text-[13px] text-hv-error-text">{unlockError}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full min-h-[56px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
              >
                {t("doctor.layout.unlockBtn")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
