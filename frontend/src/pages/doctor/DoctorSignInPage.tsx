import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import leafMarkUrl from "../../assets/figma/hervoice-leaf.svg";
import eyeIconUrl from "../../assets/figma/icon-eye.svg";

/**
 * D0 · Doctor Sign In & D0-E · Sign In Error
 * Simulated sign-in screen for local UI demo (no real authentication backend).
 */
export function DoctorSignInPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("doctor@hervoice.lk");
  const [password, setPassword] = useState("hervoice-demo");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password.trim() || password === "wrong") {
      setErrorMessage("Email or password is not correct");
      return;
    }
    setErrorMessage("");
    navigate("/doctor");
  };

  return (
    <div className="min-h-screen bg-hv-page font-sans flex items-center justify-center p-4">
      <div className="relative w-full max-w-[486px] bg-white border border-hv-border rounded-[24px] px-6 sm:px-[71px] pt-[39px] pb-[42px] overflow-hidden">
        {/* Top warm gold accent bar */}
        <div className="absolute top-0 left-[47px] right-[47px] h-[4px] rounded-b-[2px] bg-hv-gold" />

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
            HerVoice Care
          </span>
        </div>

        <div className="mt-[30px] sm:-mx-[24px]">
          <h1 className="text-[25px] font-bold leading-[32px] text-hv-ink">
            Doctor sign in
          </h1>
          <p className="mt-2 text-[14px] leading-[21px] text-hv-body">
            Kandy Teaching Clinic
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-[34px] space-y-5">
          <div>
            <label
              htmlFor="doctor-email"
              className="block text-[14px] font-bold leading-[20px] text-hv-ink mb-1.5"
            >
              Email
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
              Password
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
                aria-label={showPassword ? "Hide password" : "Show password"}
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
              Forgot password?
            </button>
          </div>

          {forgotSent && (
            <p className="text-[13px] text-hv-sidebar-active bg-hv-mint-card border border-hv-border rounded-[10px] px-3 py-2">
              Demo preview only — use any non-empty email and password to sign in.
            </p>
          )}

          {errorMessage && (
            <p className="text-[14px] leading-[21px] text-hv-error-text" role="alert">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            className="w-full h-[52px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
          >
            Sign in
          </button>

          <button
            type="button"
            onClick={() => setErrorMessage("Email or password is not correct")}
            className="w-full h-[40px] text-[14px] text-hv-sidebar hover:underline text-center"
          >
            Show error example
          </button>
        </form>
      </div>
    </div>
  );
}
