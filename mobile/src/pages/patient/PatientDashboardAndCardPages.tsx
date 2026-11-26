import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  PatientPhoneShell,
  PatientSwitch,
} from "../../components/patient/PatientChrome";
import { useAuth } from "../../context/AuthContext";
import { usePatientWorkflow } from "../../context/PatientWorkflowContext";
import { patientLangToUi } from "@hervoice/shared";

/* 5. Patient Dashboard (04 · Dashboard 1:859 & 04E · Guest Dashboard 1:1147) */
export function PatientDashboardPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
    authMode,
    accountName,
    disguiseEnabled,
    setDisguiseEnabled,
    visitCode,
    sharingActive,
    sharingEndedAt,
    permissions,
    sharingHistory,
    activeAppointment,
  } = usePatientWorkflow();

  const [showPastVisits, setShowPastVisits] = useState(false);

  const sharedCount = Object.values(permissions).filter(Boolean).length;
  const isGuest = authMode === "guest";
  const displayName = isGuest
    ? t("patient.dashboard.guestName")
    : accountName || "Anjali";

  const doctorNameLabel =
    !isGuest && activeAppointment
      ? activeAppointment.doctor.fullName
      : t("patient.dashboard.doctorName");
  const clinicNameLabel =
    !isGuest && activeAppointment
      ? activeAppointment.clinic.name
      : t("patient.dashboard.clinicName");
  const visitTimeLabel =
    !isGuest && activeAppointment
      ? new Date(activeAppointment.scheduledFor).toLocaleString([], {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })
      : t("patient.dashboard.visitTime");

  return (
    <PatientPhoneShell showBottomNav hideBackHome>
      <div className="space-y-[16px] pt-2">
        <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
          {t("patient.dashboard.greetingEyebrow")}
        </p>

        <h1 className="text-[32px] font-bold leading-[1.2] tracking-[-0.6px] text-[#103b34]">
          {t("patient.dashboard.hello", { name: displayName })}
        </h1>

        {/* Status chip */}
        {isGuest ? (
          <div className="flex min-h-[48px] items-center gap-2.5 rounded-[12px] border border-[#d5e5dc] bg-[#e3f3e9] px-3 py-2 text-[12px] text-[#103b34]">
            <span className="text-[#49645b] shrink-0">●</span>
            <span>{t("patient.dashboard.guestChip")}</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setDisguiseEnabled(!disguiseEnabled)}
            className={`flex min-h-[48px] w-full items-center gap-2.5 rounded-[12px] border px-3 py-2 text-left text-[12px] text-[#103b34] transition-colors ${
              disguiseEnabled
                ? "border-[#d5e5dc] bg-[#e3f3e9]"
                : "border-[#d8b86f] bg-[#fcfdf9]"
            }`}
          >
            <span
              className={`shrink-0 ${
                disguiseEnabled ? "text-[#136957]" : "text-[#49645b]"
              }`}
            >
              ●
            </span>
            <span>
              {disguiseEnabled
                ? t("patient.dashboard.disguiseOnChip")
                : t("patient.dashboard.disguiseOffChip")}
            </span>
          </button>
        )}

        {/* Dark Emerald NEXT VISIT Card */}
        <section className="rounded-[18px] bg-[#103d34] p-[16px] text-white">
          <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#e3f3e9]">
            {t("patient.dashboard.nextVisitEyebrow")}
          </p>
          <p className="mt-1.5 text-[20px] font-bold leading-[28px]">
            {doctorNameLabel}
          </p>
          <p className="text-[14px] leading-[21px] text-white/95">
            {clinicNameLabel}
          </p>
          <p className="text-[14px] leading-[21px] text-white/95">
            {visitTimeLabel}
          </p>

          <div className="mt-3 grid grid-cols-[1fr_1.15fr] gap-2">
            <div className="rounded-[12px] bg-[#065f46] px-3 py-1.5">
              <p className="text-[12px] leading-[18px] text-white/85">
                {t("patient.dashboard.visitCodeLabel")}
              </p>
              <p className="text-[16px] font-bold">{visitCode}</p>
            </div>
            <div className="rounded-[12px] bg-[#065f46] px-3 py-1.5">
              <p className="text-[12px] leading-[18px] text-white/85">
                {t("patient.dashboard.sharingLabel")}
              </p>
              <p className="text-[13px] leading-[19px] break-words">
                {sharingActive
                  ? t("patient.dashboard.sharingActiveSections", {
                      count: sharedCount,
                    })
                  : sharingEndedAt
                    ? t("patient.dashboard.sharingEndedAt", {
                        time: sharingEndedAt,
                      })
                    : t("patient.dashboard.sharingNotYet")}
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
            className="mt-3.5 min-h-[48px] w-full rounded-[16px] bg-white px-3 py-2 font-bold text-[15px] leading-snug text-[#103d34] transition-colors hover:bg-[#eaf7f1]"
          >
            {isGuest
              ? t("patient.dashboard.signInLinkVisit")
              : sharingActive
                ? t("patient.dashboard.openVisitPass")
                : t("patient.dashboard.prepareVisit")}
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
            <p className="mt-1 text-[14px] font-medium text-[#103b34] leading-snug">
              {t("patient.dashboard.cardHealthTitle")}
            </p>
            <p className="text-[12px] text-[#49645b] leading-snug mt-0.5">
              {t("patient.dashboard.cardHealthSub")}
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate("/patient/share")}
            className="rounded-[18px] border border-[#d5e5dc] bg-white p-3 text-left transition-colors hover:bg-[#f6f9f4]"
          >
            <span className="text-[20px] font-bold text-[#136957]">↗</span>
            <p className="mt-1 text-[14px] font-medium text-[#103b34] leading-snug">
              {t("patient.dashboard.cardShareTitle")}
            </p>
            <p className="text-[12px] text-[#49645b] leading-snug mt-0.5">
              {t("patient.dashboard.cardShareSub")}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setShowPastVisits(!showPastVisits)}
            className="rounded-[18px] border border-[#d5e5dc] bg-white p-3 text-left transition-colors hover:bg-[#f6f9f4]"
          >
            <span className="text-[20px] font-bold text-[#136957]">◷</span>
            <p className="mt-1 text-[14px] font-medium text-[#103b34] leading-snug">
              {t("patient.dashboard.cardPastTitle")}
            </p>
            <p className="text-[12px] text-[#49645b] leading-snug mt-0.5">
              {t("patient.dashboard.cardPastSub")}
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate("/patient/private-moment")}
            className="rounded-[18px] border border-[#d5e5dc] bg-white p-3 text-left transition-colors hover:bg-[#f6f9f4]"
          >
            <span className="text-[20px] font-bold text-[#136957]">✋</span>
            <p className="mt-1 text-[14px] font-medium text-[#103b34] leading-snug">
              {t("patient.dashboard.cardPrivateTitle")}
            </p>
            <p className="text-[12px] text-[#49645b] leading-snug mt-0.5">
              {t("patient.dashboard.cardPrivateSub")}
            </p>
          </button>
        </div>

        {/* Consultation quick entry */}
        <button
          type="button"
          onClick={() => navigate("/patient/consultation")}
          className="flex min-h-[52px] w-full items-center justify-between gap-2 rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2 text-left hover:bg-[#f6f9f4]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-bold text-[18px] text-[#136957] shrink-0">💬</span>
            <span className="text-[14px] font-medium text-[#103b34] leading-snug">
              {t("patient.dashboard.consultationShortcut")}
            </span>
          </div>
          <span className="text-[12px] font-bold text-[#136957] shrink-0">
            {t("common.open")} ›
          </span>
        </button>

        {showPastVisits && (
          <div className="rounded-[18px] border border-[#d5e5dc] bg-white p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
                {t("patient.dashboard.pastVisitsEyebrow")}
              </p>
              <button
                type="button"
                onClick={() => navigate("/patient/care-summary")}
                className="text-[12px] font-bold text-[#136957] hover:underline"
              >
                {t("patient.dashboard.openCareSummary")}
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
              {t("patient.dashboard.guestBannerText")}
            </p>
            <button
              type="button"
              onClick={() => navigate("/patient/auth?tab=signup")}
              className="min-h-[48px] w-full rounded-[14px] bg-[#084a40] px-4 py-2 font-bold text-[15px] text-white"
            >
              {t("patient.dashboard.guestBannerBtn")}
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
  const { t } = useTranslation();
  const {
    healthCard,
    healthCardSaveStatus,
    updateBasics,
    updateVisitReason,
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
  const [symArea, setSymArea] = useState("");
  const [symStrength, setSymStrength] = useState("2 of 4");
  const [symDuration, setSymDuration] = useState("Today");
  const [symPrivate, setSymPrivate] = useState(false);

  const [medName, setMedName] = useState("");
  const [medSched, setMedSched] = useState("");
  const [allergyInput, setAllergyInput] = useState("");

  const readyCount = [
    Boolean(healthCard.fullName.trim()),
    healthCard.symptoms.length > 0 || Boolean(healthCard.visitReason.trim()),
    healthCard.medicines.length > 0 || healthCard.allergies.length > 0,
    Boolean(healthCard.historyNote.trim()),
    Boolean(healthCard.privateNotes.trim()),
  ].filter(Boolean).length;

  const progressDash = `${Math.round((readyCount / 5) * 176)} 176`;

  const saveBadgeText =
    healthCardSaveStatus === "saving"
      ? t("patient.healthCard.savingLabel")
      : healthCardSaveStatus === "saved"
        ? t("patient.healthCard.savedLabel")
        : healthCardSaveStatus === "error"
          ? t("patient.healthCard.saveFailedLabel")
          : null;

  return (
    <PatientPhoneShell
      showBottomNav
      onBack={() => (editing ? setEditing(null) : navigate("/patient/dashboard"))}
    >
      {!editing ? (
        <div className="space-y-[14px] pt-2 pb-2">
          <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#065f46]">
            {t("patient.healthCard.eyebrow")}
          </p>
          <h1 className="text-[25px] font-bold leading-[32px] text-[#103b34]">
            {t("patient.healthCard.title")}
          </h1>

          {/* Progress card */}
          <div className="flex min-h-[96px] items-center gap-4 rounded-[18px] bg-[#e3f3e9] px-4 py-3">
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
                {t("patient.healthCard.readySummary", { count: readyCount })}
              </p>
              <p className="mt-0.5 text-[14px] text-[#49645b]">
                {t("patient.healthCard.readyHint")}
              </p>
            </div>
          </div>

          {/* 5 Section Cards */}
          <div className="space-y-2.5">
            {[
              {
                key: "basics" as const,
                title: t("common.sections.basics"),
                subtitle: healthCard.fullName
                  ? `${healthCard.fullName.split(" ")[0]} · ${healthCard.age} · ${healthCard.city}`
                  : t("patient.healthCard.tapToAddBasics"),
                pill: healthCard.fullName ? t("common.done") : t("common.toDo"),
                pillClass: healthCard.fullName
                  ? "bg-[#e3f3e9] text-[#065f46]"
                  : "bg-[#d8b86f] text-[#065f46]",
              },
              {
                key: "symptoms" as const,
                title: t("common.sections.symptoms"),
                subtitle:
                  healthCard.symptoms.length > 0
                    ? t("patient.healthCard.symptomsCount", {
                        area: healthCard.symptoms[0].area,
                        count: healthCard.symptoms.length,
                      })
                    : t("patient.healthCard.noSymptomsYet"),
                pill:
                  healthCard.symptoms.length > 0 ? t("common.done") : t("common.toDo"),
                pillClass:
                  healthCard.symptoms.length > 0
                    ? "bg-[#e3f3e9] text-[#065f46]"
                    : "bg-[#d8b86f] text-[#065f46]",
              },
              {
                key: "medicines" as const,
                title: t("common.sections.medicines"),
                subtitle:
                  healthCard.medicines.length > 0 || healthCard.allergies.length > 0
                    ? t("patient.healthCard.medsAndAllergiesCount", {
                        medicines: healthCard.medicines.length,
                        allergies: healthCard.allergies.length,
                      })
                    : t("patient.healthCard.medsAndAllergiesEmpty"),
                pill:
                  healthCard.medicines.length > 0 || healthCard.allergies.length > 0
                    ? t("common.done")
                    : t("common.toDo"),
                pillClass:
                  healthCard.medicines.length > 0 || healthCard.allergies.length > 0
                    ? "bg-[#e3f3e9] text-[#065f46]"
                    : "bg-[#d8b86f] text-[#065f46]",
              },
              {
                key: "history" as const,
                title: t("common.sections.history"),
                subtitle:
                  healthCard.historyNote || t("patient.healthCard.historyEmpty"),
                pill: healthCard.historyNote ? t("common.done") : t("common.toDo"),
                pillClass: healthCard.historyNote
                  ? "bg-[#e3f3e9] text-[#065f46]"
                  : "bg-[#d8b86f] text-[#065f46]",
              },
              {
                key: "privateNotes" as const,
                title: t("common.sections.privateNotes"),
                subtitle: t("clinicalReviewGlossary.safetyNeverInSharedSummary"),
                pill: t("patient.healthCard.privateLocked"),
                pillClass: "bg-[#d5e5dc] text-[#065f46]",
              },
            ].map((row) => (
              <button
                key={row.key}
                type="button"
                onClick={() => setEditing(row.key)}
                className="flex min-h-[64px] w-full items-center justify-between gap-2 rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2 text-left transition-colors hover:bg-[#f6f9f4]"
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <span className="text-[20px] font-bold text-[#136957]">✚</span>
                  <div className="min-w-0">
                    <p className="text-[16px] font-bold text-[#103b34]">{row.title}</p>
                    <p className="truncate text-[12px] text-[#49645b]">{row.subtitle}</p>
                  </div>
                </div>
                <span
                  className={`inline-flex min-h-[28px] min-w-[64px] shrink-0 items-center justify-center rounded-[18px] px-2.5 py-1 text-[12px] ${row.pillClass}`}
                >
                  {row.pill}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate("/patient/share")}
            className="mt-2 min-h-[52px] w-full rounded-[14px] bg-[#084a40] px-4 py-2 font-bold text-[16px] text-white hover:bg-[#136957] transition-colors"
          >
            {t("patient.healthCard.reviewAndShare")}
          </button>
        </div>
      ) : (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-[22px] font-bold text-[#103b34]">
              {editing === "basics"
                ? t("common.sections.basics")
                : editing === "symptoms"
                  ? t("common.sections.symptoms")
                  : editing === "medicines"
                    ? t("common.sections.medicines")
                    : editing === "history"
                      ? t("common.sections.history")
                      : t("patient.healthCard.editingPrivateNotesTitle")}
            </h1>
            <div className="flex items-center gap-2">
              {saveBadgeText && (
                <span
                  className={`text-[12px] font-semibold ${
                    healthCardSaveStatus === "error"
                      ? "text-[#b93d3e]"
                      : "text-[#065f46]"
                  }`}
                >
                  {saveBadgeText}
                </span>
              )}
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-[12px] border border-[#c6d9ce] bg-white px-3 py-1.5 text-[13px] font-bold text-[#136957]"
              >
                {t("common.done")}
              </button>
            </div>
          </div>

          {editing === "basics" && (
            <div className="space-y-3">
              {[
                {
                  label: t("patient.healthCard.fields.fullName"),
                  key: "fullName" as const,
                  value: healthCard.fullName,
                },
                {
                  label: t("patient.healthCard.fields.age"),
                  key: "age" as const,
                  value: healthCard.age,
                },
                {
                  label: t("patient.healthCard.fields.city"),
                  key: "city" as const,
                  value: healthCard.city,
                },
                {
                  label: t("patient.healthCard.fields.phone"),
                  key: "phone" as const,
                  value: healthCard.phone,
                },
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
              <div className="rounded-[16px] border border-[#d5e5dc] bg-white p-4 space-y-2">
                <label className="block text-[13px] font-bold text-[#103b34]">
                  {t("patient.healthCard.visitReasonLabel")}
                </label>
                <input
                  value={healthCard.visitReason}
                  onChange={(e) => updateVisitReason(e.target.value)}
                  placeholder={t("patient.healthCard.visitReasonPlaceholder")}
                  className="h-[44px] w-full rounded-[12px] border border-[#d5e5dc] px-3 text-[14px]"
                />
              </div>
              {healthCard.symptoms.map((sym) => (
                <div
                  key={sym.id}
                  className="flex items-center justify-between gap-2 rounded-[14px] border border-[#d5e5dc] bg-white p-3"
                >
                  <div>
                    <p className="font-bold text-[14px] text-[#103b34]">
                      {sym.area}{" "}
                      {sym.isPrivate && (
                        <span className="ml-1 rounded-full bg-[#e3f3e9] px-2 py-0.5 text-[11px] text-[#065f46]">
                          {t("patient.healthCard.symptomPrivateBadge")}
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
                    className="text-[12px] font-bold text-[#b93d3e] shrink-0"
                  >
                    {t("common.remove")}
                  </button>
                </div>
              ))}

              <div className="rounded-[16px] border border-[#d5e5dc] bg-white p-4 space-y-3">
                <p className="font-bold text-[14px] text-[#103b34]">
                  {t("patient.healthCard.addSymptomTitle")}
                </p>
                <input
                  value={symArea}
                  onChange={(e) => setSymArea(e.target.value)}
                  placeholder={t("patient.healthCard.symptomAreaPlaceholder")}
                  className="h-[44px] w-full rounded-[12px] border border-[#d5e5dc] px-3 text-[14px]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={symStrength}
                    onChange={(e) => setSymStrength(e.target.value)}
                    className="h-[44px] rounded-[12px] border border-[#d5e5dc] px-2.5 text-[13px]"
                  >
                    <option value="1 of 4 (Mild)">
                      {t("patient.healthCard.strengthOptions.mild")}
                    </option>
                    <option value="2 of 4">
                      {t("patient.healthCard.strengthOptions.moderate")}
                    </option>
                    <option value="3 of 4">
                      {t("patient.healthCard.strengthOptions.strong3")}
                    </option>
                    <option value="4 of 4 (Strong)">
                      {t("patient.healthCard.strengthOptions.strong4")}
                    </option>
                  </select>
                  <select
                    value={symDuration}
                    onChange={(e) => setSymDuration(e.target.value)}
                    className="h-[44px] rounded-[12px] border border-[#d5e5dc] px-2.5 text-[13px]"
                  >
                    <option value="Today">
                      {t("patient.healthCard.durationOptions.today")}
                    </option>
                    <option value="A few days">
                      {t("patient.healthCard.durationOptions.fewDays")}
                    </option>
                    <option value="1+ week">
                      {t("patient.healthCard.durationOptions.weekPlus")}
                    </option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-[13px] text-[#103b34]">
                  <input
                    type="checkbox"
                    checked={symPrivate}
                    onChange={(e) => setSymPrivate(e.target.checked)}
                    className="h-4 w-4 accent-[#065f46] shrink-0"
                  />
                  <span>{t("patient.healthCard.keepSymptomPrivate")}</span>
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
                  className="min-h-[46px] w-full rounded-[12px] bg-[#084a40] px-4 py-2 font-bold text-[14px] text-white"
                >
                  {t("patient.healthCard.saveSymptom")}
                </button>
              </div>
            </div>
          )}

          {editing === "medicines" && (
            <div className="space-y-4">
              <div className="rounded-[16px] border border-[#d5e5dc] bg-white p-4 space-y-2.5">
                <p className="font-bold text-[14px] text-[#103b34]">
                  {t("patient.healthCard.medicinesTitle")}
                </p>
                {healthCard.medicines.map((med) => (
                  <div
                    key={med.id}
                    className="flex justify-between items-center gap-2 text-[13px] bg-[#f6f9f4] rounded-[10px] px-3 py-2"
                  >
                    <span>
                      <strong>{med.name}</strong> · {med.schedule}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeMedicine(med.id)}
                      className="font-bold text-[#b93d3e] shrink-0"
                    >
                      {t("common.remove")}
                    </button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    value={medName}
                    onChange={(e) => setMedName(e.target.value)}
                    placeholder={t("patient.healthCard.medicineNamePlaceholder")}
                    className="h-[42px] flex-1 rounded-[12px] border border-[#d5e5dc] px-3 text-[13px]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!medName.trim()) return;
                      addMedicine({
                        name: medName.trim(),
                        schedule: medSched || t("patient.healthCard.medicineSchedulePlaceholder"),
                      });
                      setMedName("");
                    }}
                    className="h-[42px] rounded-[12px] bg-[#084a40] px-4 font-bold text-[13px] text-white"
                  >
                    {t("common.add")}
                  </button>
                </div>
                <input
                  value={medSched}
                  onChange={(e) => setMedSched(e.target.value)}
                  placeholder={t("patient.healthCard.medicineSchedulePlaceholder")}
                  className="h-[40px] w-full rounded-[12px] border border-[#d5e5dc] px-3 text-[13px]"
                />
              </div>

              <div className="rounded-[16px] border border-[#d5e5dc] bg-white p-4 space-y-2.5">
                <p className="font-bold text-[14px] text-[#103b34]">
                  {t("patient.healthCard.allergiesTitle")}
                </p>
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
                    placeholder={t("patient.healthCard.allergyPlaceholder")}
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
                    {t("common.add")}
                  </button>
                </div>
              </div>
            </div>
          )}

          {editing === "history" && (
            <div className="space-y-3">
              <label className="block text-[13px] font-bold text-[#103b34]">
                {t("patient.healthCard.historyLabel")}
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
                {t("clinicalReviewGlossary.privateNotesNeverShared")}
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
  const { t } = useTranslation();
  const { logout } = useAuth();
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

  const currentLangCode = patientLangToUi(language);

  return (
    <PatientPhoneShell showBottomNav onBack={() => navigate("/patient/dashboard")}>
      <div className="space-y-3 pt-2 pb-4">
        <h1 className="text-[28px] font-bold text-[#103b34]">
          {t("patient.settings.title")}
        </h1>
        <p className="text-[13px] text-[#49645b]">
          {t("patient.settings.accountModeLabel")}{" "}
          <span className="font-bold">
            {t(`patient.settings.accountModeValues.${authMode}`)}
          </span>
        </p>

        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            onClick={() => navigate("/patient/language")}
            className="flex min-h-[58px] w-full items-center justify-between gap-2 rounded-[16px] border border-[#d5e5dc] bg-white px-4 py-2 text-left"
          >
            <span className="font-bold text-[15px] text-[#103b34]">
              {t("patient.settings.languageRow")}
            </span>
            <span className="text-[14px] font-semibold text-[#136957] shrink-0">
              {t(`common.languageNativeLabels.${currentLangCode}`)} ›
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/patient/accessibility")}
            className="flex min-h-[58px] w-full items-center justify-between gap-2 rounded-[16px] border border-[#d5e5dc] bg-white px-4 py-2 text-left"
          >
            <span className="font-bold text-[15px] text-[#103b34]">
              {t("patient.settings.accessibilityRow")}
            </span>
            <span className="text-[13px] font-semibold text-[#136957] text-right">
              {[
                largeText && t("patient.accessibilityStep.largeTextTitle"),
                highContrast && t("patient.accessibilityStep.highContrastTitle"),
              ]
                .filter(Boolean)
                .join(", ") || t("patient.settings.standardAccessibility")}{" "}
              ›
            </span>
          </button>

          <div className="flex min-h-[58px] items-center justify-between gap-2 rounded-[16px] border border-[#d5e5dc] bg-white px-4 py-2">
            <span className="font-bold text-[15px] text-[#103b34]">
              {t("patient.settings.disguiseRow")}
            </span>
            <PatientSwitch
              checked={disguiseEnabled}
              onChange={() => setDisguiseEnabled(!disguiseEnabled)}
              label={t("patient.settings.disguiseRow")}
            />
          </div>

          <button
            type="button"
            onClick={() => navigate("/patient/visit-complete")}
            className="flex min-h-[58px] w-full items-center justify-between gap-2 rounded-[16px] border border-[#d5e5dc] bg-white px-4 py-2 text-left"
          >
            <span className="font-bold text-[15px] text-[#103b34]">
              {t("patient.settings.historyAndDeleteRow")}
            </span>
            <span className="text-[14px] font-semibold text-[#136957] shrink-0">
              {t("common.open")} ›
            </span>
          </button>

          <p className="rounded-[14px] border border-[#d5e5dc] bg-[#eaf7f1] p-3 text-[12px] leading-snug text-[#49645b]">
            {t("clinicalReviewGlossary.localizationSafetyNotice")}
          </p>

          <button
            type="button"
            onClick={() => {
              resetPatientDemo();
              navigate("/patient");
            }}
            className="flex min-h-[52px] w-full items-center justify-center rounded-[14px] border border-[#c6d9ce] bg-[#f6f9f4] px-4 py-2 font-bold text-[14px] text-[#136957]"
          >
            {t("patient.settings.resetWorkflowBtn")}
          </button>

          <button
            type="button"
            onClick={async () => {
              await logout();
              signOutPatient();
              navigate("/patient/auth?tab=signin", { replace: true });
            }}
            className="flex min-h-[52px] w-full items-center justify-center rounded-[14px] border border-[#b93d3e] bg-white px-4 py-2 font-bold text-[15px] text-[#b93d3e]"
          >
            {t("patient.settings.signOutBtn")}
          </button>
        </div>
      </div>
    </PatientPhoneShell>
  );
}
