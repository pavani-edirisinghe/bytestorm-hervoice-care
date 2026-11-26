import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Camera, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  useDoctorWorkflow,
  type RedeemPassOutcome,
} from "../../context/DoctorWorkflowContext";

interface BarcodeDetectorLike {
  detect(source: HTMLVideoElement): Promise<Array<{ rawValue?: string }>>;
}

function resolveScanErrorMessage(
  reason: string | undefined,
  t: (key: string) => string,
): { title: string; body: string; isGoldWarning: boolean } {
  switch (reason) {
    case "EXPIRED":
      return {
        title: t("doctor.scanModal.expiredLabel"),
        body: t("doctor.scanModal.expiredError"),
        isGoldWarning: true,
      };
    case "ALREADY_REDEEMED":
      return {
        title: t("doctor.scanModal.invalidLabel"),
        body: t("doctor.scanModal.alreadyRedeemedError"),
        isGoldWarning: false,
      };
    case "REVOKED":
      return {
        title: t("doctor.scanModal.invalidLabel"),
        body: t("doctor.scanModal.revokedError"),
        isGoldWarning: false,
      };
    case "UNAUTHORIZED_DOCTOR":
      return {
        title: t("doctor.scanModal.invalidLabel"),
        body: t("doctor.scanModal.unauthorizedError"),
        isGoldWarning: false,
      };
    case "RATE_LIMITED":
      return {
        title: t("doctor.scanModal.invalidLabel"),
        body: t("doctor.scanModal.rateLimitedError"),
        isGoldWarning: false,
      };
    default:
      return {
        title: t("doctor.scanModal.invalidLabel"),
        body: t("doctor.scanModal.invalidError"),
        isGoldWarning: false,
      };
  }
}

/**
 * D2 · Scan Code / Verify Signed Temporary Visit Pass Token (Web URL, Live Camera, or Manual Paste)
 */
