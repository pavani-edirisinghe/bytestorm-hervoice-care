import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import leafMarkUrl from "../../assets/figma/hervoice-leaf.svg";
import bellIconUrl from "../../assets/figma/icon-bell.svg";
import lockIconUrl from "../../assets/figma/icon-lock.svg";
import navDashboardUrl from "../../assets/figma/nav-dashboard.svg";
import navSummaryUrl from "../../assets/figma/nav-approved-summary.svg";
import navConsultationUrl from "../../assets/figma/nav-consultation.svg";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import type { PrivateMomentAlert } from "../../types";

interface DoctorLayoutProps {
  children: ReactNode;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  searchInputRef?: React.RefObject<HTMLInputElement>;
  alert?: PrivateMomentAlert | null;
  onAcknowledgeAlert?: () => void;
}

const navItems = [
  {
    to: "/doctor",
    label: "Dashboard",
    icon: navDashboardUrl,
    end: true,
  },
  {
    to: "/doctor/approved-summary",
    label: "Approved summary",
    icon: navSummaryUrl,
    end: false,
  },
  {
    to: "/doctor/consultation/HV-042",
    label: "Consultation",
    icon: navConsultationUrl,
    end: false,
  },
];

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
  const {
    isLocked,
    setIsLocked,
    networkError,
    setNetworkError,
    notificationsEnabled,
  } = useDoctorWorkflow();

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
      setUnlockError("Enter any password to unlock this demo session.");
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
        aria-label="Clinician navigation"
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
              HerVoice Care
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex flex-col gap-[12px] px-[14px]" aria-label="Doctor navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileNavOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-[13px] h-[52px] px-[12px] rounded-[12px] text-[16px] font-bold leading-none transition-colors ${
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
          aria-label="Close menu backdrop"
        />
      )}

      {/* Main right column */}
      <div className="flex-1 min-w-0 lg:ml-[252px] flex flex-col min-h-screen">
        {/* Clinic top bar — 78px tall with inset 1px divider */}
        <header className="w-full bg-hv-page">
          <div className="max-w-[1028px] h-[78px] px-4 sm:px-[32px] flex items-center gap-3 sm:gap-[18px]">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden inline-flex items-center justify-center size-10 rounded-[12px] bg-white border border-hv-border text-hv-ink hover:bg-hv-mint-card"
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>

            <p className="text-[18px] sm:text-[20px] font-bold leading-[28px] text-hv-ink truncate mr-auto">
              Kandy Teaching Clinic
            </p>

            {/* Search patient input */}
            <div className="hidden md:block w-[280px] xl:w-[410px] shrink-0">
              <label htmlFor="clinic-search-patient" className="sr-only">
                Search patient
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
                placeholder="Search patient"
                className="w-full h-[46px] px-[15px] bg-white border border-hv-border rounded-[12px] text-[14px] leading-[21px] text-hv-ink placeholder:text-hv-muted focus:outline-none focus:border-hv-sidebar-active focus:ring-2 focus:ring-hv-mint-chip transition"
              />
            </div>

            {/* Notifications button */}
            <div className="relative shrink-0" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((open) => !open)}
                className="relative flex items-center justify-center w-[48px] h-[46px] bg-white border border-hv-border rounded-[12px] hover:bg-hv-mint-card/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-hv-sidebar-active"
                aria-label={
                  unreadCount > 0
                    ? `Notifications, ${unreadCount} unread`
                    : "Notifications, no unread alerts"
                }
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
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[14px] font-bold text-hv-ink">Notifications</span>
                    <span className="text-[12px] text-hv-muted">Mock alerts</span>
                  </div>
                  {unreadCount > 0 && alert ? (
                    <div className="rounded-[12px] bg-hv-alert-bg border border-hv-alert-border p-3">
                      <p className="text-[13px] font-bold text-hv-alert-text">
                        Private Moment requested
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
                            Acknowledge
                          </button>
                        )}
                        <Link
                          to="/doctor/private-moment"
                          onClick={() => setNotifOpen(false)}
                          className="px-3 py-1.5 rounded-[10px] bg-white border border-hv-border-btn text-hv-sidebar-active text-[12px] font-bold"
                        >
                          Open Private Moment
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[13px] text-hv-muted py-2">
                      No unread alerts at Kandy Teaching Clinic.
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
                aria-label="Dr. Maya Silva profile menu"
              >
                MS
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-[250px] bg-white border border-hv-border rounded-[16px] shadow-lg p-3 z-40">
                  <div className="px-2 py-1.5 border-b border-hv-border/60 mb-1.5">
                    <p className="text-[14px] font-bold text-hv-ink">Dr. Maya Silva</p>
                    <p className="text-[12px] text-hv-muted">Kandy Teaching Clinic</p>
                  </div>
                  <Link
                    to="/doctor/settings"
                    onClick={() => setProfileOpen(false)}
                    className="block px-2 py-2 rounded-[10px] text-[13px] text-hv-ink hover:bg-hv-mint-card"
                  >
                    Profile and Settings
                  </Link>
                  <Link
                    to="/doctor/help"
                    onClick={() => setProfileOpen(false)}
                    className="block px-2 py-2 rounded-[10px] text-[13px] text-hv-ink hover:bg-hv-mint-card"
                  >
                    Help for doctors
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setIsLocked(true);
                    }}
                    className="w-full text-left px-2 py-2 rounded-[10px] text-[13px] text-hv-ink hover:bg-hv-mint-card"
                  >
                    Lock screen
                  </button>
                  <Link
                    to="/doctor/appointments"
                    onClick={() => setProfileOpen(false)}
                    className="block px-2 py-2 rounded-[10px] text-[13px] text-hv-ink hover:bg-hv-mint-card"
                  >
                    All appointments
                  </Link>
                  <Link
                    to="/patient"
                    onClick={() => setProfileOpen(false)}
                    className="block px-2 py-2 rounded-[10px] font-bold text-[13px] text-hv-sidebar-active hover:bg-hv-mint-card"
                  >
                    Preview Patient Mobile
                  </Link>
                  <Link
                    to="/doctor/sign-in"
                    onClick={() => setProfileOpen(false)}
                    className="block px-2 py-2 rounded-[10px] text-[13px] text-hv-alert-text hover:bg-hv-alert-bg"
                  >
                    Sign out
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Inset divider matching Figma (32px side inset inside 1028px column) */}
          <div className="max-w-[1028px] px-4 sm:px-[32px]">
            <div className="h-px bg-hv-border w-full" />
          </div>
        </header>

        {/* Mobile search bar below header on small screens */}
        <div className="md:hidden px-4 pt-3">
          <label htmlFor="clinic-search-patient-mobile" className="sr-only">
            Search patient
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
            placeholder="Search patient"
            className="w-full h-[44px] px-[15px] bg-white border border-hv-border rounded-[12px] text-[14px] text-hv-ink placeholder:text-hv-muted focus:outline-none focus:border-hv-sidebar-active"
          />
        </div>

        <main className="flex-1 w-full max-w-[1028px] px-4 sm:px-[32px] pt-[28px] pb-[26px]">
          {networkError ? (
            /* D13-E · Network Error */
            <div className="min-h-[580px] flex items-center justify-center">
              <div className="w-full max-w-[560px] bg-white border border-hv-border rounded-[18px] px-6 sm:px-[47px] py-10 text-center">
                <h1 className="text-[25px] font-bold leading-[32px] text-hv-ink">
                  No connection
                </h1>
                <p className="mt-4 text-[18px] leading-[27px] text-hv-muted">
                  Your changes are safe. Check your connection.
                </p>
                <button
                  type="button"
                  onClick={() => setNetworkError(false)}
                  className="mt-10 w-full h-[56px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
                >
                  Try again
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
              Session locked for privacy
            </h2>
            <p className="mt-3 text-[18px] leading-[27px] text-hv-muted text-center">
              Locked after 10 minutes idle.
            </p>

            <form onSubmit={handleUnlock} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="unlock-password"
                  className="block text-[14px] font-bold leading-[20px] text-hv-ink mb-2"
                >
                  Password
                </label>
                <input
                  id="unlock-password"
                  type="password"
                  value={unlockPassword}
                  onChange={(e) => {
                    setUnlockPassword(e.target.value);
                    setUnlockError("");
                  }}
                  placeholder="Enter demo password"
                  className="w-full h-[48px] px-[15px] bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink focus:outline-none focus:border-hv-sidebar-active"
                />
                {unlockError && (
                  <p className="mt-2 text-[13px] text-hv-error-text">{unlockError}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full h-[56px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
              >
                Unlock
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
