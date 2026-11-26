import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  PatientPhoneShell,
  PatientSwitch,
} from "../../components/patient/PatientChrome";
import {
  usePatientWorkflow,
  type PatientLanguage,
} from "../../context/PatientWorkflowContext";

const GREETING_EYEBROW: Record<PatientLanguage, string> = {
  English: "GOOD MORNING",
  Sinhala: "සුබ උදෑසනක් · GOOD MORNING",
  Tamil: "காலை வணக்கம் · GOOD MORNING",
};

/* 5. Patient Dashboard (04 · Dashboard 1:859 & 04E · Guest Dashboard 1:1147) */
export function PatientDashboardPage() {
  const navigate = useNavigate();
  const {
    language,
    authMode,
    accountName,
    disguiseEnabled,
    setDisguiseEnabled,
    visitCode,
    sharingActive,
    sharingEndedAt,
    permissions,
    sharingHistory,
  } = usePatientWorkflow();

  const [showPastVisits, setShowPastVisits] = useState(false);

  const sharedCount = Object.values(permissions).filter(Boolean).length;
  const isGuest = authMode === "guest";
  const displayName = isGuest ? "guest" : accountName || "Anjali";

  return (
    <PatientPhoneShell showBottomNav hideBackHome>
      <div className="space-y-[16px] pt-2">
        <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
          {GREETING_EYEBROW[language]}
        </p>

        <h1 className="text-[34px] font-bold leading-[39px] tracking-[-0.8px] text-[#103b34]">
          Hello, {displayName}.
        </h1>

        {/* Status chip matching 04 / 04E */}
        {isGuest ? (
          <div className="flex h-[48px] items-center gap-2.5 rounded-[12px] border border-[#d5e5dc] bg-[#e3f3e9] px-3 text-[12px] text-[#103b34]">
            <span className="text-[#49645b]">●</span>
            <span>Guest mode · saved on this phone only</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setDisguiseEnabled(!disguiseEnabled)}
            className={`flex h-[48px] w-full items-center gap-2.5 rounded-[12px] border px-3 text-left text-[12px] text-[#103b34] transition-colors ${
              disguiseEnabled
                ? "border-[#d5e5dc] bg-[#e3f3e9]"
                : "border-[#d8b86f] bg-[#fcfdf9]"
            }`}
          >
            <span className={disguiseEnabled ? "text-[#136957]" : "text-[#49645b]"}>
              ●
            </span>
            <span>
              {disguiseEnabled
                ? "Private on this phone · Notes disguise on"
                : "Disguise is off · Turn on"}
            </span>
          </button>
        )}

        {/* Dark Emerald NEXT VISIT Card */}
        <section className="rounded-[18px] bg-[#103d34] p-[16px] text-white">
          <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#e3f3e9]">
            NEXT VISIT
          </p>
          <p className="mt-1.5 text-[20px] font-bold leading-[28px]">Dr. Maya Silva</p>
          <p className="text-[14px] leading-[21px] text-white/95">
            Kandy Teaching Clinic
          </p>
          <p className="text-[14px] leading-[21px] text-white/95">
            Tue, 23 Nov · 10:30 AM
          </p>

          <div className="mt-3 grid grid-cols-[1fr_1.15fr] gap-2">
            <div className="rounded-[12px] bg-[#065f46] px-3 py-1.5">
              <p className="text-[12px] leading-[18px] text-white/85">Visit code</p>
              <p className="text-[16px] font-bold">{visitCode}</p>
            </div>
            <div className="rounded-[12px] bg-[#065f46] px-3 py-1.5">
              <p className="text-[12px] leading-[18px] text-white/85">Sharing</p>
              <p className="text-[14px] leading-[21px] truncate">
                {sharingActive
                  ? `Active · ${sharedCount} sections`
                  : sharingEndedAt
                    ? `Ended ${sharingEndedAt}`
                    : "Not shared yet"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(
                isGuest
                  ? "/patient/auth?tab=signup"
                  : sharingActive
                    ? "/patient/visit-pass"
                    : "/patient/share",
              )
            }
            className="mt-3.5 h-[48px] w-full rounded-[16px] bg-white font-bold text-[16px] text-[#103d34] transition-colors hover:bg-[#eaf7f1]"
          >
            {isGuest
              ? "Sign in to link your visit"
              : sharingActive
                ? "Open my visit pass"
                : "Prepare for my visit"}
          </button>
        </section>

        {/* 2x2 Visit Tools */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => navigate("/patient/health-card")}
            className="rounded-[18px] border border-[#d5e5dc] bg-white p-3 text-left transition-colors hover:bg-[#f6f9f4]"
          >
            <span className="text-[20px] font-bold text-[#136957]">✚</span>
            <p className="mt-1 text-[14px] font-medium text-[#103b34]">My Health Card</p>
            <p className="text-[12px] text-[#49645b]">Symptoms and history</p>
          </button>

          <button
            type="button"
            onClick={() => navigate("/patient/share")}
            className="rounded-[18px] border border-[#d5e5dc] bg-white p-3 text-left transition-colors hover:bg-[#f6f9f4]"
          >
            <span className="text-[20px] font-bold text-[#136957]">↗</span>
            <p className="mt-1 text-[14px] font-medium text-[#103b34]">
              Share with doctor
            </p>
            <p className="text-[12px] text-[#49645b]">You choose what</p>
          </button>

          <button
            type="button"
            onClick={() => setShowPastVisits(!showPastVisits)}
            className="rounded-[18px] border border-[#d5e5dc] bg-white p-3 text-left transition-colors hover:bg-[#f6f9f4]"
          >
            <span className="text-[20px] font-bold text-[#136957]">◷</span>
            <p className="mt-1 text-[14px] font-medium text-[#103b34]">Past visits</p>
            <p className="text-[12px] text-[#49645b]">Summaries and ledger</p>
          </button>

          <button
            type="button"
            onClick={() => navigate("/patient/private-moment")}
            className="rounded-[18px] border border-[#d5e5dc] bg-white p-3 text-left transition-colors hover:bg-[#f6f9f4]"
          >
            <span className="text-[20px] font-bold text-[#136957]">✋</span>
            <p className="mt-1 text-[14px] font-medium text-[#103b34]">Private Moment</p>
            <p className="text-[12px] text-[#49645b]">Speak alone safely</p>
          </button>
        </div>

        {/* Consultation quick entry */}
        <button
          type="button"
          onClick={() => navigate("/patient/consultation")}
          className="flex h-[52px] w-full items-center justify-between rounded-[18px] border border-[#d5e5dc] bg-white px-4 text-left hover:bg-[#f6f9f4]"
        >
          <div className="flex items-center gap-3">
            <span className="font-bold text-[18px] text-[#136957]">💬</span>
            <span className="text-[14px] font-medium text-[#103b34]">
              In-clinic communication &amp; checks
            </span>
          </div>
          <span className="text-[12px] font-bold text-[#136957]">Open ›</span>
        </button>

        {showPastVisits && (
          <div className="rounded-[18px] border border-[#d5e5dc] bg-white p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
                PAST VISITS &amp; LEDGER (DEMO)
              </p>
              <button
                type="button"
                onClick={() => navigate("/patient/care-summary")}
                className="text-[12px] font-bold text-[#136957] hover:underline"
              >
                Open Care Summary →
              </button>
            </div>
            {sharingHistory.slice(0, 3).map((entry) => (
              <div
                key={entry.id}
                className="rounded-[12px] bg-[#f6f9f4] px-3 py-2 text-[12px]"
              >
                <div className="flex justify-between font-semibold text-[#103b34]">
                  <span>{entry.action}</span>
                  <span>{entry.time}</span>
                </div>
                <p className="text-[#49645b] mt-0.5">{entry.detail}</p>
              </div>
            ))}
          </div>
        )}

        {isGuest && (
          <div className="rounded-[18px] bg-[#e3f3e9] p-4 space-y-3">
            <p className="text-[14px] leading-[21px] text-[#103b34]">
              You are using HerVoice as a guest. Create an account to share with a doctor.
            </p>
            <button
              type="button"
              onClick={() => navigate("/patient/auth?tab=signup")}
              className="h-[48px] w-full rounded-[14px] bg-[#084a40] font-bold text-[15px] text-white"
            >
              Create account
            </button>
          </div>
        )}
      </div>
    </PatientPhoneShell>
  );
}

