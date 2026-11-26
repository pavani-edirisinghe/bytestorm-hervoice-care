import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import visitPassQrSvgFallback from "../../assets/figma/patient/visit-pass-qr.svg";
import {
  PatientPhoneShell,
  PatientSwitch,
} from "../../components/patient/PatientChrome";
import {
  usePatientWorkflow,
  type ShareDuration,
  type SharePermissions,
} from "../../context/PatientWorkflowContext";

const DURATIONS: { value: ShareDuration; labelKey: string }[] = [
  { value: "30 min", labelKey: "common.shareDurations.min30" },
  { value: "1 hour", labelKey: "common.shareDurations.hour1" },
  { value: "2 hours", labelKey: "common.shareDurations.hour2" },
  { value: "Until visit ends", labelKey: "common.shareDurations.untilEnd" },
];

/* 7. Information Sharing Permissions (SH1 · Share With Doctor 1:385 & SH2 · Doctor Preview 1:1740) */
export function SharePermissionsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
    healthCard,
    permissions,
    togglePermission,
    shareDuration,
    setShareDuration,
    activateVisitPass,
    previewSharingWithServer,
    sharingState,
    sharingError,
    sharingLoading,
    passLoading,
  } = usePatientWorkflow();

  const [previewMode, setPreviewMode] = useState(false);

  const visibleSymptoms = healthCard.symptoms.filter((s) => !s.isPrivate);

  const permissionRows: {
    key: keyof SharePermissions;
    title: string;
    caption: string;
  }[] = [
    {
      key: "basics",
      title: t("common.sections.basics"),
      caption: healthCard.fullName
        ? `${healthCard.fullName} · ${healthCard.age} · ${healthCard.city}`
        : t("patient.share.basicsEmptyCaption"),
    },
    {
      key: "symptoms",
      title: t("common.sections.symptoms"),
      caption:
        visibleSymptoms.length > 0
          ? `${visibleSymptoms[0].area} · ${visibleSymptoms[0].strength} · ${visibleSymptoms[0].duration}`
          : healthCard.visitReason || t("patient.share.nothingAdded"),
    },
    {
      key: "medicines",
      title: t("common.sections.medicines"),
      caption:
        healthCard.medicines.length > 0 || healthCard.allergies.length > 0
          ? t("patient.healthCard.medsAndAllergiesCount", {
              medicines: healthCard.medicines.length,
              allergies: healthCard.allergies.length,
            })
          : t("patient.share.nothingAdded"),
    },
    {
      key: "history",
      title: t("common.sections.history"),
      caption: healthCard.historyNote || t("patient.healthCard.historyEmpty"),
    },
  ];

  const excludedLabels = [
    !permissions.basics && t("common.sections.basics"),
    !permissions.symptoms && t("common.sections.symptoms"),
    !permissions.medicines && t("common.sections.medicines"),
    !permissions.history && t("common.sections.history"),
    t("common.sections.privateNotes"),
  ].filter(Boolean) as string[];

  const handleOpenPreview = async () => {
    const ok = await previewSharingWithServer();
    if (ok) {
      setPreviewMode(true);
    }
  };

  const handleCreatePass = async () => {
    const ok = await activateVisitPass();
    if (ok) {
      navigate("/patient/visit-pass");
    }
  };

  if (previewMode) {
    const serverPreview = sharingState?.preview;
    const previewCaptions: Record<keyof SharePermissions, string> = {
      basics: serverPreview?.basics ?? permissionRows[0].caption,
      symptoms:
        serverPreview && serverPreview.symptoms.length > 0
          ? `${serverPreview.symptoms[0].area} · ${serverPreview.symptoms[0].strength}`
          : serverPreview?.visitReason ?? permissionRows[1].caption,
      medicines:
        serverPreview
          ? t("patient.healthCard.medsAndAllergiesCount", {
              medicines: serverPreview.medicines.length,
              allergies: serverPreview.allergies.length,
            })
          : permissionRows[2].caption,
      history: serverPreview?.medicalHistory ?? permissionRows[3].caption,
    };

    return (
      <PatientPhoneShell onBack={() => setPreviewMode(false)}>
        <div className="flex min-h-[calc(100vh-140px)] sm:min-h-[700px] flex-col justify-between pt-2">
          <div className="space-y-3">
            <h1 className="text-[25px] font-bold leading-[32px] text-[#103b34]">
              {t("patient.share.previewTitle")}
            </h1>
            <p className="text-[14px] text-[#49645b]">
              {t("patient.share.previewSubtitle")}
            </p>

            <div className="space-y-2.5 pt-2">
              {permissionRows
                .filter((r) => permissions[r.key])
                .map((row) => (
                  <div
                    key={row.key}
                    className="flex min-h-[64px] items-center justify-between gap-2 rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <span className="text-[20px] font-bold text-[#136957]">✚</span>
                      <div className="min-w-0">
                        <p className="text-[16px] font-bold text-[#103b34]">
                          {row.title}
                        </p>
                        <p className="truncate text-[12px] text-[#49645b]">
                          {previewCaptions[row.key]}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex min-h-[28px] min-w-[64px] shrink-0 items-center justify-center rounded-[18px] bg-[#e3f3e9] px-2.5 py-1 text-[12px] text-[#065f46]">
                      {t("common.done")}
                    </span>
                  </div>
                ))}
            </div>

            <div className="rounded-[14px] bg-[#f6f9f4] border border-[#d5e5dc] p-3.5 text-[14px] text-[#49645b]">
              {t("patient.share.notSharedPrefix", {
                items: excludedLabels.join(", "),
              })}
            </div>

            <p className="text-[14px] leading-[21px] text-[#49645b]">
              {t("clinicalReviewGlossary.privateSymptomsNeverShared")}
            </p>
          </div>

          <div className="space-y-2.5 pt-6">
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className="min-h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white px-4 py-2 font-bold text-[15px] text-[#136957]"
            >
              {t("patient.share.backToChoicesBtn")}
            </button>
            <button
              type="button"
              disabled={passLoading}
              onClick={() => void handleCreatePass()}
              className="min-h-[52px] w-full rounded-[14px] bg-[#084a40] px-4 py-2 font-bold text-[15px] text-white disabled:opacity-70"
            >
              {passLoading ? t("common.loading") : t("patient.share.confirmContinueBtn")}
            </button>
          </div>
        </div>
      </PatientPhoneShell>
    );
  }

  return (
    <PatientPhoneShell onBack={() => navigate("/patient/health-card")}>
      <div className="flex min-h-[calc(100vh-140px)] sm:min-h-[700px] flex-col justify-between pt-2">
        <div className="space-y-3 pb-4">
          <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#065f46]">
            {t("patient.share.eyebrow")}
          </p>
          <h1 className="text-[25px] font-bold leading-[32px] text-[#103b34]">
            {t("patient.share.title")}
          </h1>
          <p className="text-[14px] text-[#49645b]">
            {t("patient.share.subtitle")}
          </p>

          {sharingState?.sharing.requestedMoreInfoAt && (
            <div className="rounded-[14px] border border-[#d8b86f] bg-[#fff5db] p-3 text-[13px] text-[#8a6116]">
              {t("patient.share.moreInfoRequestedBanner")}
            </div>
          )}

          {sharingError && (
            <div className="rounded-[14px] border border-[#b93d3e] bg-[#fff3f2] p-3 text-[13px] text-[#b93d3e]">
              {sharingError}
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            {permissionRows.map((row) => (
              <div
                key={row.key}
                className="flex min-h-[72px] items-center justify-between gap-2 rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2"
              >
                <div className="min-w-0 pr-2">
                  <p className="text-[16px] font-bold text-[#103b34]">
                    {row.title}
                  </p>
                  <p className="truncate text-[12px] text-[#49645b]">
                    {row.caption}
                  </p>
                </div>
                <PatientSwitch
                  checked={permissions[row.key]}
                  onChange={() => togglePermission(row.key)}
                  label={t("patient.share.shareSwitchAria", {
                    section: row.title,
                  })}
                />
              </div>
            ))}

            {/* Private notes locked excluded row matching SH1 State=Locked (1:1658) */}
            <div className="flex min-h-[72px] items-center justify-between gap-2 rounded-[18px] border border-[#d5e5dc] bg-[#e3f3e9] px-4 py-2">
              <div>
                <p className="text-[16px] font-bold text-[#103b34]">
                  {t("common.sections.privateNotes")}
                </p>
                <p className="text-[12px] text-[#49645b]">
                  {t("patient.share.privateNotesNeverShared")}
                </p>
              </div>
              <span className="shrink-0 text-[12px] font-medium text-[#49645b]">
                {t("patient.share.lockedLabel")}
              </span>
            </div>
          </div>

          <p className="pt-2 text-[16px] font-bold text-[#103b34]">
            {t("patient.share.durationQuestion")}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            {DURATIONS.map((duration) => {
              const selected = shareDuration === duration.value;
              return (
                <button
                  key={duration.value}
                  type="button"
                  onClick={() => setShareDuration(duration.value)}
                  className={`min-h-[48px] rounded-[18px] border px-2 py-2 text-[13px] leading-snug transition-colors ${
                    selected
                      ? "border-[#136957] bg-[#e3f3e9] font-semibold text-[#065f46]"
                      : "border-[#d5e5dc] bg-white text-[#065f46] hover:bg-[#f6f9f4]"
                  }`}
                >
                  {t(duration.labelKey)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5 pt-2 pb-1">
          <button
            type="button"
            disabled={sharingLoading}
            onClick={() => void handleOpenPreview()}
            className="min-h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white px-4 py-2 font-bold text-[15px] text-[#136957] hover:bg-[#f6f9f4] disabled:opacity-70"
          >
            {sharingLoading ? t("common.loading") : t("patient.share.previewBtn")}
          </button>
          <button
            type="button"
            disabled={passLoading}
            onClick={() => void handleCreatePass()}
            className="min-h-[52px] w-full rounded-[14px] bg-[#084a40] px-4 py-2 font-bold text-[15px] text-white hover:bg-[#136957] disabled:opacity-70"
          >
            {passLoading ? t("common.loading") : `${t("patient.share.createPassBtn")} →`}
          </button>
        </div>
      </div>
    </PatientPhoneShell>
  );
}

/* 8. Temporary QR Sharing (SH4 · Visit Pass Active 1:409 & SH4A · Full Screen QR 1:1819) */
export function VisitPassPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
    authMode,
    visitCode,
    secondsLeft,
    permissions,
    sharingActive,
    sharingEndedAt,
    refreshVisitCode,
    stopSharingNow,
    activateVisitPass,
    sharingHistory,
    visitPassQr,
    sharingState,
    sharingError,
    passLoading,
  } = usePatientWorkflow();

  const [fullScreen, setFullScreen] = useState(false);
  const [confirmStopOpen, setConfirmStopOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [copied, setCopied] = useState(false);

  const sharedCount = Object.values(permissions).filter(Boolean).length;
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  const qrSrc = visitPassQr?.qrDataUrl || visitPassQrSvgFallback;

  const handleCopyToken = async () => {
    if (!visitPassQr?.token) return;
    try {
      await navigator.clipboard.writeText(visitPassQr.qrPayload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  if (fullScreen) {
    return (
      <PatientPhoneShell bgClass="bg-white" onBack={() => setFullScreen(false)}>
        <div className="flex min-h-[calc(100vh-140px)] sm:min-h-[680px] flex-col justify-between pt-4">
          <div className="text-center">
            <h1 className="text-[25px] font-bold text-[#103b34] text-left">
              {t("patient.visitPass.title")}
            </h1>
            <img
              src={qrSrc}
              alt={t("patient.visitPass.qrAlt", { code: visitCode })}
              className="mx-auto mt-8 h-[280px] w-[280px] object-contain"
            />
            <p className="mt-6 text-[25px] font-bold text-[#103b34] text-left">
              {visitCode}
            </p>
            <p className="mt-1 text-[14px] text-[#49645b] text-left">
              {t("patient.visitPass.fullScreenBrightnessNote")}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFullScreen(false)}
            className="min-h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white px-4 py-2 font-bold text-[16px] text-[#136957]"
          >
            {t("common.close")}
          </button>
        </div>
      </PatientPhoneShell>
    );
  }

  return (
    <PatientPhoneShell onBack={() => navigate("/patient/share")}>
      <div className="space-y-[12px] pt-2 pb-4">
        {/* Status chip */}
        <div
          className={`flex min-h-[52px] items-center gap-2.5 rounded-[12px] border px-3 py-2 text-[12px] text-[#103b34] ${
            sharingActive
              ? "border-[#d5e5dc] bg-[#e3f3e9]"
              : "border-[#d8b86f] bg-[#fff5db]"
          }`}
        >
          <span className={sharingActive ? "text-[#136957]" : "text-[#8a6116]"}>●</span>
          <span>
            {sharingActive
              ? sharingState?.visitPass.redeemedAt
                ? t("patient.visitPass.qrRedeemedNotice")
                : t("patient.visitPass.statusActive")
              : sharingEndedAt
                ? t("patient.visitPass.statusStoppedAt", {
                    time: sharingEndedAt,
                  })
                : t("patient.visitPass.statusReady")}
          </span>
        </div>

        {sharingError && (
          <div className="rounded-[12px] border border-[#b93d3e] bg-[#fff3f2] p-3 text-[12px] text-[#b93d3e]">
            {sharingError}
          </div>
        )}

        {authMode === "guest" && (
          <div className="rounded-[12px] border border-[#d5e5dc] bg-[#f6f9f4] p-3 text-[12px] text-[#49645b]">
            {t("patient.visitPass.noAppointmentNotice")}
          </div>
        )}

        <div>
          <h1 className="text-[25px] font-bold leading-[32px] text-[#103b34]">
            {t("patient.visitPass.title")}
          </h1>
          <p className="mt-1 text-[14px] text-[#49645b]">
            {t("patient.visitPass.subtitle")}
          </p>
        </div>

        {/* White QR card */}
        <div className="flex flex-col items-center justify-center rounded-[18px] border border-[#d5e5dc] bg-white py-3 px-3">
          <img
            src={qrSrc}
            alt={t("patient.visitPass.qrAlt", { code: visitCode })}
            className={`h-[190px] w-[190px] object-contain ${
              !sharingActive && sharingEndedAt ? "opacity-35" : ""
            }`}
          />
          <p className="mt-1 text-[20px] font-bold text-[#103b34]">{visitCode}</p>
          {visitPassQr && sharingActive && (
            <div className="mt-2 w-full rounded-[12px] bg-[#f6f9f4] p-2.5 text-center space-y-1.5">
              <p className="text-[11px] text-[#49645b]">
                {t("patient.visitPass.tokenShortHint")}
              </p>
              <p className="break-all font-mono text-[11px] font-bold text-[#103b34]">
                {visitPassQr.qrPayload}
              </p>
              <button
                type="button"
                onClick={() => void handleCopyToken()}
                className="rounded-[10px] border border-[#c6d9ce] bg-white px-3 py-1 text-[12px] font-bold text-[#136957]"
              >
                {copied
                  ? t("patient.visitPass.tokenCopiedLabel")
                  : t("patient.visitPass.tokenCopyBtn")}
              </button>
            </div>
          )}
        </div>

        {/* Time left & Sharing InfoTiles */}
        <div className="grid grid-cols-2 gap-3">
          <div className="min-h-[72px] rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2">
            <p className="text-[12px] text-[#49645b]">
              {t("patient.visitPass.timeLeftLabel")}
            </p>
            <p className="mt-1 text-[20px] font-bold text-[#103b34]">
              {sharingActive ? formattedTime : "00:00"}
            </p>
          </div>
          <div className="min-h-[72px] rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2">
            <p className="text-[12px] text-[#49645b]">
              {t("patient.visitPass.sharingLabel")}
            </p>
            <p className="mt-1 text-[18px] font-bold text-[#103b34] leading-snug">
              {t("patient.visitPass.sectionsCount", { count: sharedCount })}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={passLoading}
            onClick={() => void refreshVisitCode()}
            className="min-h-[52px] rounded-[14px] border border-[#c6d9ce] bg-white px-2.5 py-2 font-bold text-[14px] leading-snug text-[#136957] hover:bg-[#f6f9f4] disabled:opacity-70"
          >
            {t("patient.visitPass.refreshCode")}
          </button>
          <button
            type="button"
            onClick={() => setFullScreen(true)}
            className="min-h-[52px] rounded-[14px] border border-[#c6d9ce] bg-white px-2.5 py-2 font-bold text-[14px] leading-snug text-[#136957] hover:bg-[#f6f9f4]"
          >
            {t("patient.visitPass.fullScreen")}
          </button>
        </div>

        <button
          type="button"
          onClick={async () => {
            if (!sharingActive) {
              const ok = await activateVisitPass();
              if (!ok) return;
            }
            navigate("/patient/consultation");
          }}
          className="min-h-[52px] w-full rounded-[14px] bg-[#084a40] px-4 py-2 font-bold text-[15px] text-white hover:bg-[#136957]"
        >
          {t("patient.visitPass.arrivedClinicBtn")}
        </button>

        {sharingActive ? (
          <button
            type="button"
            disabled={passLoading}
            onClick={() => setConfirmStopOpen(true)}
            className="min-h-[52px] w-full rounded-[14px] border border-[#b93d3e] bg-[#fff3f2] px-4 py-2 font-bold text-[15px] text-[#b93d3e]"
          >
            {t("patient.visitPass.stopSharingBtn")}
          </button>
        ) : (
          <button
            type="button"
            disabled={passLoading}
            onClick={() => void activateVisitPass()}
            className="min-h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white px-4 py-2 font-bold text-[15px] text-[#136957] disabled:opacity-70"
          >
            {passLoading ? t("common.loading") : t("patient.visitPass.startAgainBtn")}
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowHistory(!showHistory)}
          className="min-h-[44px] w-full py-2 text-center font-bold text-[15px] text-[#103b34] hover:underline"
        >
          {showHistory
            ? t("patient.visitPass.hideHistoryBtn")
            : t("patient.visitPass.showHistoryBtn")}
        </button>

        {showHistory && (
          <div className="space-y-2 rounded-[16px] border border-[#d5e5dc] bg-white p-3.5">
            {sharingHistory.map((item) => (
              <div
                key={item.id}
                className="border-b border-[#eaf0ec] pb-2 last:border-0 last:pb-0"
              >
                <div className="flex justify-between text-[13px] font-bold text-[#103b34]">
                  <span>{item.action}</span>
                  <span className="text-[#49645b] font-normal">{item.time}</span>
                </div>
                <p className="text-[12px] text-[#49645b]">{item.detail}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {confirmStopOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#103b34]/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[360px] rounded-[20px] border border-[#d5e5dc] bg-white p-5 space-y-3 shadow-2xl">
            <h2 className="text-[20px] font-bold text-[#103b34]">
              {t("patient.visitPass.stopDialogTitle")}
            </h2>
            <p className="text-[14px] text-[#49645b]">
              {t("patient.visitPass.stopDialogBody")}
            </p>
            <button
              type="button"
              disabled={passLoading}
              onClick={async () => {
                await stopSharingNow();
                setConfirmStopOpen(false);
              }}
              className="min-h-[48px] w-full rounded-[14px] bg-[#b93d3e] px-4 py-2 font-bold text-[15px] text-white disabled:opacity-70"
            >
              {t("patient.visitPass.stopDialogConfirm")}
            </button>
            <button
              type="button"
              onClick={() => setConfirmStopOpen(false)}
              className="min-h-[48px] w-full rounded-[14px] border border-[#c6d9ce] bg-white px-4 py-2 font-bold text-[15px] text-[#136957]"
            >
              {t("patient.visitPass.stopDialogKeep")}
            </button>
          </div>
        </div>
      )}
    </PatientPhoneShell>
  );
}
