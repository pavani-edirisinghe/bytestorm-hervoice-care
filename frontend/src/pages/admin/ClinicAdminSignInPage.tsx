import { useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import leafMarkUrl from "../../assets/figma/hervoice-leaf.svg";
import eyeIconUrl from "../../assets/figma/icon-eye.svg";
import { useAuth } from "../../context/AuthContext";
import { changeAppLanguage } from "../../i18n/config";
import type { UiLanguageCode } from "@hervoice/shared";
import { ApiError } from "../../services/doctorAdminApi";

export function ClinicAdminSignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const { loginClinicAdmin, sessionExpiredMessage, clearSessionExpiredMessage } =
    useAuth();

  const [email, setEmail] = useState("admin@kandy-clinic.lk");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const redirectTarget =
    (location.state as { from?: string } | null)?.from || "/admin";
  const activeLang = (i18n.language as UiLanguageCode) || "en";

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    clearSessionExpiredMessage();
    if (!email.trim() || !password.trim()) {
      setErrorMessage(t("admin.signIn.missingCredentialsError"));
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    try {
      await loginClinicAdmin(email.trim(), password);
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage(t("admin.signIn.serverUnreachableError"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-hv-page font-sans flex items-center justify-center p-4">
      <div className="relative w-full max-w-[496px] bg-white border border-hv-border rounded-[24px] px-6 sm:px-[56px] pt-[38px] pb-[40px] overflow-hidden">
        <div className="absolute top-0 left-[44px] right-[44px] h-[4px] rounded-b-[2px] bg-hv-gold" />

        <div
          className="mb-4 flex items-center justify-center gap-1.5"
          aria-label={t("admin.signIn.languageLabel")}
        >
          {(["en", "si", "ta"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => changeAppLanguage(code)}
              className={`rounded-full border px-3 py-1 text-[12px] font-semibold transition-colors ${
                activeLang === code
                  ? "border-hv-sidebar bg-hv-mint-card text-hv-sidebar"
                  : "border-hv-border-soft bg-white text-hv-muted hover:text-hv-ink"
              }`}
            >
              {t(`common.languageNativeLabels.${code}`)}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-[10px]">
          <img
            src={leafMarkUrl}
            alt=""
            width={25}
            height={26}
            className="block shrink-0"
          />
          <span className="text-[20px] font-bold leading-[28px] text-hv-ink">
            {t("common.appName")}
          </span>
        </div>

        <div className="mt-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-hv-mint-card border border-hv-border px-3 py-1 text-[11px] font-bold tracking-wide text-hv-sidebar">
            <ShieldCheck size={14} />
            <span>{t("admin.signIn.eyebrow")}</span>
          </div>
          <h1 className="mt-3 text-[25px] font-bold leading-[32px] text-hv-ink">
            {t("admin.signIn.title")}
          </h1>
          <p className="mt-2 text-[14px] leading-[21px] text-hv-body">
            {t("admin.signIn.subtitle")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-[14px] font-bold leading-[20px] text-hv-ink mb-1.5"
            >
              {t("admin.signIn.emailLabel")}
            </label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrorMessage("");
              }}
              className="w-full h-[48px] px-[15px] bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink focus:outline-none focus:border-hv-sidebar-active focus:ring-2 focus:ring-hv-mint-chip"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-[14px] font-bold leading-[20px] text-hv-ink mb-1.5"
            >
              {t("admin.signIn.passwordLabel")}
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorMessage("");
                }}
                className="w-full h-[48px] pl-[15px] pr-[52px] bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink focus:outline-none focus:border-hv-sidebar-active focus:ring-2 focus:ring-hv-mint-chip"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? t("doctor.signIn.hidePassAria")
                    : t("doctor.signIn.showPassAria")
                }
                className="absolute right-0 top-0 size-[48px] flex items-center justify-center rounded-r-[12px] hover:bg-hv-page"
              >
                <img src={eyeIconUrl} alt="" width={24} height={24} />
              </button>
            </div>
          </div>

          {(sessionExpiredMessage || errorMessage) && (
            <p className="text-[14px] leading-[21px] text-hv-error-text" role="alert">
              {errorMessage || t("common.sessionExpired")}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[52px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] disabled:opacity-60 text-white rounded-[14px] text-[16px] font-bold transition-colors"
          >
            {submitting
              ? t("admin.signIn.submittingBtn")
              : t("admin.signIn.signInBtn")}
          </button>

          <p className="text-[12px] text-hv-muted text-center">
            {t("admin.signIn.seededAccountsNotice")}
          </p>

          <div className="pt-2 border-t border-hv-border-soft text-center">
            <Link
              to="/doctor/sign-in"
              className="text-[13px] font-semibold text-hv-sidebar hover:underline"
            >
              {t("admin.signIn.doctorSignInLink")}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
