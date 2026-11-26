import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import welcomeBubble from "../../assets/figma/patient/welcome-communication-bubble.svg";
import welcomeDoctor from "../../assets/figma/patient/welcome-healthcare-professional.svg";
import welcomeBackdrop from "../../assets/figma/patient/welcome-organic-backdrop.svg";
import welcomePatient from "../../assets/figma/patient/welcome-patient.svg";
import {
  PatientPhoneShell,
  PatientSwitch,
} from "../../components/patient/PatientChrome";
import { useAuth } from "../../context/AuthContext";
import {
  usePatientWorkflow,
  type PatientLanguage,
} from "../../context/PatientWorkflowContext";
import { uiLangToApi, patientLangToUi } from "@hervoice/shared";
import { ApiError, DOCTOR_WEB_URL } from "../../services/patientApi";
import { isNativeMobileApp } from "../../utils/platform";

/* 1. Welcome Screen (01 · Welcome Screen, 1:264) */
export function WelcomePage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <PatientPhoneShell hideBackHome>
      <div className="flex min-h-[calc(100vh-140px)] sm:min-h-[700px] flex-col justify-between pt-2">
        <div>
          {/* Two-voices Figma illustration */}
          <div className="relative mx-auto h-[268px] w-full overflow-hidden rounded-[28px] bg-[#edf8f2]">
            <img
              src={welcomeBackdrop}
              alt=""
              className="absolute inset-[15.6%_8%_8.9%_8%] h-[75%] w-[84%] object-contain"
            />
            <img
              src={welcomeBubble}
              alt=""
              className="absolute left-[40%] top-[10.8%] h-[18%] w-[19%] object-contain"
            />
            <img
              src={welcomePatient}
              alt={t("patient.welcome.patientImgAlt")}
              className="absolute bottom-[8.9%] left-[13%] h-[69%] w-[36.7%] object-contain"
            />
            <img
              src={welcomeDoctor}
              alt={t("patient.welcome.doctorImgAlt")}
              className="absolute bottom-[8.9%] right-[13.3%] h-[72%] w-[35%] object-contain"
            />
          </div>

          {/* Warm gold accent + eyebrow */}
          <div className="mt-[20px] h-[3px] w-[28px] rounded-[1.5px] bg-[#d8b86f]" />
          <p className="mt-[12px] text-[12px] font-bold uppercase tracking-[1.1px] text-[#17664f]">
            {t("patient.welcome.eyebrow")}
          </p>

          <h1 className="mt-[8px] text-[36px] sm:text-[40px] font-bold leading-[1.15] tracking-[-1px] text-[#103d34]">
            {t("patient.welcome.headlineLine1")}
            <br />
            {t("patient.welcome.headlineLine2")}
          </h1>

          <p className="mt-[12px] text-[16px] leading-[24px] text-[#49645b]">
            {t("patient.welcome.subtitle")}
          </p>
        </div>

        <div className="mt-6">
          <p className="text-[14px] leading-[21px] text-[#49645b]">
            {t("patient.welcome.paceNote")}
          </p>
          <div className="mt-[10px] mb-[12px] h-px w-full bg-[#ddece5]" />

          <button
            type="button"
            onClick={() => navigate("/patient/language")}
            className="min-h-[52px] w-full rounded-[16px] bg-[#065f46] px-4 py-2 font-bold text-[16px] text-white transition-colors hover:bg-[#084a40]"
          >
            {t("patient.welcome.getStarted")} &nbsp; →
          </button>

          <button
            type="button"
            onClick={() => navigate("/patient/auth?tab=signin")}
            className="mt-[10px] min-h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white px-4 py-2 font-bold text-[16px] text-[#136957] transition-colors hover:bg-[#f6f9f4]"
          >
            {t("patient.welcome.haveAccount")}
          </button>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#49645b]">
            <span>{t("common.simulatedPrototypeLocal")}</span>
            {!isNativeMobileApp() && (
              <a
                href={DOCTOR_WEB_URL}
                className="font-bold text-[#136957] hover:underline"
              >
                {t("common.doctorWebView")} →
              </a>
            )}
          </div>
        </div>
      </div>
    </PatientPhoneShell>
  );
}