/* 6. Private Health Card (HC1 · Health Card, 1:365) */
type EditSection = "basics" | "symptoms" | "medicines" | "history" | "privateNotes" | null;

export function HealthCardPage() {
  const navigate = useNavigate();
  const {
    healthCard,
    updateBasics,
    addSymptom,
    removeSymptom,
    addMedicine,
    removeMedicine,
    addAllergy,
    removeAllergy,
    updateHistoryNote,
    updatePrivateNotes,
  } = usePatientWorkflow();

  const [editing, setEditing] = useState<EditSection>(null);
  const [symArea, setSymArea] = useState("Lower belly discomfort");
  const [symStrength, setSymStrength] = useState("2 of 4");
  const [symDuration, setSymDuration] = useState("Today");
  const [symPrivate, setSymPrivate] = useState(false);

  const [medName, setMedName] = useState("");
  const [medSched, setMedSched] = useState("After meals");
  const [allergyInput, setAllergyInput] = useState("");

  const readyCount = [
    Boolean(healthCard.fullName.trim()),
    healthCard.symptoms.length > 0,
    healthCard.medicines.length > 0 || healthCard.allergies.length > 0,
    Boolean(healthCard.historyNote.trim()),
    Boolean(healthCard.privateNotes.trim()),
  ].filter(Boolean).length;

  const progressDash = `${Math.round((readyCount / 5) * 176)} 176`;

  return (
    <PatientPhoneShell
      showBottomNav
      onBack={() => (editing ? setEditing(null) : navigate("/patient/dashboard"))}
    >
      {!editing ? (
        <div className="space-y-[14px] pt-2 pb-2">
          <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#065f46]">
            YOUR HEALTH CARD
          </p>
          <h1 className="text-[25px] font-bold leading-[32px] text-[#103b34]">
            Tell your doctor in your own way
          </h1>

          {/* Progress card matching HC1 (1:371) */}
          <div className="flex h-[96px] items-center gap-4 rounded-[18px] bg-[#e3f3e9] px-4">
            <div className="relative flex h-[64px] w-[64px] shrink-0 items-center justify-center">
              <svg className="h-[64px] w-[64px] -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  fill="none"
                  stroke="#cfe4d8"
                  strokeWidth="5"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  fill="none"
                  stroke="#065f46"
                  strokeWidth="5"
                  strokeDasharray={progressDash}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-[16px] font-bold text-[#065f46]">
                {readyCount}/5
              </span>
            </div>
            <div>
              <p className="text-[16px] font-bold text-[#065f46]">
                {readyCount} of 5 sections ready
              </p>
              <p className="mt-0.5 text-[14px] text-[#49645b]">
                You choose what to share later.
              </p>
            </div>
          </div>

          {/* 5 Section Cards */}
          <div className="space-y-2.5">
            {[
              {
                key: "basics" as const,
                title: "Basics",
                subtitle:
                  healthCard.fullName
                    ? `${healthCard.fullName.split(" ")[0]} · ${healthCard.age} · ${healthCard.city}`
                    : "Tap to add basics",
                pill: healthCard.fullName ? "Done" : "To do",
                pillClass: healthCard.fullName
                  ? "bg-[#e3f3e9] text-[#065f46]"
                  : "bg-[#d8b86f] text-[#065f46]",
              },
              {
                key: "symptoms" as const,
                title: "Symptoms",
                subtitle:
                  healthCard.symptoms.length > 0
                    ? `${healthCard.symptoms[0].area} (${healthCard.symptoms.length})`
                    : "No symptoms yet",
                pill: healthCard.symptoms.length > 0 ? "Done" : "To do",
                pillClass:
                  healthCard.symptoms.length > 0
                    ? "bg-[#e3f3e9] text-[#065f46]"
                    : "bg-[#d8b86f] text-[#065f46]",
              },
              {
                key: "medicines" as const,
                title: "Medicines and allergies",
                subtitle:
                  healthCard.medicines.length > 0 || healthCard.allergies.length > 0
                    ? `${healthCard.medicines.length} medicines · ${healthCard.allergies.length} allergies`
                    : "Medicines and allergies",
                pill:
                  healthCard.medicines.length > 0 || healthCard.allergies.length > 0
                    ? "Done"
                    : "To do",
                pillClass:
                  healthCard.medicines.length > 0 || healthCard.allergies.length > 0
                    ? "bg-[#e3f3e9] text-[#065f46]"
                    : "bg-[#d8b86f] text-[#065f46]",
              },
              {
                key: "history" as const,
                title: "Medical history",
                subtitle: healthCard.historyNote || "Hearing and past conditions",
                pill: healthCard.historyNote ? "Done" : "To do",
                pillClass: healthCard.historyNote
                  ? "bg-[#e3f3e9] text-[#065f46]"
                  : "bg-[#d8b86f] text-[#065f46]",
              },
              {
                key: "privateNotes" as const,
                title: "Private notes",
                subtitle: "Never shared with your doctor",
                pill: "Locked",
                pillClass: "bg-[#d5e5dc] text-[#065f46]",
              },
            ].map((row) => (
              <button
                key={row.key}
                type="button"
                onClick={() => setEditing(row.key)}
                className="flex min-h-[64px] w-full items-center justify-between rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2 text-left transition-colors hover:bg-[#f6f9f4]"
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <span className="text-[20px] font-bold text-[#136957]">✚</span>
                  <div className="min-w-0">
                    <p className="text-[16px] font-bold text-[#103b34]">{row.title}</p>
                    <p className="truncate text-[12px] text-[#49645b]">{row.subtitle}</p>
                  </div>
                </div>
                <span
                  className={`inline-flex h-[28px] min-w-[64px] shrink-0 items-center justify-center rounded-[18px] px-2.5 text-[12px] ${row.pillClass}`}
                >
                  {row.pill}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate("/patient/share")}
            className="mt-2 h-[52px] w-full rounded-[14px] bg-[#084a40] font-bold text-[16px] text-white hover:bg-[#136957] transition-colors"
          >
            Review and share
          </button>
        </div>
      ) : (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h1 className="text-[24px] font-bold text-[#103b34]">
              {editing === "basics"
                ? "Basics"
                : editing === "symptoms"
                  ? "Symptoms"
                  : editing === "medicines"
                    ? "Medicines & allergies"
                    : editing === "history"
                      ? "Medical history"
                      : "Private notes (Locked)"}
            </h1>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-[12px] border border-[#c6d9ce] bg-white px-3 py-1.5 text-[13px] font-bold text-[#136957]"
            >
              Done
            </button>
          </div>

          {editing === "basics" && (
            <div className="space-y-3">
              {[
                { label: "Full name", key: "fullName" as const, value: healthCard.fullName },
                { label: "Age", key: "age" as const, value: healthCard.age },
                { label: "City", key: "city" as const, value: healthCard.city },
                { label: "Phone", key: "phone" as const, value: healthCard.phone },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-[13px] font-bold text-[#103b34]">
                    {field.label}
                  </label>
                  <input
                    value={field.value}
                    onChange={(e) => updateBasics({ [field.key]: e.target.value })}
                    className="mt-1 h-[46px] w-full rounded-[12px] border border-[#d5e5dc] bg-white px-3 text-[14px]"
                  />
                </div>
              ))}
            </div>
          )}

          {editing === "symptoms" && (
            <div className="space-y-3">
              {healthCard.symptoms.map((sym) => (
                <div
                  key={sym.id}
                  className="flex items-center justify-between rounded-[14px] border border-[#d5e5dc] bg-white p-3"
                >
                  <div>
                    <p className="font-bold text-[14px] text-[#103b34]">
                      {sym.area}{" "}
                      {sym.isPrivate && (
                        <span className="ml-1 rounded-full bg-[#e3f3e9] px-2 py-0.5 text-[11px] text-[#065f46]">
                          Private · never shared
                        </span>
                      )}
                    </p>
                    <p className="text-[12px] text-[#49645b]">
                      {sym.strength} · {sym.duration}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSymptom(sym.id)}
                    className="text-[12px] font-bold text-[#b93d3e]"
                  >
                    Remove
                  </button>
                </div>
              ))}

              <div className="rounded-[16px] border border-[#d5e5dc] bg-white p-4 space-y-3">
                <p className="font-bold text-[14px] text-[#103b34]">Add a symptom</p>
                <input
                  value={symArea}
                  onChange={(e) => setSymArea(e.target.value)}
                  placeholder="Where does it hurt?"
                  className="h-[44px] w-full rounded-[12px] border border-[#d5e5dc] px-3 text-[14px]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={symStrength}
                    onChange={(e) => setSymStrength(e.target.value)}
                    className="h-[44px] rounded-[12px] border border-[#d5e5dc] px-2.5 text-[13px]"
                  >
                    <option>1 of 4 (Mild)</option>
                    <option>2 of 4</option>
                    <option>3 of 4</option>
                    <option>4 of 4 (Strong)</option>
                  </select>
                  <select
                    value={symDuration}
                    onChange={(e) => setSymDuration(e.target.value)}
                    className="h-[44px] rounded-[12px] border border-[#d5e5dc] px-2.5 text-[13px]"
                  >
                    <option>Today</option>
                    <option>A few days</option>
                    <option>1+ week</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-[13px] text-[#103b34]">
                  <input
                    type="checkbox"
                    checked={symPrivate}
                    onChange={(e) => setSymPrivate(e.target.checked)}
                    className="h-4 w-4 accent-[#065f46]"
                  />
                  <span>Keep this symptom private (excluded from sharing)</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (!symArea.trim()) return;
                    addSymptom({
                      area: symArea.trim(),
                      strength: symStrength,
                      duration: symDuration,
                      isPrivate: symPrivate,
                    });
                    setSymArea("");
                    setSymPrivate(false);
                  }}
                  className="h-[46px] w-full rounded-[12px] bg-[#084a40] font-bold text-[14px] text-white"
                >
                  Save symptom
                </button>
              </div>
            </div>
          )}

          {editing === "medicines" && (
            <div className="space-y-4">
              <div className="rounded-[16px] border border-[#d5e5dc] bg-white p-4 space-y-2.5">
                <p className="font-bold text-[14px] text-[#103b34]">Medicines</p>
                {healthCard.medicines.map((med) => (
                  <div
                    key={med.id}
                    className="flex justify-between items-center text-[13px] bg-[#f6f9f4] rounded-[10px] px-3 py-2"
                  >
                    <span>
                      <strong>{med.name}</strong> · {med.schedule}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeMedicine(med.id)}
                      className="font-bold text-[#b93d3e]"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    value={medName}
                    onChange={(e) => setMedName(e.target.value)}
                    placeholder="Medicine name"
                    className="h-[42px] flex-1 rounded-[12px] border border-[#d5e5dc] px-3 text-[13px]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!medName.trim()) return;
                      addMedicine({ name: medName.trim(), schedule: medSched });
                      setMedName("");
                    }}
                    className="h-[42px] rounded-[12px] bg-[#084a40] px-4 font-bold text-[13px] text-white"
                  >
                    Add
                  </button>
                </div>
                <input
                  value={medSched}
                  onChange={(e) => setMedSched(e.target.value)}
                  placeholder="Schedule (e.g., After meals)"
                  className="h-[40px] w-full rounded-[12px] border border-[#d5e5dc] px-3 text-[13px]"
                />
              </div>

              <div className="rounded-[16px] border border-[#d5e5dc] bg-white p-4 space-y-2.5">
                <p className="font-bold text-[14px] text-[#103b34]">Allergies</p>
                <div className="flex flex-wrap gap-2">
                  {healthCard.allergies.map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => removeAllergy(a)}
                      className="rounded-full bg-[#e3f3e9] px-3 py-1 text-[12px] font-semibold text-[#065f46]"
                    >
                      {a} ×
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={allergyInput}
                    onChange={(e) => setAllergyInput(e.target.value)}
                    placeholder="Add allergy"
                    className="h-[42px] flex-1 rounded-[12px] border border-[#d5e5dc] px-3 text-[13px]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addAllergy(allergyInput);
                      setAllergyInput("");
                    }}
                    className="h-[42px] rounded-[12px] bg-[#084a40] px-4 font-bold text-[13px] text-white"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          )}

          {editing === "history" && (
            <div className="space-y-3">
              <label className="block text-[13px] font-bold text-[#103b34]">
                Hearing and past conditions
              </label>
              <textarea
                rows={4}
                value={healthCard.historyNote}
                onChange={(e) => updateHistoryNote(e.target.value)}
                className="w-full rounded-[14px] border border-[#d5e5dc] bg-white p-3 text-[14px]"
              />
            </div>
          )}

          {editing === "privateNotes" && (
            <div className="space-y-3">
              <div className="rounded-[14px] bg-[#e3f3e9] border border-[#d5e5dc] p-3 text-[13px] text-[#065f46] font-medium">
                Locked by default · Private notes are excluded from Visit Pass sharing and never sent to your doctor.
              </div>
              <textarea
                rows={5}
                value={healthCard.privateNotes}
                onChange={(e) => updatePrivateNotes(e.target.value)}
                className="w-full rounded-[14px] border border-[#d5e5dc] bg-white p-3 text-[14px]"
              />
            </div>
          )}
        </div>
      )}
    </PatientPhoneShell>
  );
}

