import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import welcomeBubble from "../../assets/figma/patient/welcome-communication-bubble.svg";
import welcomeDoctor from "../../assets/figma/patient/welcome-healthcare-professional.svg";
import welcomeBackdrop from "../../assets/figma/patient/welcome-organic-backdrop.svg";
import welcomePatient from "../../assets/figma/patient/welcome-patient.svg";
import {
  PatientPhoneShell,
  PatientSwitch,
} from "../../components/patient/PatientChrome";
import {
  usePatientWorkflow,
  type PatientLanguage,
} from "../../context/PatientWorkflowContext";

/* 1. Welcome Screen (01 · Welcome Screen, 1:264) */
export function WelcomePage() {
  const navigate = useNavigate();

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
              alt="Patient illustration"
              className="absolute bottom-[8.9%] left-[13%] h-[69%] w-[36.7%] object-contain"
            />
            <img
              src={welcomeDoctor}
              alt="Healthcare professional illustration"
              className="absolute bottom-[8.9%] right-[13.3%] h-[72%] w-[35%] object-contain"
            />
          </div>

          {/* Warm gold accent + eyebrow */}
          <div className="mt-[20px] h-[3px] w-[28px] rounded-[1.5px] bg-[#d8b86f]" />
          <p className="mt-[12px] text-[12px] font-bold uppercase tracking-[1.1px] text-[#17664f]">
            PRIVATE CARE  /  SRI LANKA
          </p>

          <h1 className="mt-[8px] text-[42px] font-bold leading-[47px] tracking-[-1.5px] text-[#103d34]">
            Your voice,
            <br />
            your care.
          </h1>

          <p className="mt-[12px] text-[17px] leading-[26px] text-[#49645b]">
            Choose what to share and how to talk with your care team.
          </p>
        </div>

        <div className="mt-6">
          <p className="text-[14px] leading-[21px] text-[#49645b]">
            Care at your pace. You choose what to share.
          </p>
          <div className="mt-[10px] mb-[12px] h-px w-full bg-[#ddece5]" />

          <button
            type="button"
            onClick={() => navigate("/patient/language")}
            className="h-[52px] w-full rounded-[16px] bg-[#065f46] font-bold text-[16px] text-white transition-colors hover:bg-[#084a40]"
          >
            Get started &nbsp; →
          </button>

          <button
            type="button"
            onClick={() => navigate("/patient/auth?tab=signin")}
            className="mt-[10px] h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[16px] text-[#136957] transition-colors hover:bg-[#f6f9f4]"
          >
            I already have an account
          </button>

          <div className="mt-3 flex items-center justify-between text-[12px] text-[#49645b]">
            <span>Simulated prototype · Local only</span>
            <Link to="/doctor" className="font-bold text-[#136957] hover:underline">
              Doctor Web view →
            </Link>
          </div>
        </div>
      </div>
    </PatientPhoneShell>
  );
}

/* 2. Language Selection (02 · Language Selection, 1:338) */
const LANGUAGE_CARDS: {
  value: PatientLanguage;
  nativeLabel: string;
  englishLabel: string;
  fontClass: string;
}[] = [
  {
    value: "English",
    nativeLabel: "English",
    englishLabel: "English",
    fontClass: "font-bold",
  },
  {
    value: "Sinhala",
    nativeLabel: "සිංහල",
    englishLabel: "Sinhala",
    fontClass: "font-['Abhaya_Libre',serif] font-bold",
  },
  {
    value: "Tamil",
    nativeLabel: "தமிழ்",
    englishLabel: "Tamil",
    fontClass: "font-['Noto_Sans_Tamil',sans-serif] font-normal",
  },
];