export function ScanCodePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();
  const { redeemVisitPassToken } = useDoctorWorkflow();

  const initialQueryToken = searchParams.get("t") ?? "";
  const [tokenInput, setTokenInput] = useState(initialQueryToken);
  const [checking, setChecking] = useState(false);
  const [outcome, setOutcome] = useState<RedeemPassOutcome | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraUnsupported, setCameraUnsupported] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    const q = searchParams.get("t");
    if (q) {
      setTokenInput(q);
    }
  }, [searchParams]);

  useEffect(() => stopCamera, [stopCamera]);

  const runCheck = useCallback(
    async (targetToken: string) => {
      setTokenInput(targetToken);
      setChecking(true);
      try {
        const res = await redeemVisitPassToken(targetToken);
        setOutcome(res);
        if (res.ok) {
          stopCamera();
        }
      } finally {
        setChecking(false);
      }
    },
    [redeemVisitPassToken, stopCamera],
  );

  const startCameraScan = async () => {
    const DetectorCtor = (
      window as unknown as {
        BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorLike;
      }
    ).BarcodeDetector;

    if (!DetectorCtor || !navigator.mediaDevices?.getUserMedia) {
      setCameraUnsupported(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setCameraUnsupported(false);

      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => {});
        }
      }, 60);

      const detector = new DetectorCtor({ formats: ["qr_code"] });
      const scanLoop = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          const detected = await detector.detect(videoRef.current);
          const rawValue = detected[0]?.rawValue?.trim();
          if (rawValue) {
            stopCamera();
            void runCheck(rawValue);
            return;
          }
        } catch {
          // Ignore single frame decode error
        }
        if (streamRef.current) {
          window.setTimeout(() => void scanLoop(), 350);
        }
      };
      window.setTimeout(() => void scanLoop(), 400);
    } catch {
      setCameraUnsupported(true);
      stopCamera();
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void runCheck(tokenInput);
  };

  const isGranted = outcome?.ok === true && outcome.summary;
  const errorDisplay =
    outcome && !outcome.ok
      ? resolveScanErrorMessage(outcome.reason, t)
      : null;

  return (
    <>
      <div className="mb-[24px]">
        <h1 className="text-[28px] sm:text-[32px] font-bold leading-[42px] tracking-[-1.2px] text-hv-ink">
          {t("doctor.scanModal.title")}
        </h1>
        <p className="mt-2 text-[16px] sm:text-[18px] leading-[27px] text-hv-muted">
          {t("doctor.scanModal.subtitle")}
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[520px_408px] gap-[32px] items-start">
        {/* Left column — Camera scanner frame */}
        <div>
          {isGranted ? (
            <div className="bg-hv-sidebar-active rounded-[18px] min-h-[440px] p-[24px] flex flex-col justify-between text-white">
              <span className="text-[14px] leading-[21px] text-hv-mint-chip uppercase tracking-[0.04em]">
                {t("doctor.scanModal.verifiedLabel")}
              </span>
              <div className="flex flex-col items-center text-center">
                <Check size={64} strokeWidth={2.5} className="text-white mb-6" />
                <p className="text-[20px] font-bold leading-[28px]">
                  {t("doctor.scanModal.verifiedLabel")}
                </p>
                <p className="mt-2 text-[14px] text-hv-mint-chip">
                  {outcome.summary?.patient.fullName} ·{" "}
                  {outcome.summary?.appointment.visitCode}
                </p>
              </div>
              <div />
            </div>
          ) : (
            <div className="bg-hv-ink rounded-[18px] min-h-[440px] p-[24px] flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] leading-[21px] text-hv-border-btn uppercase">
                  {t("doctor.scanModal.cameraLabel")}
                </span>
                <button
                  type="button"
                  onClick={() => (cameraActive ? stopCamera() : void startCameraScan())}
                  className="inline-flex items-center gap-1.5 rounded-[10px] border border-hv-border-btn px-3 py-1.5 text-[12px] font-bold text-white hover:bg-white/10"
                >
                  <Camera size={14} />
                  {cameraActive
                    ? t("doctor.scanModal.stopCameraScanBtn")
                    : t("doctor.scanModal.startCameraScanBtn")}
                </button>
              </div>

              {cameraActive ? (
                <video
                  ref={videoRef}
                  muted
                  playsInline
                  className="mx-auto my-4 h-[280px] w-full rounded-[12px] object-cover border border-[#729a8e]"
                />
              ) : (
                <div className="relative mx-auto size-[260px] sm:size-[280px] border border-[#729a8e] rounded-[12px] flex items-center justify-center">
                  <span className="absolute -top-0.5 -left-0.5 w-[32px] h-[4px] bg-white rounded-[2px]" />
                  <span className="absolute -top-0.5 -left-0.5 w-[4px] h-[32px] bg-white rounded-[2px]" />
                  <span className="absolute -top-0.5 -right-0.5 w-[32px] h-[4px] bg-white rounded-[2px]" />
                  <span className="absolute -top-0.5 -right-0.5 w-[4px] h-[32px] bg-white rounded-[2px]" />
                  <span className="absolute -bottom-0.5 -left-0.5 w-[32px] h-[4px] bg-white rounded-[2px]" />
                  <span className="absolute -bottom-0.5 -left-0.5 w-[4px] h-[32px] bg-white rounded-[2px]" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-[32px] h-[4px] bg-white rounded-[2px]" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-[4px] h-[32px] bg-white rounded-[2px]" />
                  <div className="w-[240px] h-[2px] bg-hv-border-btn/60" />
                </div>
              )}

              <p className="text-center text-[13px] leading-[20px] text-white/90">
                {cameraUnsupported
                  ? t("doctor.scanModal.cameraNotSupported")
                  : t("doctor.scanModal.cameraUnavailableNote")}
              </p>
            </div>
          )}

          <p className="mt-4 text-center text-[18px] leading-[27px] text-hv-ink">
            {isGranted
              ? `${outcome.summary?.patient.fullName} · ${outcome.summary?.appointment.visitCode}`
              : t("doctor.scanModal.pointCameraSub")}
          </p>
        </div>

        {/* Right column — Token entry / verification */}
        <div>
          {isGranted ? (
            <div className="bg-white border border-hv-border rounded-[18px] p-[31px] min-h-[416px] flex flex-col justify-between">
              <div>
                <h2 className="text-[25px] font-bold leading-[32px] text-hv-ink">
                  {t("doctor.scanModal.accessGrantedSub", {
                    minutes: outcome.summary?.sharing.durationMinutes ?? 60,
                  })}
                </h2>
                <div className="mt-6 bg-hv-mint-card rounded-[14px] p-4 border border-hv-border-soft">
                  <p className="text-[16px] font-bold text-hv-ink">
                    {outcome.summary?.patient.fullName}
                  </p>
                  <p className="mt-1 text-[14px] text-hv-body">
                    {outcome.summary?.appointment.visitCode} ·{" "}
                    {outcome.summary?.clinic.name}
                  </p>
                </div>
              </div>

              <div className="space-y-3 mt-8">
                <button
                  type="button"
                  onClick={() => navigate("/doctor/approved-summary")}
                  className="w-full min-h-[56px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
                >
                  {t("doctor.scanModal.openSummaryBtn")}
                </button>
                <Link
                  to="/doctor"
                  className="flex items-center justify-center min-h-[40px] text-[16px] font-bold text-hv-sidebar-active underline"
                >
                  {t("doctor.scanModal.backDashboardBtn")}
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-hv-border rounded-[18px] p-[31px] min-h-[416px] flex flex-col justify-between">
              <form onSubmit={handleSubmit} className="space-y-6">
                <h2 className="text-[25px] font-bold leading-[32px] text-hv-ink">
                  {t("doctor.scanModal.inputLabel")}
                </h2>

                <div>
                  <label
                    htmlFor="scan-visit-code"
                    className="block text-[14px] font-bold leading-[20px] text-hv-ink mb-2"
                  >
                    {t("doctor.scanModal.tokenInputLabel")}
                  </label>
                  <input
                    id="scan-visit-code"
                    type="text"
                    value={tokenInput}
                    onChange={(e) => {
                      setTokenInput(e.target.value);
                      setOutcome(null);
                    }}
                    placeholder={t("doctor.scanModal.tokenInputPlaceholder")}
                    className="w-full h-[48px] px-[15px] bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-body focus:outline-none focus:border-hv-sidebar-active focus:ring-2 focus:ring-hv-mint-chip font-mono"
                  />
                  {errorDisplay && (
                    <div
                      role="alert"
                      className={`mt-3 rounded-[12px] p-3 text-[13px] border ${
                        errorDisplay.isGoldWarning
                          ? "bg-hv-status-checked-bg border-hv-gold text-hv-status-checked-text"
                          : "bg-hv-alert-bg border-hv-alert-border text-hv-alert-text"
                      }`}
                    >
                      <p className="font-bold">{errorDisplay.title}</p>
                      <p className="mt-0.5">{errorDisplay.body}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-3 pt-4">
                  <button
                    type="submit"
                    disabled={checking}
                    className="w-full min-h-[56px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] disabled:opacity-70 text-white rounded-[14px] text-[16px] font-bold transition-colors"
                  >
                    {checking
                      ? t("common.loading")
                      : t("doctor.scanModal.verifyPassBtn")}
                  </button>
                  <Link
                    to="/doctor"
                    className="flex items-center justify-center min-h-[40px] text-[16px] font-bold text-hv-sidebar-active underline"
                  >
                    {t("doctor.scanModal.backDashboardBtn")}
                  </Link>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