/* 2. Language Selection (02 · Language Selection, 1:338) */
const LANGUAGE_CARDS: {
  value: PatientLanguage;
  code: "en" | "si" | "ta";
  nativeLabel: string;
  fontClass: string;
}[] = [
  {
    value: "English",
    code: "en",
    nativeLabel: "English",
    fontClass: "font-bold",
  },
  {
    value: "Sinhala",
    code: "si",
    nativeLabel: "සිංහල",
    fontClass: "font-['Abhaya_Libre',serif] font-bold",
  },
  {
    value: "Tamil",
    code: "ta",
    nativeLabel: "தமிழ்",
    fontClass: "font-['Noto_Sans_Tamil',sans-serif] font-normal",
  },
];

export function LanguageSelectionPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { language, setLanguage, largeText } = usePatientWorkflow();

  return (
    <PatientPhoneShell onBack={() => navigate("/patient")}>
      <div className="flex min-h-[calc(100vh-140px)] sm:min-h-[700px] flex-col justify-between pt-3">
        <div>
          {/* 3-segment setup progress bar */}
          <div className="grid grid-cols-3 gap-[10px]">
            <div className="h-[3px] rounded-[1.5px] bg-[#065f46]" />
            <div className="h-[3px] rounded-[1.5px] bg-[#ddece5]" />
            <div className="h-[3px] rounded-[1.5px] bg-[#ddece5]" />
          </div>

          <p className="mt-[16px] text-[11px] font-bold uppercase tracking-[1px] text-[#136957]">
            {t("patient.languageStep.stepLabel")}
          </p>

          <h1 className="mt-[10px] text-[32px] font-bold leading-[1.2] tracking-[-0.6px] text-[#103b34]">
            {t("patient.languageStep.titleLine1")}
            <br />
            {t("patient.languageStep.titleLine2")}
          </h1>

          <p className="mt-[14px] text-[16px] leading-[24px] text-[#48655d]">
            {t("patient.languageStep.subtitle")}
          </p>

          <div className="mt-[24px] space-y-[14px]">
            {LANGUAGE_CARDS.map((card) => {
              const selected = language === card.value;
              return (
                <button
                  key={card.value}
                  type="button"
                  onClick={() => setLanguage(card.value)}
                  className={`flex min-h-[78px] w-full items-center justify-between rounded-[16px] border px-[18px] py-2.5 text-left transition-colors ${
                    selected
                      ? "border-[#136957] bg-[#e3f3e9]/45"
                      : "border-[#c6d9ce] bg-white hover:bg-[#f6f9f4]"
                  }`}
                >
                  <div>
                    <p
                      className={`${card.fontClass} ${
                        largeText ? "text-[22px]" : "text-[20px]"
                      } leading-[26px] text-[#103b34]`}
                    >
                      {card.nativeLabel}
                    </p>
                    <p className="text-[14px] text-[#48655d]">
                      {t(`common.languageNames.${card.code}`)}
                    </p>
                  </div>

                  <span className="flex h-[25px] w-[25px] shrink-0 items-center justify-center rounded-full border border-[#136957] bg-white">
                    {selected && (
                      <span className="h-[15px] w-[15px] rounded-full bg-[#136957]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-[18px] text-[14px] text-[#49645b]">
            {t("patient.languageStep.changeLaterNote")}
          </p>
          <p className="mt-2 rounded-[12px] bg-[#eaf7f1] border border-[#d5e5dc] px-3 py-2 text-[12px] leading-snug text-[#49645b]">
            {t("clinicalReviewGlossary.localizationSafetyNotice")}
          </p>
        </div>

        <div className="pt-6">
          <button
            type="button"
            onClick={() => navigate("/patient/accessibility")}
            className="min-h-[58px] w-full rounded-[16px] bg-[#065f46] px-4 py-2 font-bold text-[16px] text-white transition-colors hover:bg-[#084a40]"
          >
            {t("patient.languageStep.continueBtn")} &nbsp; →
          </button>
        </div>
      </div>
    </PatientPhoneShell>
  );
}

/* 3. Accessibility Preferences (03 · Accessibility Preferences, 1:350) */
export function AccessibilityPreferencesPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
    communicationSupports,
    toggleCommunicationSupport,
    largeText,
    setLargeText,
    highContrast,
    setHighContrast,
    reduceMotion,
    setReduceMotion,
    vibrateAlerts,
    setVibrateAlerts,
  } = usePatientWorkflow();

  const communicationChoices = [
    {
      key: "Written messages",
      title: t("common.communicationSupports.written.title"),
      caption: t("common.communicationSupports.written.caption"),
    },
    {
      key: "Visual prompts",
      title: t("common.communicationSupports.visual.title"),
      caption: t("common.communicationSupports.visual.caption"),
    },
    {
      key: "Sign interpreter",
      title: t("common.communicationSupports.interpreter.title"),
      caption: t("common.communicationSupports.interpreter.caption"),
    },
  ];

  return (
    <PatientPhoneShell onBack={() => navigate("/patient/language")}>
      <div className="flex min-h-[calc(100vh-140px)] sm:min-h-[700px] flex-col justify-between pt-2">
        <div className="space-y-[16px] pb-6">
          {/* 3-segment setup progress bar */}
          <div className="grid grid-cols-3 gap-[10px]">
            <div className="h-[3px] rounded-[1.5px] bg-[#065f46]" />
            <div className="h-[3px] rounded-[1.5px] bg-[#065f46]" />
            <div className="h-[3px] rounded-[1.5px] bg-[#ddece5]" />
          </div>

          <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
            {t("patient.accessibilityStep.stepLabel")}
          </p>

          <h1 className="text-[28px] font-bold leading-[1.25] text-[#103b34]">
            {t("patient.accessibilityStep.title")}
          </h1>

          <p className="text-[14px] leading-[21px] text-[#49645b]">
            {t("patient.accessibilityStep.subtitle")}
          </p>

          <div className="space-y-[12px]">
            {communicationChoices.map((item) => {
              const selected = communicationSupports.includes(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleCommunicationSupport(item.key)}
                  className={`flex min-h-[78px] w-full items-center justify-between rounded-[16px] border px-[17px] py-3 text-left transition-colors ${
                    selected
                      ? "border-[#136957] bg-[#e3f3e9]/45"
                      : "border-[#c6d9ce] bg-white hover:bg-[#f6f9f4]"
                  }`}
                >
                  <div className="pr-3">
                    <p className="text-[18px] font-bold leading-snug text-[#103b34]">
                      {item.title}
                    </p>
                    <p className="text-[13px] leading-snug text-[#48655d] mt-0.5">
                      {item.caption}
                    </p>
                  </div>
                  <span className="flex h-[25px] w-[25px] shrink-0 items-center justify-center rounded-full border border-[#136957] bg-white">
                    {selected && (
                      <span className="h-[15px] w-[15px] rounded-full bg-[#136957]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live Preview Card */}
          <div
            className={`rounded-[18px] bg-[#e3f3e9] p-4 ${
              highContrast ? "border-2 border-[#103b34]" : "border border-[#d5e5dc]"
            }`}
          >
            <p className="text-[16px] font-bold text-[#103b34]">
              {t("patient.accessibilityStep.previewTitle")}
            </p>
            <p
              className={`mt-2 text-[#49645b] ${
                largeText
                  ? "text-[20px] font-bold leading-[28px] text-[#103b34]"
                  : "text-[14px] leading-[21px]"
              }`}
            >
              {t("patient.accessibilityStep.previewSample")}
            </p>
          </div>

          <p className="pt-1 text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
            {t("patient.accessibilityStep.sectionHeading")}
          </p>

          <div className="space-y-[12px]">
            {[
              {
                key: "largeText",
                title: t("patient.accessibilityStep.largeTextTitle"),
                caption: t("patient.accessibilityStep.largeTextCaption"),
                checked: largeText,
                onToggle: () => setLargeText(!largeText),
              },
              {
                key: "highContrast",
                title: t("patient.accessibilityStep.highContrastTitle"),
                caption: t("patient.accessibilityStep.highContrastCaption"),
                checked: highContrast,
                onToggle: () => setHighContrast(!highContrast),
              },
              {
                key: "reduceMotion",
                title: t("patient.accessibilityStep.reduceMotionTitle"),
                caption: t("patient.accessibilityStep.reduceMotionCaption"),
                checked: reduceMotion,
                onToggle: () => setReduceMotion(!reduceMotion),
              },
              {
                key: "vibrateAlerts",
                title: t("patient.accessibilityStep.vibrateAlertsTitle"),
                caption: t("patient.accessibilityStep.vibrateAlertsCaption"),
                checked: vibrateAlerts,
                onToggle: () => setVibrateAlerts(!vibrateAlerts),
              },
            ].map((setting) => (
              <div
                key={setting.key}
                className="flex min-h-[84px] items-center justify-between gap-2 rounded-[18px] border border-[#d5e5dc] bg-white px-[15px] py-3"
              >
                <div className="pr-2">
                  <p className="text-[16px] font-bold text-[#103b34] leading-snug">
                    {setting.title}
                  </p>
                  <p className="mt-0.5 text-[13px] text-[#49645b] leading-snug">
                    {setting.caption}
                  </p>
                </div>
                <PatientSwitch
                  checked={setting.checked}
                  onChange={setting.onToggle}
                  label={setting.title}
                />
              </div>
            ))}
          </div>

          <p className="text-[14px] text-[#49645b]">
            {t("patient.accessibilityStep.changeNote")}
          </p>
        </div>

        <div className="sticky bottom-0 bg-[#fcfdf9] pt-3 pb-2 border-t border-[#e7f0eb]">
          <button
            type="button"
            onClick={() => navigate("/patient/auth")}
            className="min-h-[56px] w-full rounded-[16px] bg-[#065f46] px-4 py-2 font-bold text-[16px] text-white transition-colors hover:bg-[#084a40]"
          >
            {t("patient.accessibilityStep.continueBtn")} &nbsp; →
          </button>
        </div>
      </div>
    </PatientPhoneShell>
  );
}

/* 4. Sign Up / Sign In / Guest Access (03A / 03B / 03D / 03E, 1:541, 1:551, 1:578) */
type AuthScreenView = "options" | "email" | "verify" | "phone" | "forgot" | "created";

export function PatientAuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const {
    loginPatient,
    registerPatient,
    verifyPatient,
    sessionExpiredMessage,
    clearSessionExpiredMessage,
  } = useAuth();
  const { language, continueAsGuest } = usePatientWorkflow();

  const initialTab = searchParams.get("tab") === "signin" ? "signin" : "signup";
  const [view, setView] = useState<AuthScreenView>(
    searchParams.get("tab") ? "email" : "options",
  );
  const [tab, setTab] = useState<"signup" | "signin">(initialTab);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState(
    initialTab === "signin" ? "anjali@example.com" : "",
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);

  const [phone, setPhone] = useState("+94774128890");
  const [verifyTarget, setVerifyTarget] = useState("");
  const [verifyCode, setVerifyCode] = useState("");
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);
  const [forgotSent, setForgotSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const redirectTarget =
    (location.state as { from?: string } | null)?.from || "/patient/dashboard";

  const hasMinLen = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const strengthScore =
    (password.length >= 4 ? 1 : 0) +
    (hasMinLen ? 1 : 0) +
    (hasNumber ? 1 : 0) +
    (/[A-Za-z]/.test(password) && password.length >= 10 ? 1 : 0);

  const apiLang = uiLangToApi(patientLangToUi(language));

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearSessionExpiredMessage();
    setErrorMsg("");

    if (!email.includes("@")) {
      setErrorMsg(t("patient.auth.errors.invalidEmail"));
      return;
    }

    if (tab === "signup") {
      if (!fullName.trim()) {
        setErrorMsg(t("patient.auth.errors.enterName"));
        return;
      }
      if (!hasMinLen || !hasNumber) {
        setErrorMsg(t("patient.auth.errors.weakPassword"));
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg(t("patient.auth.errors.passwordMismatch"));
        return;
      }
      if (!agreedPrivacy) {
        setErrorMsg(t("patient.auth.errors.acceptPrivacy"));
        return;
      }

      setSubmitting(true);
      try {
        const res = await registerPatient({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          preferredLanguage: apiLang,
          verificationChannel: "EMAIL",
        });
        setVerifyTarget(res.identifier);
        setDevCodeHint(res.devVerificationCode ?? null);
        setView("verify");
      } catch (err) {
        setErrorMsg(
          err instanceof ApiError
            ? err.message
            : t("patient.auth.errors.serverConnect"),
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password.trim()) {
      setErrorMsg(t("patient.auth.errors.enterPassword"));
      return;
    }

    setSubmitting(true);
    try {
      await loginPatient(email.trim(), password);
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : t("patient.auth.errors.signInFailed"),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!/^\d{6}$/.test(verifyCode.trim())) {
      setErrorMsg(t("patient.auth.errors.invalidCode"));
      return;
    }

    setSubmitting(true);
    try {
      await verifyPatient(verifyTarget, verifyCode.trim());
      setView("created");
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : t("patient.auth.errors.verifyFailed"),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhoneContinue = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!fullName.trim()) {
      setErrorMsg(t("patient.auth.errors.enterName"));
      return;
    }
    if (phone.trim().length < 7) {
      setErrorMsg(t("patient.auth.errors.invalidPhone"));
      return;
    }
    if (!hasMinLen || !hasNumber) {
      setErrorMsg(t("patient.auth.errors.weakPassword"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerPatient({
        fullName: fullName.trim(),
        phone: phone.trim(),
        password,
        preferredLanguage: apiLang,
        verificationChannel: "PHONE",
      });
      setVerifyTarget(res.identifier);
      setDevCodeHint(res.devVerificationCode ?? null);
      setView("verify");
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : t("patient.auth.errors.phoneRegisterFailed"),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuest = () => {
    continueAsGuest();
    navigate("/patient/dashboard");
  };

  return (
    <PatientPhoneShell
      onBack={() =>
        view === "options" ? navigate("/patient/accessibility") : setView("options")
      }
    >
      {view === "options" && (
        <div className="pt-3 flex min-h-[calc(100vh-140px)] sm:min-h-[680px] flex-col">
          <div className="grid grid-cols-3 gap-[10px] mb-5">
            <div className="h-[3px] rounded-[1.5px] bg-[#065f46]" />
            <div className="h-[3px] rounded-[1.5px] bg-[#065f46]" />
            <div className="h-[3px] rounded-[1.5px] bg-[#065f46]" />
          </div>

          <h1 className="text-[28px] font-bold leading-[1.25] text-[#103d34]">
            {t("patient.auth.optionsTitle")}
          </h1>
          <p className="mt-3 text-[16px] leading-[24px] text-[#49645b]">
            {t("patient.auth.optionsSubtitle")}
          </p>

          <div className="mt-8 space-y-3.5">
            <button
              type="button"
              onClick={() => {
                setTab("signup");
                setView("email");
              }}
              className="min-h-[52px] w-full rounded-[14px] bg-[#065f46] px-4 py-2 font-bold text-[15px] text-white hover:bg-[#084a40] transition-colors"
            >
              {t("patient.auth.continueEmail")}
            </button>

            <button
              type="button"
              onClick={() => setView("phone")}
              className="min-h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white px-4 py-2 font-bold text-[15px] text-[#136957] hover:bg-[#f6f9f4] transition-colors"
            >
              {t("patient.auth.continuePhone")}
            </button>

            <button
              type="button"
              onClick={handleGuest}
              className="min-h-[52px] w-full rounded-[14px] px-4 py-2 font-bold text-[15px] text-[#136957] hover:bg-[#e3f3e9]/60 transition-colors"
            >
              {t("patient.auth.continueGuest")}
            </button>

            <p className="text-[14px] text-[#49645b]">
              {t("patient.auth.guestNotSaved")}
            </p>
          </div>

          <div className="mt-auto pt-6 text-[12px] text-[#49645b]">
            {t("patient.auth.demoAuthNote")}
          </div>
        </div>
      )}

      {view === "email" && (
        <div className="pt-2">
          <h1 className="text-[28px] font-bold leading-[1.25] text-[#103d34]">
            {tab === "signup"
              ? t("patient.auth.createAccountTitle")
              : t("patient.auth.welcomeBackTitle")}
          </h1>

          {/* Segmented Account tabs */}
          <div className="mt-4 grid min-h-[48px] grid-cols-2 gap-1 rounded-[12px] bg-[#e3f3e9] p-1">
            <button
              type="button"
              onClick={() => {
                setTab("signup");
                setErrorMsg("");
              }}
              className={`rounded-[10px] px-2 py-2 text-[13px] font-bold transition-colors leading-snug ${
                tab === "signup"
                  ? "bg-white text-[#065f46] shadow-sm"
                  : "text-[#49645b]"
              }`}
            >
              {t("patient.auth.createAccountTab")}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("signin");
                if (!email) setEmail("anjali@example.com");
                setErrorMsg("");
              }}
              className={`rounded-[10px] px-2 py-2 text-[13px] font-bold transition-colors leading-snug ${
                tab === "signin"
                  ? "bg-white text-[#065f46] shadow-sm"
                  : "text-[#49645b]"
              }`}
            >
              {t("patient.auth.signInTab")}
            </button>
          </div>

          {tab === "signin" && (
            <p className="mt-4 text-[15px] leading-[23px] text-[#49645b]">
              {t("patient.auth.signInSubtitle")}
            </p>
          )}

          <form onSubmit={handleEmailSubmit} className="mt-4 space-y-3.5">
            {tab === "signup" && (
              <div>
                <label className="block text-[14px] font-bold text-[#103b34]">
                  {t("patient.auth.fullNameLabel")}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t("patient.auth.fullNamePlaceholder")}
                  className="mt-1.5 h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3.5 text-[14px] text-[#103b34] outline-none focus:border-[#136957]"
                />
              </div>
            )}

            <div>
              <label className="block text-[14px] font-bold text-[#103b34]">
                {t("patient.auth.emailLabel")}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("patient.auth.emailPlaceholder")}
                className="mt-1.5 h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3.5 text-[14px] text-[#103b34] outline-none focus:border-[#136957]"
              />
            </div>

            <div>
              <label className="block text-[14px] font-bold text-[#103b34]">
                {t("patient.auth.passwordLabel")}
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    tab === "signup"
                      ? t("patient.auth.passwordCreatePlaceholder")
                      : t("patient.auth.passwordEnterPlaceholder")
                  }
                  className="h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white pl-3.5 pr-20 text-[14px] text-[#103b34] outline-none focus:border-[#136957]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] font-bold text-[#136957]"
                >
                  {showPass ? t("patient.auth.hidePass") : t("patient.auth.showPass")}
                </button>
              </div>
            </div>

            {tab === "signup" && (
              <>
                <div className="grid grid-cols-4 gap-2 pt-0.5">
                  {[1, 2, 3, 4].map((bar) => (
                    <div
                      key={bar}
                      className={`h-[4px] rounded-[12px] ${
                        strengthScore >= bar ? "bg-[#065f46]" : "bg-[#d5e5dc]"
                      }`}
                    />
                  ))}
                </div>
                <div className="space-y-1 text-[12px] text-[#49645b]">
                  <p className={hasMinLen ? "font-semibold text-[#065f46]" : ""}>
                    {hasMinLen ? "✓" : "•"} {t("patient.auth.minLenRule")}
                  </p>
                  <p className={hasNumber ? "font-semibold text-[#065f46]" : ""}>
                    {hasNumber ? "✓" : "•"} {t("patient.auth.hasNumberRule")}
                  </p>
                </div>

                <div>
                  <label className="block text-[14px] font-bold text-[#103b34]">
                    {t("patient.auth.confirmPasswordLabel")}
                  </label>
                  <input
                    type={showPass ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t("patient.auth.confirmPasswordPlaceholder")}
                    className="mt-1.5 h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3.5 text-[14px] text-[#103b34] outline-none focus:border-[#136957]"
                  />
                </div>

                <label className="flex items-center gap-3 pt-1 text-[14px] text-[#103b34] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedPrivacy}
                    onChange={(e) => setAgreedPrivacy(e.target.checked)}
                    className="h-5 w-5 accent-[#065f46] shrink-0"
                  />
                  <span>{t("patient.auth.agreePrivacy")}</span>
                </label>
              </>
            )}

            {tab === "signin" && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setForgotSent(false);
                    setView("forgot");
                  }}
                  className="text-[14px] font-bold text-[#136957] hover:underline"
                >
                  {t("patient.auth.forgotPassword")}
                </button>
              </div>
            )}

            {(sessionExpiredMessage || errorMsg) && (
              <p className="rounded-[12px] bg-[#fff3f2] border border-[#b93d3e]/30 px-3 py-2 text-[13px] font-medium text-[#b93d3e]">
                {errorMsg || t("common.sessionExpired")}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[52px] w-full rounded-[14px] bg-[#065f46] px-4 py-2 font-bold text-[16px] text-white hover:bg-[#084a40] disabled:opacity-60 transition-colors"
            >
              {submitting
                ? tab === "signup"
                  ? t("patient.auth.submittingCreate")
                  : t("patient.auth.submittingSignIn")
                : tab === "signup"
                  ? t("patient.auth.createAccountTab")
                  : t("patient.auth.signInTab")}
            </button>

            <p className="text-[12px] text-[#49645b]">
              {t("patient.auth.noMedicalDetailsNote")}
              {tab === "signin" && ` ${t("patient.auth.seededPatientHint")}`}
            </p>
          </form>

          {tab === "signin" && (
            <div className="mt-5 space-y-3">
              <div className="relative flex items-center justify-center">
                <div className="h-px w-full bg-[#d5e5dc]" />
                <span className="bg-[#fcfdf9] px-3 text-[13px] text-[#49645b]">
                  {t("patient.auth.orDivider")}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setView("phone")}
                className="min-h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white px-4 py-2 font-bold text-[15px] text-[#136957]"
              >
                {t("patient.auth.continuePhone")}
              </button>
              <button
                type="button"
                onClick={handleGuest}
                className="min-h-[46px] w-full rounded-[14px] px-4 py-2 font-bold text-[15px] text-[#136957]"
              >
                {t("patient.auth.continueGuest")}
              </button>
            </div>
          )}
        </div>
      )}

      {view === "verify" && (
        <form onSubmit={handleVerifySubmit} className="pt-3 space-y-4">
          <h1 className="text-[28px] font-bold leading-[1.25] text-[#103d34]">
            {t("patient.auth.verifyTitle")}
          </h1>
          <p className="text-[15px] text-[#49645b]">
            {t("patient.auth.verifySubtitlePrefix")}{" "}
            <span className="font-semibold text-[#103b34]">{verifyTarget}</span>.
          </p>

          {devCodeHint && (
            <div className="rounded-[14px] border border-[#d5e5dc] bg-[#e3f3e9] p-3 text-[13px] text-[#065f46]">
              {t("patient.auth.devCodeLabel")}{" "}
              <span className="font-bold tracking-widest">{devCodeHint}</span>
            </div>
          )}

          <div>
            <label className="block text-[14px] font-bold text-[#103b34]">
              {t("patient.auth.codeLabel")}
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)}
              placeholder="123456"
              className="mt-1.5 h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3.5 text-[18px] tracking-[4px]"
            />
          </div>

          {errorMsg && <p className="text-[13px] font-medium text-[#b93d3e]">{errorMsg}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[52px] w-full rounded-[14px] bg-[#065f46] px-4 py-2 font-bold text-[16px] text-white disabled:opacity-60"
          >
            {submitting
              ? t("patient.auth.verifyingBtn")
              : t("patient.auth.verifySubmitBtn")}
          </button>
        </form>
      )}

      {view === "phone" && (
        <form onSubmit={handlePhoneContinue} className="pt-3 space-y-4">
          <h1 className="text-[28px] font-bold leading-[1.25] text-[#103d34]">
            {t("patient.auth.phoneTitle")}
          </h1>
          <p className="text-[15px] text-[#49645b]">
            {t("patient.auth.phoneSubtitle")}
          </p>

          <div>
            <label className="block text-[14px] font-bold text-[#103b34]">
              {t("patient.auth.fullNameLabel")}
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t("patient.auth.fullNamePlaceholder")}
              className="mt-1.5 h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3.5 text-[14px]"
            />
          </div>

          <div>
            <label className="block text-[14px] font-bold text-[#103b34]">
              {t("patient.auth.phoneLabel")}
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3.5 text-[15px]"
            />
          </div>

          <div>
            <label className="block text-[14px] font-bold text-[#103b34]">
              {t("patient.auth.passwordLabel")}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("patient.auth.phonePasswordPlaceholder")}
              className="mt-1.5 h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3.5 text-[14px]"
            />
          </div>

          {errorMsg && <p className="text-[13px] font-medium text-[#b93d3e]">{errorMsg}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[52px] w-full rounded-[14px] bg-[#065f46] px-4 py-2 font-bold text-[16px] text-white disabled:opacity-60"
          >
            {submitting
              ? t("patient.auth.sendingCodeBtn")
              : t("patient.auth.sendCodeBtn")}
          </button>
        </form>
      )}

      {view === "forgot" && (
        <div className="pt-3 space-y-4">
          <h1 className="text-[28px] font-bold leading-[1.25] text-[#103d34]">
            {t("patient.auth.forgotTitle")}
          </h1>
          <p className="text-[15px] text-[#49645b]">
            {t("patient.auth.forgotSubtitle")}
          </p>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("patient.auth.emailPlaceholder")}
            className="h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3.5 text-[15px]"
          />
          {forgotSent && (
            <div className="rounded-[14px] bg-[#e3f3e9] p-3.5 text-[13px] text-[#065f46] font-medium">
              {t("patient.auth.forgotSentNotice")}
            </div>
          )}
          <button
            type="button"
            onClick={() => setForgotSent(true)}
            className="min-h-[52px] w-full rounded-[14px] bg-[#065f46] px-4 py-2 font-bold text-[16px] text-white"
          >
            {t("patient.auth.sendResetLinkBtn")}
          </button>
          <button
            type="button"
            onClick={() => setView("email")}
            className="min-h-[48px] w-full rounded-[14px] border border-[#c6d9ce] bg-white px-4 py-2 font-bold text-[15px] text-[#136957]"
          >
            {t("patient.auth.backToSignInBtn")}
          </button>
        </div>
      )}

      {view === "created" && (
        <div className="pt-10 text-center space-y-4">
          <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#e3f3e9] text-[30px] font-bold text-[#065f46]">
            ✓
          </div>
          <h1 className="text-[28px] font-bold text-[#103d34]">
            {t("patient.auth.createdTitle")}
          </h1>
          <p className="text-[15px] text-[#49645b]">
            {t("patient.auth.createdSubtitle", {
              name: fullName || "Anjali",
            })}
          </p>
          <button
            type="button"
            onClick={() => navigate("/patient/dashboard")}
            className="mt-4 min-h-[52px] w-full rounded-[14px] bg-[#065f46] px-4 py-2 font-bold text-[16px] text-white"
          >
            {t("patient.auth.goDashboardBtn")}
          </button>
        </div>
      )}
    </PatientPhoneShell>
  );
}
