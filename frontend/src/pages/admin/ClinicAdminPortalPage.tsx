import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  LogOut,
  Mail,
  Menu,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import leafMarkUrl from "../../assets/figma/hervoice-leaf.svg";
import { useAuth } from "../../context/AuthContext";
import { changeAppLanguage } from "../../i18n/config";
import { uiLangToApi, type UiLanguageCode } from "@hervoice/shared";
import {
  doctorAdminApi,
  ApiError,
  type ApiAdminDoctorRow,
  type ApiAdminInvitationRow,
  type ApiAdminOverview,
  type ApiDevEmailMessage,
  type ApiInviteStatus,
} from "../../services/doctorAdminApi";

type AdminTab = "overview" | "doctors" | "invitations" | "devMailbox";
type InviteFilter = "ALL" | ApiInviteStatus;

export function ClinicAdminPortalPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { adminProfile, logout, setAdminProfileLocal } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [overview, setOverview] = useState<ApiAdminOverview | null>(null);
  const [doctors, setDoctors] = useState<ApiAdminDoctorRow[]>([]);
  const [invitations, setInvitations] = useState<ApiAdminInvitationRow[]>([]);
  const [devEmails, setDevEmails] = useState<ApiDevEmailMessage[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [bannerError, setBannerError] = useState("");
  const [bannerSuccess, setBannerSuccess] = useState("");

  // Invite form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [specialty, setSpecialty] = useState("Obstetrics & Gynecology");
  const [roleInClinic, setRoleInClinic] = useState<"CLINICIAN" | "LEAD_PHYSICIAN">(
    "CLINICIAN",
  );
  const [verificationNote, setVerificationNote] = useState("");
  const [identityVerified, setIdentityVerified] = useState(false);
  const [inviting, setInviting] = useState(false);

  // Action states
  const [inviteFilter, setInviteFilter] = useState<InviteFilter>("ALL");
  const [updatingMembershipId, setUpdatingMembershipId] = useState<string | null>(
    null,
  );
  const [actingInviteId, setActingInviteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeLang = (i18n.language as UiLanguageCode) || "en";

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    setBannerError("");
    try {
      const [ov, docsRes, invRes] = await Promise.all([
        doctorAdminApi.getAdminOverview(),
        doctorAdminApi.getAdminDoctors(),
        doctorAdminApi.getAdminInvitations(),
      ]);
      setOverview(ov);
      setDoctors(docsRes.doctors);
      setInvitations(invRes.invitations);

      if (ov.mail.devMailboxAvailable) {
        try {
          const mailRes = await doctorAdminApi.getAdminDevEmails();
          setDevEmails(mailRes.emails);
        } catch {
          setDevEmails([]);
        }
      } else {
        setDevEmails([]);
      }
    } catch (err) {
      setBannerError(
        err instanceof ApiError ? err.message : t("admin.signIn.serverUnreachableError"),
      );
    } finally {
      setLoadingData(false);
    }
  }, [t]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleLanguageChange = async (code: UiLanguageCode) => {
    changeAppLanguage(code);
    try {
      const res = await doctorAdminApi.updateAdminPreferences({
        preferredLanguage: uiLangToApi(code),
      });
      if (adminProfile) {
        setAdminProfileLocal({
          ...adminProfile,
          preferredLanguage: res.preferredLanguage,
          languageCode: res.languageCode,
        });
      }
    } catch {
      // Language already updated locally
    }
  };

  const handleInviteSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBannerError("");
    setBannerSuccess("");
    if (!identityVerified) {
      setBannerError(t("admin.inviteForm.missingVerificationError"));
      return;
    }

    setInviting(true);
    try {
      const created = await doctorAdminApi.createAdminInvitation({
        fullName: fullName.trim(),
        email: email.trim(),
        licenseNumber: licenseNumber.trim(),
        specialty: specialty.trim(),
        roleInClinic,
        verificationNote: verificationNote.trim() || undefined,
        identityVerifiedByAdmin: true,
      });

      setFullName("");
      setEmail("");
      setLicenseNumber("");
      setVerificationNote("");
      setIdentityVerified(false);
      setBannerSuccess(
        t("admin.inviteForm.successMessage", {
          email: created.email,
          expires: new Date(created.expiresAt).toLocaleString(),
        }),
      );
      await loadAll();
    } catch (err) {
      setBannerError(err instanceof ApiError ? err.message : "Failed to send invite.");
    } finally {
      setInviting(false);
    }
  };

  const handleToggleMembership = async (row: ApiAdminDoctorRow) => {
    setBannerError("");
    setBannerSuccess("");
    setUpdatingMembershipId(row.membershipId);
    try {
      await doctorAdminApi.updateAdminDoctorStatus(row.membershipId, {
        isActive: !row.isActive,
      });
      setBannerSuccess(t("admin.doctorsList.updatedSuccess"));
      await loadAll();
    } catch (err) {
      setBannerError(err instanceof ApiError ? err.message : "Update failed.");
    } finally {
      setUpdatingMembershipId(null);
    }
  };

  const handleResendInvite = async (invitationId: string) => {
    setBannerError("");
    setBannerSuccess("");
    setActingInviteId(invitationId);
    try {
      await doctorAdminApi.resendAdminInvitation(invitationId);
      setBannerSuccess(t("admin.invitationsList.resentSuccess"));
      await loadAll();
    } catch (err) {
      setBannerError(err instanceof ApiError ? err.message : "Resend failed.");
    } finally {
      setActingInviteId(null);
    }
  };

  const handleRevokeInvite = async (invitationId: string) => {
    setBannerError("");
    setBannerSuccess("");
    setActingInviteId(invitationId);
    try {
      await doctorAdminApi.revokeAdminInvitation(invitationId);
      setBannerSuccess(t("admin.invitationsList.revokedSuccess"));
      await loadAll();
    } catch (err) {
      setBannerError(err instanceof ApiError ? err.message : "Revoke failed.");
    } finally {
      setActingInviteId(null);
    }
  };

  const filteredInvitations = useMemo(() => {
    if (inviteFilter === "ALL") return invitations;
    return invitations.filter((inv) => inv.status === inviteFilter);
  }, [inviteFilter, invitations]);

  const inviteCounts = overview?.stats.invitations ?? {
    total: invitations.length,
    pending: invitations.filter((i) => i.status === "PENDING").length,
    accepted: invitations.filter((i) => i.status === "ACCEPTED").length,
    expired: invitations.filter((i) => i.status === "EXPIRED").length,
    revoked: invitations.filter((i) => i.status === "REVOKED").length,
  };

  const clinicName =
    overview?.clinic.name ?? adminProfile?.clinic.name ?? "HerVoice Clinic";
  const clinicCode = overview?.clinic.code ?? adminProfile?.clinic.code ?? "CLN";
  const clinicCity = overview?.clinic.city ?? adminProfile?.clinic.city ?? "";
  const adminName = overview?.admin.fullName ?? adminProfile?.fullName ?? "Clinic Admin";

  const copyActivationLink = async (msg: ApiDevEmailMessage) => {
    try {
      await navigator.clipboard.writeText(msg.activationUrl);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const navButtons: Array<{
    id: AdminTab;
    label: string;
    badge?: number;
    icon: typeof ShieldCheck;
  }> = [
    {
      id: "overview",
      label: t("admin.layout.nav.overview"),
      icon: ShieldCheck,
    },
    {
      id: "doctors",
      label: t("admin.layout.nav.doctors"),
      badge: doctors.length,
      icon: Users,
    },
    {
      id: "invitations",
      label: t("admin.layout.nav.invitations"),
      badge: inviteCounts.pending,
      icon: UserPlus,
    },
    ...(overview?.mail.devMailboxAvailable
      ? [
          {
            id: "devMailbox" as const,
            label: t("admin.layout.nav.devMailbox"),
            badge: devEmails.length,
            icon: Mail,
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-hv-page font-sans text-hv-ink flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-[252px] bg-hv-sidebar text-white flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          mobileNavOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-[24px] pt-[30px] pb-[28px]">
          <button
            type="button"
            onClick={() => {
              setActiveTab("overview");
              setMobileNavOpen(false);
            }}
            className="flex items-center gap-[12px] text-left"
          >
            <img src={leafMarkUrl} alt="" width={25} height={26} />
            <span className="text-[21px] font-bold text-white whitespace-nowrap">
              {t("common.appName")}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            aria-label={t("common.close")}
          >
            <X size={20} />
          </button>
        </div>

        <p className="px-[26px] pb-3 text-[11px] font-bold tracking-[0.08em] text-hv-gold-leaf">
          {t("admin.layout.sidebarCaption")}
        </p>

        <nav className="flex flex-col gap-2 px-[14px]">
          {navButtons.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                  void loadAll();
                }}
                className={`flex items-center gap-3 min-h-[48px] px-3 py-2 rounded-[12px] text-[14px] font-bold text-left transition-colors ${
                  active
                    ? "bg-hv-sidebar-active text-white"
                    : "text-white/90 hover:bg-white/10"
                }`}
              >
                <Icon size={18} className="shrink-0" />
                <span className="flex-1">{item.label}</span>
                {typeof item.badge === "number" && (
                  <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-white/15 text-white text-[11px] flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto p-4 border-t border-white/15 space-y-3">
          <div className="rounded-[12px] bg-white/10 px-3 py-2.5">
            <p className="text-[11px] text-white/75">{t("admin.layout.clinicLabel")}</p>
            <p className="text-[13px] font-bold text-white truncate">{clinicName}</p>
            <p className="text-[11px] text-hv-gold-leaf">{clinicCode}</p>
          </div>
          <Link
            to="/doctor/sign-in"
            className="block w-full rounded-[10px] border border-white/20 px-3 py-2 text-center text-[13px] font-semibold text-white hover:bg-white/10"
          >
            {t("admin.layout.doctorPortalLink")}
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate("/admin/sign-in", { replace: true });
            }}
            className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-white/10 hover:bg-white/20 px-3 py-2 text-[13px] font-bold text-white"
          >
            <LogOut size={15} />
            <span>{t("admin.layout.signOutBtn")}</span>
          </button>
        </div>
      </aside>

      {mobileNavOpen && (
        <button
          type="button"
          className="fixed inset-0 z-20 bg-hv-ink/30 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-label={t("common.close")}
        />
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 lg:ml-[252px] flex flex-col min-h-screen">
        <header className="w-full bg-hv-page border-b border-hv-border">
          <div className="max-w-[1040px] min-h-[76px] px-4 sm:px-8 flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden inline-flex items-center justify-center size-10 rounded-[12px] bg-white border border-hv-border text-hv-ink"
                aria-label={t("admin.layout.mobileMenuAria")}
              >
                <Menu size={20} />
              </button>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-hv-sidebar">
                  {t("admin.layout.adminRoleLabel")}
                </p>
                <p className="text-[17px] font-bold text-hv-ink leading-tight">
                  {adminName} · {clinicName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-1"
                aria-label={t("admin.layout.languageLabel")}
              >
                {(["en", "si", "ta"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => void handleLanguageChange(code)}
                    className={`rounded-full border px-2.5 py-1 text-[12px] font-semibold ${
                      activeLang === code
                        ? "border-hv-sidebar bg-hv-mint-card text-hv-sidebar"
                        : "border-hv-border-soft bg-white text-hv-muted"
                    }`}
                  >
                    {t(`common.languageNativeLabels.${code}`)}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => void loadAll()}
                className="inline-flex items-center justify-center size-9 rounded-[10px] border border-hv-border bg-white text-hv-ink hover:bg-hv-mint-card"
                title="Refresh"
              >
                <RefreshCw size={16} className={loadingData ? "animate-spin" : ""} />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1040px] px-4 sm:px-8 py-7 space-y-6">
          <div>
            <p className="text-[11px] font-bold tracking-wider uppercase text-hv-sidebar">
              {t("admin.overview.eyebrow")}
            </p>
            <h1 className="mt-1 font-serifDisplay text-[28px] sm:text-[34px] leading-tight text-hv-ink">
              {t("admin.overview.title", { clinic: clinicName })}
            </h1>
            <p className="mt-1 text-[14px] text-hv-body">
              {t("admin.overview.subtitle", {
                code: clinicCode,
                city: clinicCity,
              })}
            </p>
          </div>

          {bannerError && (
            <div
              role="alert"
              className="rounded-[14px] border border-hv-alert-border bg-hv-alert-bg px-4 py-3 text-[14px] font-medium text-hv-alert-text"
            >
              {bannerError}
            </div>
          )}

          {bannerSuccess && (
            <div
              role="status"
              className="rounded-[14px] border border-hv-border bg-hv-mint-card px-4 py-3 text-[14px] font-medium text-hv-sidebar"
            >
              {bannerSuccess}
            </div>
          )}

          {activeTab === "overview" && (
            <>
              {/* Security boundary callout */}
              <div className="rounded-[18px] border border-hv-border bg-hv-mint-card p-5 flex items-start gap-3">
                <ShieldCheck className="text-hv-sidebar shrink-0 mt-0.5" size={22} />
                <div>
                  <h2 className="text-[15px] font-bold text-hv-ink">
                    {t("admin.overview.securityBannerTitle")}
                  </h2>
                  <p className="mt-1 text-[13px] leading-relaxed text-hv-body">
                    {t("admin.overview.securityBannerBody")}
                  </p>
                </div>
              </div>

              {/* KPI grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <StatCard
                  label={t("admin.overview.totalDoctorsLabel")}
                  value={overview?.stats.totalDoctors ?? doctors.length}
                />
                <StatCard
                  label={t("admin.overview.activeDoctorsLabel")}
                  value={
                    overview?.stats.activeDoctors ??
                    doctors.filter((d) => d.isActive).length
                  }
                  accent="emerald"
                />
                <StatCard
                  label={t("admin.overview.suspendedDoctorsLabel")}
                  value={
                    overview?.stats.suspendedDoctors ??
                    doctors.filter((d) => !d.isActive).length
                  }
                />
                <StatCard
                  label={t("admin.overview.pendingInvitesLabel")}
                  value={inviteCounts.pending}
                  accent="gold"
                />
                <StatCard
                  label={t("admin.overview.acceptedInvitesLabel")}
                  value={inviteCounts.accepted}
                  accent="emerald"
                />
                <StatCard
                  label={t("admin.overview.expiredOrRevokedLabel")}
                  value={inviteCounts.expired + inviteCounts.revoked}
                />
              </div>

              {/* Invite New Doctor + Audit Log */}
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)] gap-6">
                <section className="rounded-[18px] border border-hv-border bg-white p-5 sm:p-6">
                  <div className="flex items-center gap-2">
                    <UserPlus size={20} className="text-hv-sidebar" />
                    <h2 className="text-[18px] font-bold text-hv-ink">
                      {t("admin.inviteForm.heading")}
                    </h2>
                  </div>
                  <p className="mt-1 text-[13px] text-hv-body">
                    {t("admin.inviteForm.sub")}
                  </p>

                  <form onSubmit={handleInviteSubmit} className="mt-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="invite-fullname"
                          className="block text-[13px] font-bold text-hv-ink mb-1"
                        >
                          {t("admin.inviteForm.fullNameLabel")}
                        </label>
                        <input
                          id="invite-fullname"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder={t("admin.inviteForm.fullNamePlaceholder")}
                          className="w-full h-[44px] px-3.5 rounded-[12px] border border-hv-border-soft bg-white text-[14px] focus:outline-none focus:border-hv-sidebar-active"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="invite-email"
                          className="block text-[13px] font-bold text-hv-ink mb-1"
                        >
                          {t("admin.inviteForm.emailLabel")}
                        </label>
                        <input
                          id="invite-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder={t("admin.inviteForm.emailPlaceholder")}
                          className="w-full h-[44px] px-3.5 rounded-[12px] border border-hv-border-soft bg-white text-[14px] focus:outline-none focus:border-hv-sidebar-active"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="invite-license"
                          className="block text-[13px] font-bold text-hv-ink mb-1"
                        >
                          {t("admin.inviteForm.licenseLabel")}
                        </label>
                        <input
                          id="invite-license"
                          type="text"
                          required
                          value={licenseNumber}
                          onChange={(e) => setLicenseNumber(e.target.value)}
                          placeholder={t("admin.inviteForm.licensePlaceholder")}
                          className="w-full h-[44px] px-3.5 rounded-[12px] border border-hv-border-soft bg-white text-[14px] focus:outline-none focus:border-hv-sidebar-active"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="invite-specialty"
                          className="block text-[13px] font-bold text-hv-ink mb-1"
                        >
                          {t("admin.inviteForm.specialtyLabel")}
                        </label>
                        <input
                          id="invite-specialty"
                          type="text"
                          required
                          value={specialty}
                          onChange={(e) => setSpecialty(e.target.value)}
                          placeholder={t("admin.inviteForm.specialtyPlaceholder")}
                          className="w-full h-[44px] px-3.5 rounded-[12px] border border-hv-border-soft bg-white text-[14px] focus:outline-none focus:border-hv-sidebar-active"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="invite-role"
                          className="block text-[13px] font-bold text-hv-ink mb-1"
                        >
                          {t("admin.inviteForm.roleLabel")}
                        </label>
                        <select
                          id="invite-role"
                          value={roleInClinic}
                          onChange={(e) =>
                            setRoleInClinic(
                              e.target.value as "CLINICIAN" | "LEAD_PHYSICIAN",
                            )
                          }
                          className="w-full h-[44px] px-3.5 rounded-[12px] border border-hv-border-soft bg-white text-[14px] focus:outline-none focus:border-hv-sidebar-active"
                        >
                          <option value="CLINICIAN">
                            {t("admin.inviteForm.roleClinician")}
                          </option>
                          <option value="LEAD_PHYSICIAN">
                            {t("admin.inviteForm.roleLeadPhysician")}
                          </option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="invite-note"
                          className="block text-[13px] font-bold text-hv-ink mb-1"
                        >
                          {t("admin.inviteForm.verificationNoteLabel")}
                        </label>
                        <input
                          id="invite-note"
                          type="text"
                          value={verificationNote}
                          onChange={(e) => setVerificationNote(e.target.value)}
                          placeholder={t("admin.inviteForm.verificationNotePlaceholder")}
                          className="w-full h-[44px] px-3.5 rounded-[12px] border border-hv-border-soft bg-white text-[14px] focus:outline-none focus:border-hv-sidebar-active"
                        />
                      </div>
                    </div>

                    <label className="flex items-start gap-3 rounded-[12px] border border-hv-border bg-hv-page p-3.5 cursor-pointer">
                      <input
                        id="invite-identity-verified"
                        type="checkbox"
                        checked={identityVerified}
                        onChange={(e) => setIdentityVerified(e.target.checked)}
                        className="mt-0.5 size-4 accent-[#084a40]"
                      />
                      <span className="text-[13px] leading-snug text-hv-ink font-medium">
                        {t("admin.inviteForm.identityVerifyCheckbox")}
                      </span>
                    </label>

                    <button
                      type="submit"
                      disabled={inviting}
                      className="w-full min-h-[48px] px-5 py-2.5 rounded-[12px] bg-hv-sidebar hover:bg-[#063b33] disabled:opacity-60 text-white text-[15px] font-bold transition-colors"
                    >
                      {inviting
                        ? t("admin.inviteForm.submittingBtn")
                        : t("admin.inviteForm.submitBtn")}
                    </button>
                  </form>
                </section>

                <section className="rounded-[18px] border border-hv-border bg-white p-5 sm:p-6">
                  <h2 className="text-[17px] font-bold text-hv-ink">
                    {t("admin.overview.auditHeading")}
                  </h2>
                  <p className="mt-1 text-[13px] text-hv-body">
                    {t("admin.overview.auditSub")}
                  </p>
                  <div className="mt-4 space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                    {!overview || overview.recentAudits.length === 0 ? (
                      <p className="text-[13px] text-hv-muted py-4">
                        {t("admin.overview.auditEmpty")}
                      </p>
                    ) : (
                      overview.recentAudits.map((evt) => (
                        <div
                          key={evt.id}
                          className="rounded-[12px] border border-hv-border-soft bg-hv-page px-3.5 py-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-[12px] font-bold text-hv-ink truncate">
                              {evt.action}
                            </p>
                            <p className="text-[11px] text-hv-muted">
                              {evt.resourceType} ·{" "}
                              {new Date(evt.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              evt.outcome === "SUCCESS"
                                ? "bg-hv-status-done-bg text-hv-status-done-text"
                                : "bg-hv-alert-bg text-hv-alert-text"
                            }`}
                          >
                            {evt.outcome}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </>
          )}

          {activeTab === "doctors" && (
            <section className="rounded-[18px] border border-hv-border bg-white p-5 sm:p-6">
              <h2 className="text-[19px] font-bold text-hv-ink">
                {t("admin.doctorsList.heading")}
              </h2>
              <p className="mt-1 text-[13px] text-hv-body">
                {t("admin.doctorsList.sub", { clinic: clinicName })}
              </p>

              <div className="mt-5 space-y-3">
                {doctors.length === 0 ? (
                  <p className="text-[14px] text-hv-muted py-6">
                    {t("admin.doctorsList.empty")}
                  </p>
                ) : (
                  doctors.map((doc) => (
                    <div
                      key={doc.membershipId}
                      className="rounded-[14px] border border-hv-border-soft bg-hv-page-warm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[16px] font-bold text-hv-ink">
                            {doc.fullName}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              doc.isActive
                                ? "bg-hv-status-done-bg text-hv-status-done-text"
                                : "bg-hv-alert-bg text-hv-alert-text"
                            }`}
                          >
                            {doc.isActive
                              ? t("admin.doctorsList.statusActive")
                              : t("admin.doctorsList.statusSuspended")}
                          </span>
                          <span className="rounded-full bg-hv-mint-card border border-hv-border px-2.5 py-0.5 text-[11px] font-semibold text-hv-sidebar">
                            {doc.roleInClinic}
                          </span>
                        </div>
                        <p className="text-[13px] text-hv-body">
                          {doc.email} · {doc.specialty}
                        </p>
                        <p className="text-[12px] text-hv-muted">
                          {t("admin.doctorsList.licensePrefix")}{" "}
                          <span className="font-semibold text-hv-ink">
                            {doc.licenseNumber}
                          </span>{" "}
                          ·{" "}
                          {t("admin.doctorsList.appointmentsCount", {
                            count: doc.appointmentCount,
                          })}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={updatingMembershipId === doc.membershipId}
                        onClick={() => void handleToggleMembership(doc)}
                        className={`shrink-0 min-h-[42px] px-4 py-2 rounded-[12px] text-[13px] font-bold border transition-colors ${
                          doc.isActive
                            ? "border-hv-alert-border bg-white text-hv-alert-text hover:bg-hv-alert-bg"
                            : "border-hv-sidebar bg-hv-sidebar text-white hover:bg-[#063b33]"
                        }`}
                      >
                        {updatingMembershipId === doc.membershipId
                          ? t("admin.doctorsList.updatingBtn")
                          : doc.isActive
                            ? t("admin.doctorsList.suspendBtn")
                            : t("admin.doctorsList.reactivateBtn")}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {activeTab === "invitations" && (
            <section className="rounded-[18px] border border-hv-border bg-white p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-[19px] font-bold text-hv-ink">
                    {t("admin.invitationsList.heading")}
                  </h2>
                  <p className="mt-1 text-[13px] text-hv-body">
                    {t("admin.invitationsList.sub")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("overview")}
                  className="inline-flex items-center gap-1.5 rounded-[12px] bg-hv-sidebar px-3.5 py-2 text-[13px] font-bold text-white"
                >
                  <UserPlus size={15} />
                  <span>{t("admin.inviteForm.submitBtn")}</span>
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {(
                  [
                    { id: "ALL", label: t("admin.invitationsList.filters.all", { count: inviteCounts.total }) },
                    { id: "PENDING", label: t("admin.invitationsList.filters.pending", { count: inviteCounts.pending }) },
                    { id: "ACCEPTED", label: t("admin.invitationsList.filters.accepted", { count: inviteCounts.accepted }) },
                    { id: "EXPIRED", label: t("admin.invitationsList.filters.expired", { count: inviteCounts.expired }) },
                    { id: "REVOKED", label: t("admin.invitationsList.filters.revoked", { count: inviteCounts.revoked }) },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setInviteFilter(pill.id)}
                    className={`rounded-full border px-3 py-1.5 text-[12px] font-bold transition-colors ${
                      inviteFilter === pill.id
                        ? "border-hv-sidebar bg-hv-mint-card text-hv-sidebar"
                        : "border-hv-border-soft bg-white text-hv-muted hover:text-hv-ink"
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              <div className="mt-5 space-y-3">
                {filteredInvitations.length === 0 ? (
                  <p className="text-[14px] text-hv-muted py-6">
                    {t("admin.invitationsList.empty")}
                  </p>
                ) : (
                  filteredInvitations.map((inv) => {
                    const isActing = actingInviteId === inv.id;
                    const badgeClass =
                      inv.status === "ACCEPTED"
                        ? "bg-hv-status-done-bg text-hv-status-done-text"
                        : inv.status === "PENDING"
                          ? "bg-hv-status-checked-bg text-hv-status-checked-text"
                          : "bg-hv-alert-bg text-hv-alert-text";

                    return (
                      <div
                        key={inv.id}
                        className="rounded-[14px] border border-hv-border-soft bg-hv-page-warm p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-[16px] font-bold text-hv-ink">
                              {inv.fullName}
                            </h3>
                            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeClass}`}>
                              {t(`admin.invitationsList.statuses.${inv.status}`)}
                            </span>
                            {inv.resendCount > 0 && (
                              <span className="rounded-full bg-hv-mint-card px-2 py-0.5 text-[11px] font-semibold text-hv-sidebar">
                                {t("admin.invitationsList.sentCountLabel", {
                                  count: inv.resendCount,
                                })}
                              </span>
                            )}
                          </div>
                          <p className="text-[13px] text-hv-body">
                            {inv.email} · {inv.specialty} · {inv.licenseNumber} ({inv.roleInClinic})
                          </p>
                          <p className="text-[12px] text-hv-muted">
                            {t("admin.invitationsList.expiresAtLabel", {
                              date: new Date(inv.expiresAt).toLocaleString(),
                            })}{" "}
                            {inv.invitedByEmail
                              ? `· ${t("admin.invitationsList.invitedByLabel", {
                                  email: inv.invitedByEmail,
                                })}`
                              : ""}
                          </p>
                        </div>

                        {(inv.status === "PENDING" || inv.status === "EXPIRED") && (
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={isActing}
                              onClick={() => void handleResendInvite(inv.id)}
                              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-[10px] border border-hv-sidebar bg-hv-sidebar text-white text-[13px] font-bold hover:bg-[#063b33] disabled:opacity-60"
                            >
                              <UserCheck size={15} />
                              <span>
                                {isActing
                                  ? t("admin.invitationsList.resendingBtn")
                                  : t("admin.invitationsList.resendBtn")}
                              </span>
                            </button>
                            <button
                              type="button"
                              disabled={isActing}
                              onClick={() => void handleRevokeInvite(inv.id)}
                              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-[10px] border border-hv-alert-border bg-white text-hv-alert-text text-[13px] font-bold hover:bg-hv-alert-bg disabled:opacity-60"
                            >
                              <XCircle size={15} />
                              <span>
                                {isActing
                                  ? t("admin.invitationsList.revokingBtn")
                                  : t("admin.invitationsList.revokeBtn")}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          )}

          {activeTab === "devMailbox" && overview?.mail.devMailboxAvailable && (
            <section className="rounded-[18px] border border-hv-border bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <Mail size={20} className="text-hv-sidebar" />
                <h2 className="text-[19px] font-bold text-hv-ink">
                  {t("admin.devMailbox.heading")}
                </h2>
              </div>
              <p className="mt-1 text-[13px] text-hv-body">
                {t("admin.devMailbox.sub")}
              </p>

              <div className="mt-5 space-y-4">
                {devEmails.length === 0 ? (
                  <p className="text-[14px] text-hv-muted py-6">
                    {t("admin.devMailbox.empty")}
                  </p>
                ) : (
                  devEmails.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-[14px] border border-hv-border bg-hv-page p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[14px] font-bold text-hv-ink">
                            {msg.subject}
                          </p>
                          <p className="text-[12px] text-hv-muted">
                            To: {msg.toEmail} · {new Date(msg.sentAt).toLocaleString()}
                          </p>
                        </div>
                        {msg.isResend && (
                          <span className="rounded-full bg-hv-status-checked-bg px-2.5 py-0.5 text-[11px] font-bold text-hv-status-checked-text">
                            {t("admin.devMailbox.resentBadge")}
                          </span>
                        )}
                      </div>

                      <pre className="whitespace-pre-wrap rounded-[10px] border border-hv-border-soft bg-white p-3 text-[12px] text-hv-body font-mono overflow-x-auto">
                        {msg.textBody}
                      </pre>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void copyActivationLink(msg)}
                          className="inline-flex items-center gap-1.5 rounded-[10px] border border-hv-border-btn bg-white px-3 py-2 text-[12px] font-bold text-hv-ink hover:bg-hv-mint-card"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <CheckCircle2 size={14} className="text-hv-sidebar" />
                              <span>{t("admin.devMailbox.copiedLabel")}</span>
                            </>
                          ) : (
                            <>
                              <Copy size={14} />
                              <span>{t("admin.devMailbox.copyLinkBtn")}</span>
                            </>
                          )}
                        </button>
                        <a
                          href={msg.activationUrl}
                          className="inline-flex items-center gap-1.5 rounded-[10px] bg-hv-sidebar px-3.5 py-2 text-[12px] font-bold text-white hover:bg-[#063b33]"
                        >
                          <ExternalLink size={14} />
                          <span>{t("admin.devMailbox.openActivationBtn")}</span>
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: "emerald" | "gold";
}) {
  const accentClass =
    accent === "emerald"
      ? "bg-hv-mint-card border-hv-border"
      : accent === "gold"
        ? "bg-[#fff9ea] border-hv-gold-border"
        : "bg-white border-hv-border";

  return (
    <div className={`rounded-[14px] border px-4 py-3.5 ${accentClass}`}>
      <p className="text-[24px] font-bold text-hv-ink leading-none">{value}</p>
      <p className="mt-1.5 text-[12px] font-medium text-hv-body leading-snug">
        {label}
      </p>
    </div>
  );
}