/* Patient Settings tab (04B · Settings) */
export function PatientSettingsPage() {
  const navigate = useNavigate();
  const {
    language,
    disguiseEnabled,
    setDisguiseEnabled,
    largeText,
    highContrast,
    authMode,
    signOutPatient,
    resetPatientDemo,
  } = usePatientWorkflow();

  return (
    <PatientPhoneShell showBottomNav onBack={() => navigate("/patient/dashboard")}>
      <div className="space-y-3 pt-2">
        <h1 className="text-[28px] font-bold text-[#103b34]">Settings</h1>
        <p className="text-[13px] text-[#49645b]">
          Account mode: <span className="font-bold capitalize">{authMode}</span>
        </p>

        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            onClick={() => navigate("/patient/language")}
            className="flex h-[58px] w-full items-center justify-between rounded-[16px] border border-[#d5e5dc] bg-white px-4"
          >
            <span className="font-bold text-[15px] text-[#103b34]">Language</span>
            <span className="text-[14px] font-semibold text-[#136957]">
              {language} ›
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/patient/accessibility")}
            className="flex h-[58px] w-full items-center justify-between rounded-[16px] border border-[#d5e5dc] bg-white px-4"
          >
            <span className="font-bold text-[15px] text-[#103b34]">Accessibility</span>
            <span className="text-[13px] font-semibold text-[#136957]">
              {[largeText && "Large text", highContrast && "High contrast"]
                .filter(Boolean)
                .join(", ") || "Standard"}{" "}
              ›
            </span>
          </button>

          <div className="flex h-[58px] items-center justify-between rounded-[16px] border border-[#d5e5dc] bg-white px-4">
            <span className="font-bold text-[15px] text-[#103b34]">
              Notes phone disguise
            </span>
            <PatientSwitch
              checked={disguiseEnabled}
              onChange={() => setDisguiseEnabled(!disguiseEnabled)}
              label="Notes phone disguise"
            />
          </div>

          <button
            type="button"
            onClick={() => navigate("/patient/visit-complete")}
            className="flex h-[58px] w-full items-center justify-between rounded-[16px] border border-[#d5e5dc] bg-white px-4"
          >
            <span className="font-bold text-[15px] text-[#103b34]">
              Sharing history &amp; delete data
            </span>
            <span className="text-[14px] font-semibold text-[#136957]">Open ›</span>
          </button>

          <button
            type="button"
            onClick={() => {
              resetPatientDemo();
              navigate("/patient");
            }}
            className="flex h-[52px] w-full items-center justify-center rounded-[14px] border border-[#c6d9ce] bg-[#f6f9f4] font-bold text-[14px] text-[#136957]"
          >
            Reset Patient demo workflow
          </button>

          <button
            type="button"
            onClick={() => {
              signOutPatient();
              navigate("/patient/auth?tab=signin");
            }}
            className="flex h-[52px] w-full items-center justify-center rounded-[14px] border border-[#b93d3e] bg-white font-bold text-[15px] text-[#b93d3e]"
          >
            Sign out
          </button>
        </div>
      </div>
    </PatientPhoneShell>
  );
}
