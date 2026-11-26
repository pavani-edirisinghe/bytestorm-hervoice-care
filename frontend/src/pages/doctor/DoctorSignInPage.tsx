import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import leafMarkUrl from "../../assets/figma/hervoice-leaf.svg";
import eyeIconUrl from "../../assets/figma/icon-eye.svg";
import { useAuth } from "../../context/AuthContext";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import { uiLangToPatientLang, type UiLanguageCode } from "@hervoice/shared";
import { ApiError } from "../../services/doctorAdminApi";

/**
 * D0 · Doctor Sign In & D0-E · Sign In Error
 * Connected to real NestJS clinic-verified doctor authentication (HttpOnly cookie session).
 */
export function DoctorSignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { t, i18n } = useTranslation();
  const { loginDoctor, sessionExpiredMessage, clearSessionExpiredMessage } =
    useAuth();
  const { setLanguageSetting } = useDoctorWorkflow();

  const [email, setEmail] = useState(
    searchParams.get("email")?.trim() || "doctor@hervoice.lk",
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  const redirectTarget =
    (location.state as { from?: string } | null)?.from || "/doctor";

  const activeLang = (i18n.language as UiLanguageCode) || "en";

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    clearSessionExpiredMessage();
    if (!email.trim() || !password.trim()) {
      setErrorMessage(t("doctor.signIn.missingCredentialsError"));
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    try {
      await loginDoctor(email.trim(), password);
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage(t("doctor.signIn.serverUnreachableError"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-hv-page font-sans flex items-center justify-center p-4">
      <div className="relative w-full max-w-[486px] bg-white border border-hv-border rounded-[24px] px-6 sm:px-[71px] pt-[39px] pb-[42px] overflow-hidden">
        {/* Top warm gold accent bar */}
        <div className="absolute top-0 left-[47px] right-[47px] h-[4px] rounded-b-[2px] bg-hv-gold" />

        {/* Language switcher for clinic staff */}
        <div
          className="mb-4 flex items-center justify-center gap-1.5"
          aria-label={t("doctor.signIn.languageLabel")}
        >
          {(["en", "si", "ta"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLanguageSetting(uiLangToPatientLang(code))}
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

        {/* Brand lockup */}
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

        <div className="mt-[26px] sm:-mx-[24px]">
          <h1 className="text-[25px] font-bold leading-[32px] text-hv-ink">
            {t("doctor.signIn.title")}
          </h1>
          <p className="mt-2 text-[14px] leading-[21px] text-hv-body">
            {t("doctor.signIn.clinicName")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-[28px] space-y-5">
          <div>
            <label
              htmlFor="doctor-email"
              className="block text-[14px] font-bold leading-[20px] text-hv-ink mb-1.5"
            >
              {t("doctor.signIn.emailLabel")}
            </label>
            <input
              id="doctor-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrorMessage("");
              }}
              className="w-full h-[48px] px-[15px] bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-body focus:outline-none focus:border-hv-sidebar-active focus:ring-2 focus:ring-hv-mint-chip"
            />
          </div>

          <div>
            <label
              htmlFor="doctor-password"
              className="block text-[14px] font-bold leading-[20px] text-hv-ink mb-1.5"
            >
              {t("doctor.signIn.passwordLabel")}
            </label>
            <div className="relative">
              <input
                id="doctor-password"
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

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setForgotSent(true)}
              className="text-[14px] leading-[21px] text-hv-sidebar hover:underline"
            >
              {t("doctor.signIn.forgotPasswordBtn")}
            </button>
          </div>

          {forgotSent && (
            <p className="text-[13px] text-hv-sidebar-active bg-hv-mint-card border border-hv-border rounded-[10px] px-3 py-2">
              {t("doctor.signIn.forgotNotice")}
            </p>
          )}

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
              ? t("doctor.signIn.submittingBtn")
              : t("doctor.signIn.signInBtn")}
          </button>

          <p className="text-[12px] text-hv-muted text-center">
            {t("doctor.signIn.seededAccountPrefix")}{" "}
            <span className="font-semibold">doctor@hervoice.lk</span>
          </p>

          <div className="pt-2 border-t border-hv-border-soft flex flex-col gap-2 text-center">
            <Link
              to="/doctor/accept-invite"
              className="text-[13px] font-semibold text-hv-sidebar hover:underline"
            >
              {t("doctor.signIn.activateInviteLink")}
            </Link>
            <Link
              to="/admin/sign-in"
              className="text-[13px] font-semibold text-hv-muted hover:text-hv-sidebar hover:underline"
            >
              {t("doctor.signIn.clinicAdminPortalLink")}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
