import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, ShieldAlert, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import leafMarkUrl from "../../assets/figma/hervoice-leaf.svg";
import eyeIconUrl from "../../assets/figma/icon-eye.svg";
import { changeAppLanguage } from "../../i18n/config";
import { uiLangToApi, type UiLanguageCode } from "@hervoice/shared";
import {
  doctorAdminApi,
  ApiError,
  type ApiAcceptInviteResult,
  type ApiInvitationPreview,
} from "../../services/doctorAdminApi";

export function DoctorAcceptInvitePage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialToken = searchParams.get("token")?.trim() ?? "";
  const [tokenInput, setTokenInput] = useState(initialToken);
  const [activeToken, setActiveToken] = useState(initialToken);

  const [loadingPreview, setLoadingPreview] = useState(Boolean(initialToken));
  const [preview, setPreview] = useState<ApiInvitationPreview | null>(null);

  const [licenseNumber, setLicenseNumber] = useState("");
  const [confirmIdentity, setConfirmIdentity] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [activated, setActivated] = useState<ApiAcceptInviteResult | null>(null);

  const activeLang = (i18n.language as UiLanguageCode) || "en";

  useEffect(() => {
    let mounted = true;
    if (!activeToken) {
      setLoadingPreview(false);
      setPreview(null);
      return;
    }

    setLoadingPreview(true);
    setErrorMessage("");
    doctorAdminApi
      .previewDoctorInvitation(activeToken)
      .then((data) => {
        if (mounted) setPreview(data);
      })
      .catch(() => {
        if (mounted) setPreview({ valid: false, status: "INVALID" });
      })
      .finally(() => {
        if (mounted) setLoadingPreview(false);
      });

    return () => {
      mounted = false;
    };
  }, [activeToken]);

  const handleCheckToken = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = tokenInput.trim();
    if (!cleaned) return;
    setSearchParams({ token: cleaned });
    setActiveToken(cleaned);
  };

  const handleActivate = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage("");

    if (!licenseNumber.trim()) {
      setErrorMessage(t("doctor.acceptInvite.missingLicenseError"));
      return;
    }
    if (!confirmIdentity) {
      setErrorMessage(t("doctor.acceptInvite.confirmRequiredError"));
      return;
    }
    if (
      password.length < 10 ||
      !/\d/.test(password) ||
      !/[A-Za-z]/.test(password)
    ) {
      setErrorMessage(t("doctor.acceptInvite.weakPasswordError"));
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage(t("doctor.acceptInvite.mismatchPasswordError"));
      return;
    }

    setSubmitting(true);
    try {
      const result = await doctorAdminApi.acceptDoctorInvite({
        inviteToken: activeToken,
        licenseNumberConfirmation: licenseNumber.trim(),
        confirmIdentityAndClinic: true,
        password,
        preferredLanguage: uiLangToApi(activeLang),
      });
      setActivated(result);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : t("doctor.signIn.serverUnreachableError"),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-hv-page font-sans flex items-center justify-center p-4">
      <div className="relative w-full max-w-[540px] bg-white border border-hv-border rounded-[24px] px-6 sm:px-[48px] pt-[36px] pb-[38px] overflow-hidden">
        <div className="absolute top-0 left-[44px] right-[44px] h-[4px] rounded-b-[2px] bg-hv-gold" />

        <div
          className="mb-4 flex items-center justify-center gap-1.5"
          aria-label={t("doctor.signIn.languageLabel")}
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
          <img src={leafMarkUrl} alt="" width={25} height={26} />
          <span className="text-[20px] font-bold text-hv-ink">
            {t("common.appName")}
          </span>
        </div>

        {activated ? (
          <div className="mt-7 text-center space-y-4">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-hv-mint-card text-hv-sidebar">
              <CheckCircle2 size={30} />
            </div>
            <h1 className="text-[24px] font-bold text-hv-ink">
              {t("doctor.acceptInvite.activatedHeading")}
            </h1>
            <p className="text-[14px] leading-relaxed text-hv-body">
              {t("doctor.acceptInvite.activatedBody", {
                clinic: `${activated.clinicName} (${activated.clinicCode})`,
              })}
            </p>
            <div className="rounded-[14px] border border-hv-border bg-hv-page p-4 text-left text-[13px] space-y-1">
              <p>
                <span className="font-bold text-hv-ink">
                  {t("doctor.acceptInvite.doctorNameLabel")}:
                </span>{" "}
                {activated.fullName}
              </p>
              <p>
                <span className="font-bold text-hv-ink">
                  {t("doctor.acceptInvite.emailLabel")}:
                </span>{" "}
                {activated.email}
              </p>
              <p>
                <span className="font-bold text-hv-ink">
                  {t("doctor.acceptInvite.clinicLabel")}:
                </span>{" "}
                {activated.clinicName}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                navigate(`/doctor/sign-in?email=${encodeURIComponent(activated.email)}`)
              }
              className="w-full min-h-[50px] px-4 py-2.5 rounded-[14px] bg-hv-sidebar hover:bg-[#063b33] text-white text-[15px] font-bold"
            >
              {t("doctor.acceptInvite.goToSignInBtn")}
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6">
              <h1 className="text-[24px] font-bold leading-tight text-hv-ink">
                {t("doctor.acceptInvite.title")}
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-hv-body">
                {t("doctor.acceptInvite.subtitle")}
              </p>
            </div>

            {!activeToken && (
              <form onSubmit={handleCheckToken} className="mt-6 space-y-3">
                <label
                  htmlFor="invite-token-input"
                  className="block text-[13px] font-bold text-hv-ink"
                >
                  {t("doctor.acceptInvite.tokenInputLabel")}
                </label>
                <input
                  id="invite-token-input"
                  type="text"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder={t("doctor.acceptInvite.tokenInputPlaceholder")}
                  className="w-full h-[46px] px-3.5 rounded-[12px] border border-hv-border-soft bg-white text-[14px]"
                />
                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-[12px] bg-hv-sidebar text-white text-[14px] font-bold"
                >
                  {t("doctor.acceptInvite.checkTokenBtn")}
                </button>
              </form>
            )}

            {loadingPreview && (
              <div className="mt-6 flex items-center gap-3 rounded-[14px] border border-hv-border bg-hv-page p-4">
                <div className="size-5 animate-spin rounded-full border-2 border-hv-sidebar border-t-transparent" />
                <p className="text-[14px] text-hv-body">
                  {t("doctor.acceptInvite.loadingPreview")}
                </p>
              </div>
            )}

            {!loadingPreview && preview && !preview.valid && (
              <div className="mt-6 rounded-[16px] border border-hv-alert-border bg-hv-alert-bg p-5 space-y-2">
                <div className="flex items-center gap-2 text-hv-alert-text">
                  <ShieldAlert size={20} />
                  <h2 className="text-[16px] font-bold">
                    {preview.status === "REVOKED"
                      ? t("doctor.acceptInvite.revokedTitle")
                      : preview.status === "EXPIRED"
                        ? t("doctor.acceptInvite.expiredTitle")
                        : preview.status === "ACCEPTED"
                          ? t("doctor.acceptInvite.acceptedTitle")
                          : t("doctor.acceptInvite.invalidTitle")}
                  </h2>
                </div>
                <p className="text-[13px] text-hv-ink">
                  {preview.status === "REVOKED"
                    ? t("doctor.acceptInvite.revokedBody")
                    : preview.status === "EXPIRED"
                      ? t("doctor.acceptInvite.expiredBody")
                      : preview.status === "ACCEPTED"
                        ? t("doctor.acceptInvite.acceptedBody")
                        : t("doctor.acceptInvite.invalidBody")}
                </p>
              </div>
            )}

            {!loadingPreview && preview && preview.valid && (
              <form onSubmit={handleActivate} className="mt-6 space-y-4">
                <div className="rounded-[16px] border border-hv-border bg-hv-mint-card p-4 space-y-1.5 text-[13px]">
                  <div className="flex items-center gap-2 text-hv-sidebar font-bold mb-1">
                    <ShieldCheck size={16} />
                    <span>{t("doctor.acceptInvite.verifiedClinicHeading")}</span>
                  </div>
                  <p>
                    <span className="font-bold text-hv-ink">
                      {t("doctor.acceptInvite.clinicLabel")}:
                    </span>{" "}
                    {preview.clinicName} ({preview.clinicCode})
                  </p>
                  {preview.clinicCity && (
                    <p>
                      <span className="font-bold text-hv-ink">
                        {t("doctor.acceptInvite.cityLabel")}:
                      </span>{" "}
                      {preview.clinicCity}
                    </p>
                  )}
                  <p>
                    <span className="font-bold text-hv-ink">
                      {t("doctor.acceptInvite.doctorNameLabel")}:
                    </span>{" "}
                    {preview.fullName}
                  </p>
                  <p>
                    <span className="font-bold text-hv-ink">
                      {t("doctor.acceptInvite.specialtyLabel")}:
                    </span>{" "}
                    {preview.specialty} ({preview.roleInClinic})
                  </p>
                  <p>
                    <span className="font-bold text-hv-ink">
                      {t("doctor.acceptInvite.emailLabel")}:
                    </span>{" "}
                    {preview.emailMasked}
                  </p>
                  {preview.expiresAt && (
                    <p className="text-[12px] text-hv-muted">
                      {t("doctor.acceptInvite.expiresLabel")}:{" "}
                      {new Date(preview.expiresAt).toLocaleString()}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="accept-license"
                    className="block text-[13px] font-bold text-hv-ink mb-1"
                  >
                    {t("doctor.acceptInvite.licenseLabel")}
                  </label>
                  <p className="text-[12px] text-hv-muted mb-1.5">
                    {t("doctor.acceptInvite.licenseHint")}
                  </p>
                  <input
                    id="accept-license"
                    type="text"
                    required
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder={t("doctor.acceptInvite.licensePlaceholder")}
                    className="w-full h-[46px] px-3.5 rounded-[12px] border border-hv-border-soft bg-white text-[14px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="accept-password"
                    className="block text-[13px] font-bold text-hv-ink mb-1"
                  >
                    {t("doctor.acceptInvite.passwordLabel")}
                  </label>
                  <p className="text-[12px] text-hv-muted mb-1.5">
                    {t("doctor.acceptInvite.passwordHint")}
                  </p>
                  <div className="relative">
                    <input
                      id="accept-password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-[46px] pl-3.5 pr-[52px] rounded-[12px] border border-hv-border-soft bg-white text-[14px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword
                          ? t("doctor.signIn.hidePassAria")
                          : t("doctor.signIn.showPassAria")
                      }
                      className="absolute right-0 top-0 size-[46px] flex items-center justify-center rounded-r-[12px] hover:bg-hv-page"
                    >
                      <img src={eyeIconUrl} alt="" width={22} height={22} />
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="accept-password-confirm"
                    className="block text-[13px] font-bold text-hv-ink mb-1"
                  >
                    {t("doctor.acceptInvite.confirmPasswordLabel")}
                  </label>
                  <input
                    id="accept-password-confirm"
                    type={showPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full h-[46px] px-3.5 rounded-[12px] border border-hv-border-soft bg-white text-[14px]"
                  />
                </div>

                <label className="flex items-start gap-3 rounded-[12px] border border-hv-border bg-hv-page p-3.5 cursor-pointer">
                  <input
                    id="accept-confirm-identity"
                    type="checkbox"
                    checked={confirmIdentity}
                    onChange={(e) => setConfirmIdentity(e.target.checked)}
                    className="mt-0.5 size-4 accent-[#084a40]"
                  />
                  <span className="text-[13px] leading-snug text-hv-ink font-medium">
                    {t("doctor.acceptInvite.confirmCheckLabel")}
                  </span>
                </label>

                {errorMessage && (
                  <p className="text-[13px] text-hv-error-text" role="alert">
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[50px] px-4 py-2.5 rounded-[14px] bg-hv-sidebar hover:bg-[#063b33] disabled:opacity-60 text-white text-[15px] font-bold transition-colors"
                >
                  {submitting
                    ? t("doctor.acceptInvite.submittingBtn")
                    : t("doctor.acceptInvite.submitBtn")}
                </button>
              </form>
            )}

            <div className="mt-6 pt-4 border-t border-hv-border-soft text-center">
              <Link
                to="/doctor/sign-in"
                className="text-[13px] font-semibold text-hv-sidebar hover:underline"
              >
                {t("doctor.acceptInvite.backToSignInLink")}
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