export function LanguageSelectionPage() {
  const navigate = useNavigate();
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
            STEP 1 OF 3
          </p>

          <h1 className="mt-[10px] text-[34px] font-bold leading-[39px] tracking-[-0.8px] text-[#103b34]">
            Choose your
            <br />
            language
          </h1>

          <p className="mt-[14px] text-[17px] leading-[25px] text-[#48655d]">
            Choose your preferred language for your visit.
          </p>

          <div className="mt-[28px] space-y-[14px]">
            {LANGUAGE_CARDS.map((card) => {
              const selected = language === card.value;
              return (
                <button
                  key={card.value}
                  type="button"
                  onClick={() => setLanguage(card.value)}
                  className={`flex h-[78px] w-full items-center justify-between rounded-[16px] border px-[18px] text-left transition-colors ${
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
                    <p className="text-[14px] text-[#48655d]">{card.englishLabel}</p>
                  </div>

                  <span className="flex h-[25px] w-[25px] items-center justify-center rounded-full border border-[#136957] bg-white">
                    {selected && (
                      <span className="h-[15px] w-[15px] rounded-full bg-[#136957]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-[22px] text-[14px] text-[#49645b]">
            You can change your language later.
          </p>
        </div>

        <div className="pt-6">
          <button
            type="button"
            onClick={() => navigate("/patient/accessibility")}
            className="h-[60px] w-full rounded-[16px] bg-[#065f46] font-bold text-[16px] text-white transition-colors hover:bg-[#084a40]"
          >
            Continue &nbsp; →
          </button>
        </div>
      </div>
    </PatientPhoneShell>
  );
}

/* 3. Accessibility Preferences (03 · Accessibility Preferences, 1:350) */
const COMMUNICATION_CHOICES = [
  {
    title: "Written messages",
    caption: "Read and reply at your own pace.",
  },
  {
    title: "Visual prompts",
    caption: "Use pictures and written steps.",
  },
  {
    title: "Sign interpreter",
    caption: "Ask the clinic for an interpreter.",
  },
];

export function AccessibilityPreferencesPage() {
  const navigate = useNavigate();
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
            STEP 2 OF 3
          </p>

          <h1 className="text-[30px] font-bold leading-[38px] text-[#103b34]">
            How shall we communicate?
          </h1>

          <p className="text-[14px] leading-[21px] text-[#49645b]">
            Select the supports you want your doctor to use. You can choose more than one.
          </p>

          <div className="space-y-[12px]">
            {COMMUNICATION_CHOICES.map((item) => {
              const selected = communicationSupports.includes(item.title);
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => toggleCommunicationSupport(item.title)}
                  className={`flex h-[78px] w-full items-center justify-between rounded-[16px] border px-[17px] text-left transition-colors ${
                    selected
                      ? "border-[#136957] bg-[#e3f3e9]/45"
                      : "border-[#c6d9ce] bg-white hover:bg-[#f6f9f4]"
                  }`}
                >
                  <div className="pr-3">
                    <p className="text-[19px] font-bold leading-[24px] text-[#103b34]">
                      {item.title}
                    </p>
                    <p className="text-[14px] leading-[20px] text-[#48655d]">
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
            <p className="text-[16px] font-bold text-[#103b34]">Preview</p>
            <p
              className={`mt-2 text-[#49645b] ${
                largeText
                  ? "text-[20px] font-bold leading-[28px] text-[#103b34]"
                  : "text-[14px] leading-[21px]"
              }`}
            >
              Your next visit is on 23 November at 10:30 AM.
            </p>
          </div>

          <p className="pt-1 text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
            MAKE THE APP EASIER TO USE
          </p>

          <div className="space-y-[12px]">
            {[
              {
                title: "Large text",
                caption: "Bigger text on every screen",
                checked: largeText,
                onToggle: () => setLargeText(!largeText),
              },
              {
                title: "High contrast",
                caption: "Stronger colours and borders",
                checked: highContrast,
                onToggle: () => setHighContrast(!highContrast),
              },
              {
                title: "Reduce motion",
                caption: "Fewer animations",
                checked: reduceMotion,
                onToggle: () => setReduceMotion(!reduceMotion),
              },
              {
                title: "Vibration and flash alerts",
                caption: "Instead of sound for reminders",
                checked: vibrateAlerts,
                onToggle: () => setVibrateAlerts(!vibrateAlerts),
              },
            ].map((setting) => (
              <div
                key={setting.title}
                className="flex h-[84px] items-center justify-between rounded-[18px] border border-[#d5e5dc] bg-white px-[15px]"
              >
                <div className="pr-3">
                  <p className="text-[16px] font-bold text-[#103b34]">{setting.title}</p>
                  <p className="mt-0.5 text-[14px] text-[#49645b]">{setting.caption}</p>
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
            Your needs may change. That’s okay.
          </p>
        </div>

        <div className="sticky bottom-0 bg-[#fcfdf9] pt-3 pb-2 border-t border-[#e7f0eb]">
          <button
            type="button"
            onClick={() => navigate("/patient/auth")}
            className="h-[58px] w-full rounded-[16px] bg-[#065f46] font-bold text-[16px] text-white transition-colors hover:bg-[#084a40]"
          >
            Continue &nbsp; →
          </button>
        </div>
      </div>
    </PatientPhoneShell>
  );
}

/* 4. Sign Up / Sign In / Guest Access (03A / 03B / 03D / 03E, 1:541, 1:551, 1:578) */
type AuthScreenView = "options" | "email" | "phone" | "forgot" | "created";

export function PatientAuthPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signInAsAccount, continueAsGuest } = usePatientWorkflow();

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

  const [phone, setPhone] = useState("+94 77 412 8890");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const hasMinLen = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const strengthScore =
    (password.length >= 4 ? 1 : 0) +
    (hasMinLen ? 1 : 0) +
    (hasNumber ? 1 : 0) +
    (/[A-Za-z]/.test(password) && password.length >= 10 ? 1 : 0);

  const handleEmailSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.includes("@")) {
      setErrorMsg("Enter a valid email address.");
      return;
    }

    if (tab === "signup") {
      if (!fullName.trim()) {
        setErrorMsg("Enter your name.");
        return;
      }
      if (!hasMinLen || !hasNumber) {
        setErrorMsg("Password needs at least 8 characters and a number.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg("Passwords do not match.");
        return;
      }
      if (!agreedPrivacy) {
        setErrorMsg("Please agree to the simulated privacy policy.");
        return;
      }
      signInAsAccount(fullName, email);
      setView("created");
      return;
    }

    if (password.length < 4) {
      setErrorMsg("Enter your password (simulated check: 4+ characters).");
      return;
    }
    signInAsAccount(email.startsWith("anjali") ? "Anjali" : email.split("@")[0], email);
    navigate("/patient/dashboard");
  };

  const handlePhoneContinue = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!otpSent) {
      if (phone.trim().length < 7) {
        setErrorMsg("Enter a valid mobile number.");
        return;
      }
      setOtpSent(true);
      return;
    }
    if (otp.trim().length < 4) {
      setErrorMsg("Enter demo verification code (e.g., 1234).");
      return;
    }
    signInAsAccount("Anjali", "phone-demo@hervoice.local");
    navigate("/patient/dashboard");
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

          <h1 className="text-[30px] font-bold leading-[38px] text-[#103d34]">
            How would you like to continue?
          </h1>
          <p className="mt-3 text-[16px] leading-[24px] text-[#49645b]">
            Your private care starts here. Choose the option that works for you.
          </p>

          <div className="mt-10 space-y-4">
            <button
              type="button"
              onClick={() => {
                setTab("signup");
                setView("email");
              }}
              className="h-[52px] w-full rounded-[14px] bg-[#065f46] font-bold text-[16px] text-white hover:bg-[#084a40] transition-colors"
            >
              Continue with email
            </button>

            <button
              type="button"
              onClick={() => setView("phone")}
              className="h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[16px] text-[#136957] hover:bg-[#f6f9f4] transition-colors"
            >
              Continue with phone number
            </button>

            <button
              type="button"
              onClick={handleGuest}
              className="h-[52px] w-full rounded-[14px] font-bold text-[16px] text-[#136957] hover:bg-[#e3f3e9]/60 transition-colors"
            >
              Continue as guest
            </button>

            <p className="text-[14px] text-[#49645b]">Nothing is saved in guest mode</p>
          </div>

          <div className="mt-auto pt-6 text-[12px] text-[#49645b]">
            Demo sign-in only · No real accounts or verification messages are sent.
          </div>
        </div>
      )}

      {view === "email" && (
        <div className="pt-2">
          <h1 className="text-[30px] font-bold leading-[38px] text-[#103d34]">
            {tab === "signup" ? "Create account" : "Welcome back"}
          </h1>

          {/* Segmented Account tabs matching 03B / 03D */}
          <div className="mt-4 grid h-[48px] grid-cols-2 gap-1 rounded-[12px] bg-[#e3f3e9] p-1">
            <button
              type="button"
              onClick={() => {
                setTab("signup");
                setErrorMsg("");
              }}
              className={`rounded-[10px] text-[14px] font-bold transition-colors ${
                tab === "signup"
                  ? "bg-white text-[#065f46] shadow-sm"
                  : "text-[#49645b]"
              }`}
            >
              Create account
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("signin");
                if (!email) setEmail("anjali@example.com");
                setErrorMsg("");
              }}
              className={`rounded-[10px] text-[14px] font-bold transition-colors ${
                tab === "signin"
                  ? "bg-white text-[#065f46] shadow-sm"
                  : "text-[#49645b]"
              }`}
            >
              Sign in
            </button>
          </div>

          {tab === "signin" && (
            <p className="mt-4 text-[16px] leading-[24px] text-[#49645b]">
              Open your private card. You stay in control of what you share.
            </p>
          )}

          <form onSubmit={handleEmailSubmit} className="mt-4 space-y-3.5">
            {tab === "signup" && (
              <div>
                <label className="block text-[14px] font-bold text-[#103b34]">
                  Full name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1.5 h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3.5 text-[14px] text-[#103b34] outline-none focus:border-[#136957]"
                />
              </div>
            )}

            <div>
              <label className="block text-[14px] font-bold text-[#103b34]">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="mt-1.5 h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3.5 text-[14px] text-[#103b34] outline-none focus:border-[#136957]"
              />
            </div>

            <div>
              <label className="block text-[14px] font-bold text-[#103b34]">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={tab === "signup" ? "Create a password" : "Enter your password"}
                  className="h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white pl-3.5 pr-16 text-[14px] text-[#103b34] outline-none focus:border-[#136957]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] font-bold text-[#136957]"
                >
                  {showPass ? "Hide" : "Show"}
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
                    {hasMinLen ? "✓" : "•"} At least 8 characters
                  </p>
                  <p className={hasNumber ? "font-semibold text-[#065f46]" : ""}>
                    {hasNumber ? "✓" : "•"} Contains a number
                  </p>
                </div>

                <div>
                  <label className="block text-[14px] font-bold text-[#103b34]">
                    Confirm password
                  </label>
                  <input
                    type={showPass ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="mt-1.5 h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3.5 text-[14px] text-[#103b34] outline-none focus:border-[#136957]"
                  />
                </div>

                <label className="flex items-center gap-3 pt-1 text-[14px] text-[#103b34] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedPrivacy}
                    onChange={(e) => setAgreedPrivacy(e.target.checked)}
                    className="h-5 w-5 accent-[#065f46]"
                  />
                  <span>I agree to the privacy policy</span>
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
                  Forgot password?
                </button>
              </div>
            )}

            {errorMsg && (
              <p className="rounded-[12px] bg-[#fff3f2] border border-[#b93d3e]/30 px-3 py-2 text-[13px] font-medium text-[#b93d3e]">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="h-[52px] w-full rounded-[14px] bg-[#065f46] font-bold text-[16px] text-white hover:bg-[#084a40] transition-colors"
            >
              {tab === "signup" ? "Create account" : "Sign in"}
            </button>

            <p className="text-[12px] text-[#49645b]">
              No medical details are needed to create an account.
            </p>
          </form>

          {tab === "signin" && (
            <div className="mt-5 space-y-3">
              <div className="relative flex items-center justify-center">
                <div className="h-px w-full bg-[#d5e5dc]" />
                <span className="bg-[#fcfdf9] px-3 text-[13px] text-[#49645b]">or</span>
              </div>
              <button
                type="button"
                onClick={() => setView("phone")}
                className="h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[16px] text-[#136957]"
              >
                Continue with phone number
              </button>
              <button
                type="button"
                onClick={handleGuest}
                className="h-[46px] w-full rounded-[14px] font-bold text-[15px] text-[#136957]"
              >
                Continue as guest
              </button>
            </div>
          )}
        </div>
      )}

      {view === "phone" && (
        <form onSubmit={handlePhoneContinue} className="pt-3 space-y-4">
          <h1 className="text-[30px] font-bold leading-[38px] text-[#103d34]">
            {otpSent ? "Enter 4-digit code" : "Continue with phone"}
          </h1>
          <p className="text-[15px] text-[#49645b]">
            {otpSent
              ? `Simulated SMS code sent to ${phone}. Enter 1234.`
              : "Simulated phone sign-in (no real SMS is sent)."}
          </p>

          {!otpSent ? (
            <div>
              <label className="block text-[14px] font-bold text-[#103b34]">
                Phone number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3.5 text-[15px]"
              />
            </div>
          ) : (
            <div>
              <label className="block text-[14px] font-bold text-[#103b34]">
                Verification code
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="1234"
                className="mt-1.5 h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3.5 text-[16px] tracking-[4px]"
              />
            </div>
          )}

          {errorMsg && <p className="text-[13px] font-medium text-[#b93d3e]">{errorMsg}</p>}

          <button
            type="submit"
            className="h-[52px] w-full rounded-[14px] bg-[#065f46] font-bold text-[16px] text-white"
          >
            {otpSent ? "Verify & continue" : "Send demo code"}
          </button>
        </form>
      )}

      {view === "forgot" && (
        <div className="pt-3 space-y-4">
          <h1 className="text-[30px] font-bold leading-[38px] text-[#103d34]">
            Reset password
          </h1>
          <p className="text-[15px] text-[#49645b]">
            Simulated recovery flow. Enter your email to preview reset confirmation.
          </p>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="h-[48px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3.5 text-[15px]"
          />
          {forgotSent && (
            <div className="rounded-[14px] bg-[#e3f3e9] p-3.5 text-[13px] text-[#065f46] font-medium">
              Demo reset confirmation shown. No real email was sent.
            </div>
          )}
          <button
            type="button"
            onClick={() => setForgotSent(true)}
            className="h-[52px] w-full rounded-[14px] bg-[#065f46] font-bold text-[16px] text-white"
          >
            Send demo reset link
          </button>
          <button
            type="button"
            onClick={() => setView("email")}
            className="h-[48px] w-full rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[15px] text-[#136957]"
          >
            Back to Sign in
          </button>
        </div>
      )}

      {view === "created" && (
        <div className="pt-10 text-center space-y-4">
          <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#e3f3e9] text-[30px] font-bold text-[#065f46]">
            ✓
          </div>
          <h1 className="text-[30px] font-bold text-[#103d34]">Account created</h1>
          <p className="text-[15px] text-[#49645b]">
            Welcome, {fullName || "Anjali"}. Your demo Health Card is ready on this device.
          </p>
          <button
            type="button"
            onClick={() => navigate("/patient/dashboard")}
            className="mt-4 h-[52px] w-full rounded-[14px] bg-[#065f46] font-bold text-[16px] text-white"
          >
            Go to my dashboard
          </button>
        </div>
      )}
    </PatientPhoneShell>
  );
}
