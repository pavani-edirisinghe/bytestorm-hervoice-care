import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import {
  patientLangToUi,
  uiLangToApi,
  uiLangToPatientLang,
  type UiLanguageCode,
} from "@hervoice/shared";
import { doctorAdminApi } from "../../services/doctorAdminApi";

export function DoctorSettingsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { doctorProfile, logout, setDoctorProfileLocal } = useAuth();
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
  const [langSavedNotice, setLangSavedNotice] = useState(false);

  const doctorName = doctorProfile?.fullName ?? "Dr. Maya Silva";
  const clinicName =
    doctorProfile?.clinics?.[0]?.name ?? t("doctor.signIn.clinicName");
  const initials =
    doctorName
      .replace(/^Dr\.?\s+/i, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "MS";

  const activeUiCode = patientLangToUi(languageSetting);

  const selectLanguage = async (code: UiLanguageCode) => {
    const nextLang = uiLangToPatientLang(code);
    setLanguageSetting(nextLang);
    setLangSavedNotice(true);
    setTimeout(() => setLangSavedNotice(false), 2500);
    try {
      const updated = await doctorAdminApi.updateDoctorPreferences({
        preferredLanguage: uiLangToApi(code),
      });
      setDoctorProfileLocal(updated);
    } catch {
      // Local language preference already applied if offline
    }
  };

  const toggleNotifications = async () => {
    const nextVal = !notificationsEnabled;
    setNotificationsEnabled(nextVal);
    try {
      const updated = await doctorAdminApi.updateDoctorPreferences({
        notificationsEnabled: nextVal,
      });
      setDoctorProfileLocal(updated);
    } catch {
      // Keep local preference if offline
    }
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
          {t("doctor.settings.title")}
        </h1>
        <p className="mt-1 text-[15px] text-[#49645b]">
          {t("doctor.settings.subtitle")}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,544px)_minmax(0,392px)]">
        {/* Left Profile & Settings card */}
        <section className="rounded-[18px] border border-[#d5e5dc] bg-white p-6">
          <div className="mb-5 flex items-center gap-4 border-b border-[#e7f0eb] pb-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#084a40] text-[18px] font-bold text-[#f4d998]">
              {initials}
            </div>
            <div>
              <h2 className="text-[20px] font-bold text-[#103b34]">{doctorName}</h2>
              <p className="text-[14px] text-[#49645b]">
                {clinicName}
                {doctorProfile?.licenseNumber
                  ? ` · ${doctorProfile.licenseNumber}`
                  : ""}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {/* Explicit 3-language selector */}
            <div className="rounded-[18px] border border-[#d5e5dc] px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[16px] font-semibold text-[#103b34]">
                  {t("doctor.settings.languageLabel")}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(["en", "si", "ta"] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => void selectLanguage(code)}
                      className={`rounded-full border px-3 py-1 text-[13px] font-semibold transition-colors ${
                        activeUiCode === code
                          ? "border-[#084a40] bg-[#e3f3e9] text-[#084a40]"
                          : "border-[#d5e5dc] bg-white text-[#49645b] hover:bg-[#f6f9f4]"
                      }`}
                    >
                      {t(`common.languageNativeLabels.${code}`)}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-2 text-[12px] text-[#49645b]">
                {t("doctor.settings.languageHelper")}
              </p>
              {langSavedNotice && (
                <p className="mt-1.5 text-[12px] font-semibold text-[#136957]">
                  {t("doctor.settings.languageSavedNotice")}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={toggleNotifications}
              className="flex min-h-[72px] w-full items-center justify-between gap-3 rounded-[18px] border border-[#d5e5dc] px-5 py-3 text-left transition-colors hover:bg-[#f6f9f4]"
            >
              <div>
                <p className="text-[16px] font-semibold text-[#103b34]">
                  {t("doctor.settings.notificationsLabel")}
                </p>
                <p className="text-[12px] text-[#49645b]">
                  {t("doctor.settings.notificationsSub")}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-[14px] font-semibold ${
                  notificationsEnabled
                    ? "bg-[#e3f3e9] text-[#136957]"
                    : "bg-[#f6f9f4] text-[#49645b]"
                }`}
              >
                {notificationsEnabled
                  ? t("doctor.settings.onLabel")
                  : t("doctor.settings.offLabel")}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsLocked(true)}
              className="flex min-h-[72px] w-full items-center justify-between gap-3 rounded-[18px] border border-[#d5e5dc] px-5 py-3 text-left transition-colors hover:bg-[#f6f9f4]"
            >
              <div>
                <p className="text-[16px] font-semibold text-[#103b34]">
                  {t("doctor.settings.lockScreenTitle")}
                </p>
                <p className="text-[12px] text-[#49645b]">
                  {t("doctor.settings.lockScreenSub")}
                </p>
              </div>
              <ChevronRight size={20} className="text-[#49645b] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => navigate("/doctor/help")}
              className="flex min-h-[72px] w-full items-center justify-between gap-3 rounded-[18px] border border-[#d5e5dc] px-5 py-3 text-left transition-colors hover:bg-[#f6f9f4]"
            >
              <div>
                <p className="text-[16px] font-semibold text-[#103b34]">
                  {t("doctor.settings.helpTitle")}
                </p>
                <p className="text-[12px] text-[#49645b]">
                  {t("doctor.settings.helpSub")}
                </p>
              </div>
              <ChevronRight size={20} className="text-[#49645b] shrink-0" />
            </button>

            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate("/doctor/sign-in", { replace: true });
              }}
              className="flex min-h-[72px] w-full items-center justify-between gap-3 rounded-[18px] border border-[#d5e5dc] px-5 py-3 text-left transition-colors hover:bg-[#fdf2f2]"
            >
              <div>
                <p className="text-[16px] font-semibold text-[#b93d3e]">
                  {t("doctor.settings.signOutTitle")}
                </p>
                <p className="text-[12px] text-[#49645b]">
                  {t("doctor.settings.signOutSub")}
                </p>
              </div>
              <ChevronRight size={20} className="text-[#b93d3e] shrink-0" />
            </button>

            <div className="rounded-[14px] border border-[#d8b86f] bg-[#fff5db] p-3.5 text-[12px] leading-snug text-[#49645b]">
              <p className="font-semibold text-[#103b34]">
                {t("clinicalReviewGlossary.localizationSafetyNotice")}
              </p>
              <p className="mt-1">
                {t("clinicalReviewGlossary.reviewNoticeBanner")}
              </p>
            </div>
          </div>
        </section>

        {/* Right Presenter Controls card */}
        <aside className="h-fit rounded-[18px] border border-[#d5e5dc] bg-white p-6">
          <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
            {t("doctor.settings.presenterLabel")}
          </p>
          <h2 className="mt-1 text-[20px] font-bold text-[#103b34]">
            {t("doctor.settings.presenterLabel")}
          </h2>

          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={() => setIsLocked(true)}
              className="min-h-[52px] w-full rounded-[14px] border border-[#d5e5dc] bg-[#f6f9f4] px-4 py-2 text-left text-[15px] font-semibold text-[#103b34] transition-colors hover:bg-[#eaf7f1]"
            >
              {t("doctor.settings.lockScreenDemoBtn")}
            </button>

            <button
              type="button"
              onClick={() => setNetworkError(true)}
              className="min-h-[52px] w-full rounded-[14px] border border-[#d5e5dc] bg-[#f6f9f4] px-4 py-2 text-left text-[15px] font-semibold text-[#103b34] transition-colors hover:bg-[#eaf7f1]"
            >
              {t("doctor.settings.networkErrorDemoBtn")}
            </button>

            <button
              type="button"
              onClick={() => {
                setSimulateNoAppointments(!simulateNoAppointments);
                navigate("/doctor");
              }}
              className="flex min-h-[52px] w-full items-center justify-between gap-2 rounded-[14px] border border-[#d5e5dc] bg-[#f6f9f4] px-4 py-2 text-left text-[15px] font-semibold text-[#103b34] transition-colors hover:bg-[#eaf7f1]"
            >
              <span>{t("doctor.settings.noAppointmentsDemoBtn")}</span>
              <span className="text-[13px] text-[#136957] shrink-0">
                {simulateNoAppointments
                  ? t("doctor.settings.onLabel")
                  : t("doctor.settings.offLabel")}
              </span>
            </button>

            <button
              type="button"
              onClick={handleResetDemo}
              className="min-h-[52px] w-full rounded-[14px] bg-[#084a40] px-4 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-[#136957]"
            >
              {resetNotice
                ? t("doctor.settings.clearDemoBtn")
                : t("doctor.sessionCompleted.resetDemoBtn")}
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
          {t("doctor.help.backDashboardBtn")}
        </button>
      </div>
    </div>
  );
}

export function DoctorHelpPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-[760px] pb-10">
      <div className="mb-7">
        <h1 className="font-serifDisplay text-[36px] leading-[1.15] text-[#103b34]">
          {t("doctor.help.title")}
        </h1>
        <p className="mt-1 text-[15px] text-[#49645b]">
          {t("doctor.help.subtitle")}
        </p>
      </div>

      <div className="space-y-4">
        <section className="rounded-[18px] border border-[#cedfd7] bg-white p-[23px]">
          <h2 className="text-[20px] font-bold text-[#103b34]">
            {t("doctor.help.card1Title")}
          </h2>
          <p className="mt-2 text-[16px] leading-relaxed text-[#49645b]">
            {t("doctor.help.card1Body")}
          </p>
        </section>

        <section className="rounded-[18px] border border-[#cedfd7] bg-white p-[23px]">
          <h2 className="text-[20px] font-bold text-[#103b34]">
            {t("doctor.help.card2Title")}
          </h2>
          <p className="mt-2 text-[16px] leading-relaxed text-[#49645b]">
            {t("doctor.help.card2Body")}
          </p>
        </section>

        <section className="rounded-[18px] border border-[#cedfd7] bg-white p-[23px]">
          <h2 className="text-[20px] font-bold text-[#103b34]">
            {t("doctor.help.card3Title")}
          </h2>
          <p className="mt-2 text-[16px] leading-relaxed text-[#49645b]">
            {t("doctor.help.card3Body")}
          </p>
        </section>
      </div>

      <div className="mt-7">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="min-h-[48px] rounded-[14px] border border-[#c6d9ce] bg-white px-6 py-2 text-[15px] font-semibold text-[#136957] transition-colors hover:bg-[#f6f9f4]"
        >
          {t("common.back")}
        </button>
      </div>
    </div>
  );
}
