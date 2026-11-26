import { useState } from "react";
import { useNavigate } from "react-router-dom";
import visitPassQr from "../../assets/figma/patient/visit-pass-qr.svg";
import {
  PatientPhoneShell,
  PatientSwitch,
} from "../../components/patient/PatientChrome";
import {
  usePatientWorkflow,
  type ShareDuration,
  type SharePermissions,
} from "../../context/PatientWorkflowContext";

const DURATIONS: ShareDuration[] = [
  "30 min",
  "1 hour",
  "2 hours",
  "Until visit ends",
];

/* 7. Information Sharing Permissions (SH1 · Share With Doctor 1:385 & SH2 · Doctor Preview 1:1740) */
export function SharePermissionsPage() {
  const navigate = useNavigate();
  const {
    healthCard,
    permissions,
    togglePermission,
    shareDuration,
    setShareDuration,
    activateVisitPass,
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
      title: "Basics",
      caption: healthCard.fullName
        ? `${healthCard.fullName} · ${healthCard.age} · ${healthCard.city}`
        : "Name, age, contact",
    },
    {
      key: "symptoms",
      title: "Symptoms",
      caption:
        visibleSymptoms.length > 0
          ? `${visibleSymptoms[0].area} · ${visibleSymptoms[0].strength} · ${visibleSymptoms[0].duration}`
          : "Nothing added yet",
    },
    {
      key: "medicines",
      title: "Medicines and allergies",
      caption:
        healthCard.medicines.length > 0 || healthCard.allergies.length > 0
          ? `${healthCard.medicines.length} medicines · ${healthCard.allergies.length} allergies`
          : "Nothing added yet",
    },
    {
      key: "history",
      title: "Medical history",
      caption: healthCard.historyNote || "Hearing and past conditions",
    },
  ];

  const excludedLabels = [
    !permissions.basics && "Basics",
    !permissions.symptoms && "Symptoms",
    !permissions.medicines && "Medicines and allergies",
    !permissions.history && "Medical history",
    "Private notes",
  ].filter(Boolean) as string[];

  const handleCreatePass = () => {
    activateVisitPass();
    navigate("/patient/visit-pass");
  };

  if (previewMode) {
    return (
      <PatientPhoneShell onBack={() => setPreviewMode(false)}>
        <div className="flex min-h-[calc(100vh-140px)] sm:min-h-[700px] flex-col justify-between pt-2">
          <div className="space-y-3">
            <h1 className="text-[25px] font-bold leading-[32px] text-[#103b34]">
              This is what Dr. Silva will see
            </h1>
            <p className="text-[14px] text-[#49645b]">
              Only your selected information is included.
            </p>

            <div className="space-y-2.5 pt-2">
              {permissionRows
                .filter((r) => permissions[r.key])
                .map((row) => (
                  <div
                    key={row.key}
                    className="flex min-h-[64px] items-center justify-between rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <span className="text-[20px] font-bold text-[#136957]">✚</span>
                      <div className="min-w-0">
                        <p className="text-[16px] font-bold text-[#103b34]">{row.title}</p>
                        <p className="truncate text-[12px] text-[#49645b]">{row.caption}</p>
                      </div>
                    </div>
                    <span className="inline-flex h-[28px] min-w-[64px] shrink-0 items-center justify-center rounded-[18px] bg-[#e3f3e9] text-[12px] text-[#065f46]">
                      Done
                    </span>
                  </div>
                ))}
            </div>

            <div className="rounded-[14px] bg-[#f6f9f4] border border-[#d5e5dc] p-3.5 text-[14px] text-[#49645b]">
              Not shared: {excludedLabels.join(", ")}
            </div>

            <p className="text-[14px] leading-[21px] text-[#49645b]">
              Private symptoms are never included, even when Symptoms is on.
            </p>
          </div>

          <div className="space-y-2.5 pt-6">
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className="h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[16px] text-[#136957]"
            >
              Back to choices
            </button>
            <button
              type="button"
              onClick={handleCreatePass}
              className="h-[52px] w-full rounded-[14px] bg-[#084a40] font-bold text-[16px] text-white"
            >
              Looks good, continue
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
            SHARE WITH YOUR DOCTOR
          </p>
          <h1 className="text-[25px] font-bold leading-[32px] text-[#103b34]">
            Choose what Dr. Silva can see
          </h1>
          <p className="text-[14px] text-[#49645b]">
            You stay in control. Turn anything off.
          </p>

          <div className="space-y-2.5 pt-1">
            {permissionRows.map((row) => (
              <div
                key={row.key}
                className="flex h-[72px] items-center justify-between rounded-[18px] border border-[#d5e5dc] bg-white px-4"
              >
                <div className="min-w-0 pr-3">
                  <p className="text-[16px] font-bold text-[#103b34]">{row.title}</p>
                  <p className="truncate text-[12px] text-[#49645b]">{row.caption}</p>
                </div>
                <PatientSwitch
                  checked={permissions[row.key]}
                  onChange={() => togglePermission(row.key)}
                  label={`Share ${row.title}`}
                />
              </div>
            ))}

            {/* Private notes locked excluded row matching SH1 State=Locked (1:1658) */}
            <div className="flex h-[72px] items-center justify-between rounded-[18px] border border-[#d5e5dc] bg-[#e3f3e9] px-4">
              <div>
                <p className="text-[16px] font-bold text-[#103b34]">Private notes</p>
                <p className="text-[12px] text-[#49645b]">Never shared</p>
              </div>
              <span className="text-[12px] font-medium text-[#49645b]">Locked</span>
            </div>
          </div>

          <p className="pt-2 text-[16px] font-bold text-[#103b34]">
            How long can the doctor see it?
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            {DURATIONS.map((duration) => {
              const selected = shareDuration === duration;
              return (
                <button
                  key={duration}
                  type="button"
                  onClick={() => setShareDuration(duration)}
                  className={`h-[48px] rounded-[18px] border text-[14px] transition-colors ${
                    selected
                      ? "border-[#136957] bg-[#e3f3e9] font-semibold text-[#065f46]"
                      : "border-[#d5e5dc] bg-white text-[#065f46] hover:bg-[#f6f9f4]"
                  }`}
                >
                  {duration}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5 pt-2 pb-1">
          <button
            type="button"
            onClick={() => setPreviewMode(true)}
            className="h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[16px] text-[#136957] hover:bg-[#f6f9f4]"
          >
            Preview what the doctor sees
          </button>
          <button
            type="button"
            onClick={handleCreatePass}
            className="h-[52px] w-full rounded-[14px] bg-[#084a40] font-bold text-[16px] text-white hover:bg-[#136957]"
          >
            Create visit pass →
          </button>
        </div>
      </div>
    </PatientPhoneShell>
  );
}

/* 8. Temporary QR Sharing (SH4 · Visit Pass Active 1:409 & SH4A · Full Screen QR 1:1819) */
export function VisitPassPage() {
  const navigate = useNavigate();
  const {
    visitCode,
    secondsLeft,
    permissions,
    sharingActive,
    sharingEndedAt,
    refreshVisitCode,
    stopSharingNow,
    activateVisitPass,
    sharingHistory,
  } = usePatientWorkflow();

  const [fullScreen, setFullScreen] = useState(false);
  const [confirmStopOpen, setConfirmStopOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const sharedCount = Object.values(permissions).filter(Boolean).length;
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  if (fullScreen) {
    return (
      <PatientPhoneShell bgClass="bg-white" onBack={() => setFullScreen(false)}>
        <div className="flex min-h-[calc(100vh-140px)] sm:min-h-[680px] flex-col justify-between pt-4">
          <div className="text-center">
            <h1 className="text-[25px] font-bold text-[#103b34] text-left">
              Your visit pass
            </h1>
            <img
              src={visitPassQr}
              alt={`Simulated Visit Pass QR for ${visitCode}`}
              className="mx-auto mt-8 h-[280px] w-[280px] object-contain"
            />
            <p className="mt-6 text-[25px] font-bold text-[#103b34] text-left">
              {visitCode}
            </p>
            <p className="mt-1 text-[14px] text-[#49645b] text-left">
              Brightness is at maximum · Simulated QR preview (no live encryption)
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFullScreen(false)}
            className="h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[16px] text-[#136957]"
          >
            Close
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
          className={`flex min-h-[52px] items-center gap-2.5 rounded-[12px] border px-3 text-[12px] text-[#103b34] ${
            sharingActive
              ? "border-[#d5e5dc] bg-[#e3f3e9]"
              : "border-[#d8b86f] bg-[#fff5db]"
          }`}
        >
          <span className={sharingActive ? "text-[#136957]" : "text-[#8a6116]"}>●</span>
          <span>
            {sharingActive
              ? "Sharing active · Not opened yet (Simulated QR)"
              : sharingEndedAt
                ? `Sharing stopped at ${sharingEndedAt} · Doctor can no longer view`
                : "Visit pass ready to activate (Simulated QR)"}
          </span>
        </div>

        <div>
          <h1 className="text-[25px] font-bold leading-[32px] text-[#103b34]">
            Your visit pass
          </h1>
          <p className="mt-1 text-[14px] text-[#49645b]">
            Show this to the clinic. Only Dr. Silva can open it.
          </p>
        </div>

        {/* White QR card */}
        <div className="flex flex-col items-center justify-center rounded-[18px] border border-[#d5e5dc] bg-white py-3">
          <img
            src={visitPassQr}
            alt={`Simulated Visit Pass QR for ${visitCode}`}
            className={`h-[190px] w-[190px] object-contain ${
              !sharingActive && sharingEndedAt ? "opacity-35" : ""
            }`}
          />
          <p className="mt-1 text-[20px] font-bold text-[#103b34]">{visitCode}</p>
        </div>

        {/* Time left & Sharing InfoTiles */}
        <div className="grid grid-cols-2 gap-3">
          <div className="h-[72px] rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2">
            <p className="text-[12px] text-[#49645b]">Time left</p>
            <p className="mt-1 text-[20px] font-bold text-[#103b34]">
              {sharingActive ? formattedTime : "00:00"}
            </p>
          </div>
          <div className="h-[72px] rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2">
            <p className="text-[12px] text-[#49645b]">Sharing</p>
            <p className="mt-1 text-[20px] font-bold text-[#103b34]">
              {sharedCount} section{sharedCount === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={refreshVisitCode}
            className="h-[52px] rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[15px] text-[#136957] hover:bg-[#f6f9f4]"
          >
            Refresh code
          </button>
          <button
            type="button"
            onClick={() => setFullScreen(true)}
            className="h-[52px] rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[15px] text-[#136957] hover:bg-[#f6f9f4]"
          >
            Full screen
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!sharingActive) activateVisitPass();
            navigate("/patient/consultation");
          }}
          className="h-[52px] w-full rounded-[14px] bg-[#084a40] font-bold text-[16px] text-white hover:bg-[#136957]"
        >
          I have arrived at the clinic
        </button>

        {sharingActive ? (
          <button
            type="button"
            onClick={() => setConfirmStopOpen(true)}
            className="h-[52px] w-full rounded-[14px] border border-[#b93d3e] bg-[#fff3f2] font-bold text-[16px] text-[#b93d3e]"
          >
            Stop sharing now
          </button>
        ) : (
          <button
            type="button"
            onClick={activateVisitPass}
            className="h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[15px] text-[#136957]"
          >
            Start sharing pass again
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowHistory(!showHistory)}
          className="h-[44px] w-full text-center font-bold text-[16px] text-[#103b34] hover:underline"
        >
          {showHistory ? "Hide sharing history" : "Sharing history"}
        </button>

        {showHistory && (
          <div className="space-y-2 rounded-[16px] border border-[#d5e5dc] bg-white p-3.5">
            {sharingHistory.map((item) => (
              <div key={item.id} className="border-b border-[#eaf0ec] pb-2 last:border-0 last:pb-0">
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
            <h2 className="text-[20px] font-bold text-[#103b34]">Stop sharing now?</h2>
            <p className="text-[14px] text-[#49645b]">
              Dr. Silva will no longer be able to view your shared card in this demo session.
            </p>
            <button
              type="button"
              onClick={() => {
                stopSharingNow();
                setConfirmStopOpen(false);
              }}
              className="h-[48px] w-full rounded-[14px] bg-[#b93d3e] font-bold text-[15px] text-white"
            >
              Yes, stop sharing
            </button>
            <button
              type="button"
              onClick={() => setConfirmStopOpen(false)}
              className="h-[48px] w-full rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[15px] text-[#136957]"
            >
              Keep sharing
            </button>
          </div>
        </div>
      )}
    </PatientPhoneShell>
  );
}
