import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  FileText,
  Heart,
  Languages,
  LockKeyhole,
  MessageCircle,
  Plus,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router-dom";
import { StatusChip } from "../../components/doctor/StatusChip";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import { MOBILE_WEB_URL } from "../../services/doctorAdminApi";
import { mockApi } from "../../services/mockApi";
import type { Appointment, ConsultationNote } from "@hervoice/shared";

/**
 * Preserved supporting Doctor routes (/doctor/appointments, /doctor/patients, /doctor/consultation/:id)
 * rendered inside the updated Figma DoctorLayout shell.
 */
export function AppointmentPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { appointments, setSelectedAppointmentId } = useDoctorWorkflow();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const visible = appointments.filter((item) => {
    const matchesSearch = `${item.patient} ${item.subtitle} ${item.communication}`
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesSearch && (filter === "ALL" || item.status === filter);
  });

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[12px] font-bold tracking-[1.1px] text-hv-sidebar-active uppercase">
            {t("doctor.supportingPages.scheduleEyebrow")}
          </p>
          <h1 className="mt-1 text-[32px] font-bold leading-[42px] tracking-[-1.2px] text-hv-ink">
            {t("doctor.supportingPages.appointmentsTitle")}
          </h1>
          <p className="text-[15px] text-hv-muted">
            {t("doctor.supportingPages.appointmentsSub")}
          </p>
        </div>
        <button
          type="button"
          className="min-h-[44px] px-4 py-2 rounded-[12px] bg-hv-sidebar text-white text-[14px] font-bold inline-flex items-center gap-2 hover:bg-[#063b33]"
          onClick={() => window.alert(t("doctor.supportingPages.newAppointmentDemoAlert"))}
        >
          <Plus size={16} /> {t("doctor.supportingPages.newAppointmentBtn")}
        </button>
      </div>

      <div className="bg-white border border-hv-border rounded-[18px] overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between gap-3 p-4 border-b border-hv-border">
          <div className="flex items-center gap-2 h-[42px] px-3 border border-hv-border-soft rounded-[12px] sm:w-[300px]">
            <Search size={16} className="text-hv-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("doctor.supportingPages.searchPlaceholder")}
              aria-label={t("doctor.supportingPages.searchAria")}
              className="w-full text-[14px] text-hv-ink placeholder:text-hv-muted outline-none"
            />
          </div>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label={t("doctor.supportingPages.filterAria")}
            className="h-[42px] px-3 border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink bg-white"
          >
            <option value="ALL">{t("doctor.supportingPages.allFilter")}</option>
            <option value="Completed">{t("common.statuses.completed")}</option>
            <option value="Checked in">{t("common.statuses.checkedIn")}</option>
            <option value="Scheduled">{t("common.statuses.scheduled")}</option>
          </select>
        </div>

        {visible.length ? (
          <div className="px-4">
            {visible.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.appointmentId) {
                    setSelectedAppointmentId(item.appointmentId);
                    navigate("/doctor/approved-summary");
                  } else {
                    navigate(`/doctor/consultation/${item.id}`);
                  }
                }}
                className={`w-full min-h-[84px] px-2 py-2 flex items-center justify-between gap-3 text-left hover:bg-hv-page/70 ${idx < visible.length - 1 ? "border-b border-hv-border" : ""
                  }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-[70px] text-[16px] font-bold text-hv-ink shrink-0">
                    {item.time}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[17px] text-hv-ink truncate">{item.patient}</p>
                    <p className="text-[13px] text-hv-muted truncate">
                      {item.subtitle} · {item.communication}
                    </p>
                  </div>
                </div>
                <StatusChip status={item.status} />
              </button>
            ))}
          </div>
        ) : (
          <div className="py-14 text-center text-hv-muted">
            <p className="text-[16px] font-bold text-hv-ink">
              {t("doctor.supportingPages.noFoundTitle")}
            </p>
            <p className="text-[14px] mt-1">
              {t("doctor.supportingPages.noFoundSub")}
            </p>
          </div>
        )}
      </div>
    </>
  );
}

export function PatientsPage() {
  const { t } = useTranslation();
  const { appointments: patients } = useDoctorWorkflow();

  return (
    <>
      <div className="mb-6">
        <p className="text-[12px] font-bold tracking-[1.1px] text-hv-sidebar-active uppercase">
          {t("doctor.supportingPages.careTeamEyebrow")}
        </p>
        <h1 className="mt-1 text-[32px] font-bold leading-[42px] tracking-[-1.2px] text-hv-ink">
          {t("doctor.supportingPages.patientsTitle")}
        </h1>
        <p className="text-[15px] text-hv-muted">
          {t("doctor.supportingPages.patientsSub")}
        </p>
      </div>

      <div className="bg-white border border-hv-border rounded-[18px] overflow-hidden">
        <div className="p-5 flex items-center justify-between gap-2 border-b border-hv-border">
          <div>
            <h2 className="text-[18px] font-bold text-hv-ink">
              {t("doctor.supportingPages.recentPatientsHeading")}
            </h2>
            <p className="text-[13px] text-hv-muted">
              {t("doctor.supportingPages.fictionalProfilesCount", {
                count: patients.length,
              })}
            </p>
          </div>
          <button
            type="button"
            className="min-h-[40px] px-4 py-1.5 rounded-[12px] border border-hv-border-btn text-[14px] font-bold text-hv-sidebar-active hover:bg-hv-mint-card inline-flex items-center gap-1.5 shrink-0"
            onClick={() => window.alert(t("doctor.supportingPages.addPatientDemoAlert"))}
          >
            <Plus size={16} /> {t("doctor.supportingPages.addPatientBtn")}
          </button>
        </div>
        <div>
          {patients.map((patient, idx) => (
            <div
              key={patient.id}
              className={`flex items-center gap-4 px-5 py-4 ${idx > 0 ? "border-t border-hv-border" : ""
                }`}
            >
              <span className="size-10 rounded-full bg-hv-mint-chip text-hv-sidebar-active text-[13px] font-bold grid place-items-center shrink-0">
                {patient.initials}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-[16px] font-bold text-hv-ink truncate">
                  {patient.patient}
                </p>
                <p className="text-[13px] text-hv-muted truncate">
                  {patient.communication}
                </p>
              </div>
              <div className="text-right hidden sm:block">
                <p className="text-[11px] text-hv-muted uppercase">
                  {t("doctor.supportingPages.visitColumnLabel")}
                </p>
                <p className="text-[13px] text-hv-ink">{patient.time}</p>
              </div>
              <Link
                aria-label={t("doctor.supportingPages.openConsultationAria", {
                  name: patient.patient,
                })}
                to={`/doctor/consultation/${patient.id}`}
                className="p-2 text-hv-muted hover:text-hv-ink"
              >
                <ChevronRight size={18} />
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-[13px] text-hv-muted">
        <ShieldCheck size={16} className="text-hv-sidebar-active shrink-0" />
        <span>{t("clinicalReviewGlossary.patientControlledSharingSummary")}</span>
      </div>
    </>
  );
}

export function ConsultationPage() {
  const { id = "HV-042" } = useParams();
  const { t } = useTranslation();
  const [appointment, setAppointment] = useState<Appointment | undefined>();
  const [note, setNote] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    mockApi.getAppointment(id).then(setAppointment);
  }, [id]);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    const item: ConsultationNote = { appointmentId: id, text: note, savedAt: "" };
    const saved = await mockApi.saveConsultationNote(item);
    const formatted = new Date(saved.savedAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setSavedMessage(
      t("doctor.supportingPages.demoNoteSavedAt", { time: formatted }),
    );
  };

  if (!appointment) {
    return (
      <div className="py-12 text-[14px] text-hv-muted">
        {t("doctor.supportingPages.loadingConsultation")}
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-2 mb-4 text-[13px] text-hv-muted">
        <Link
          to="/doctor"
          className="inline-flex items-center gap-1.5 text-hv-sidebar-active font-bold"
        >
          <ArrowLeft size={15} /> {t("doctor.layout.nav.dashboard")}
        </Link>
        <span>/</span>
        <span>{t("doctor.layout.nav.consultation")}</span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[12px] font-bold tracking-[1.1px] text-hv-sidebar-active uppercase">
            {t("doctor.supportingPages.patientSessionEyebrow")}
          </p>
          <h1 className="mt-1 text-[32px] font-bold leading-[42px] tracking-[-1.2px] text-hv-ink">
            {t("doctor.supportingPages.consultationHeading", {
              name: appointment.patient,
            })}
          </h1>
          <p className="text-[15px] text-hv-muted">
            {t("doctor.supportingPages.consultationSub")}
          </p>
        </div>
        <button
          type="button"
          className="min-h-[44px] px-4 py-2 rounded-[12px] bg-white border border-hv-border-btn text-[14px] font-bold text-hv-ink inline-flex items-center gap-2 hover:bg-hv-mint-card/40 disabled:opacity-60"
          onClick={() => setEnded(true)}
          disabled={ended}
        >
          {ended ? <Check size={16} /> : <X size={16} />}
          {ended
            ? t("doctor.supportingPages.sessionEndedBtn")
            : t("doctor.supportingPages.endSessionBtn")}
        </button>
      </div>

      {ended && (
        <div className="mb-4 flex items-center gap-2 rounded-[12px] bg-hv-mint-card border border-hv-border px-4 py-3 text-[13px] text-hv-ink">
          <CheckCircle2 size={16} className="text-hv-sidebar-active shrink-0" />
          {t("doctor.supportingPages.sessionEndedNotice")}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.55fr)_minmax(260px,0.75fr)] gap-5 items-start">
        <div className="flex flex-col gap-4">
          <section className="bg-white border border-hv-border rounded-[18px] p-5">
            <div className="flex items-center gap-3">
              <span className="size-12 rounded-full bg-hv-mint-chip text-hv-sidebar-active font-bold grid place-items-center shrink-0">
                {appointment.initials}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-bold tracking-[1px] text-hv-sidebar-active uppercase">
                  {t("doctor.supportingPages.patientEyebrow")}
                </p>
                <h2 className="text-[20px] font-bold text-hv-ink">{appointment.patient}</h2>
                <p className="text-[13px] text-hv-muted">
                  {appointment.id} ·{" "}
                  {t("doctor.supportingPages.todayAt", { time: appointment.time })}
                </p>
              </div>
              <StatusChip status={appointment.status} />
            </div>

            <div className="my-4 h-px bg-hv-border" />

            <div className="flex items-center gap-3">
              <span className="size-9 rounded-[10px] bg-hv-mint-chip text-hv-sidebar-active grid place-items-center shrink-0">
                <Languages size={17} />
              </span>
              <div className="flex-1">
                <p className="text-[13px] font-bold text-hv-ink">
                  {t("doctor.supportingPages.commPrefHeading")}
                </p>
                <p className="text-[13px] text-hv-muted">{appointment.communication}</p>
              </div>
              <span className="px-2.5 py-1 rounded-[10px] bg-hv-mint-card text-[11px] font-bold text-hv-sidebar-active">
                {t("doctor.supportingPages.patientSelectedBadge")}
              </span>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-[12px] bg-hv-mint-card p-3 text-[12px] text-hv-ink">
              <ShieldCheck size={16} className="text-hv-sidebar-active shrink-0 mt-0.5" />
              <span>{t("doctor.supportingPages.askCommHint")}</span>
            </div>
          </section>

          <section className="bg-white border border-hv-border rounded-[18px] p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-[16px] font-bold text-hv-ink">
                  {t("doctor.supportingPages.sessionNotesHeading")}
                </h2>
                <p className="text-[12px] text-hv-muted">
                  {t("doctor.supportingPages.sessionNotesSub")}
                </p>
              </div>
              <span className="size-8 rounded-[8px] bg-hv-status-checked-bg text-hv-status-checked-text grid place-items-center">
                <FileText size={16} />
              </span>
            </div>
            <form onSubmit={handleSave}>
              <label
                className="block text-[13px] font-bold text-hv-ink mb-2"
                htmlFor="consult-note"
              >
                {t("doctor.supportingPages.notesLabel")}
              </label>
              <textarea
                id="consult-note"
                value={note}
                onChange={(event) => {
                  setNote(event.target.value);
                  setSavedMessage("");
                }}
                placeholder={t("doctor.supportingPages.notesPlaceholder")}
                rows={5}
                className="w-full p-3 border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink placeholder:text-hv-muted focus:outline-none focus:border-hv-sidebar-active"
              />
              <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-[12px] text-hv-muted">
                  {t("doctor.supportingPages.notStoredNote")}
                </span>
                <button
                  type="submit"
                  className="min-h-[42px] px-4 py-1.5 rounded-[12px] bg-hv-sidebar text-white text-[14px] font-bold inline-flex items-center justify-center gap-2 hover:bg-[#063b33]"
                >
                  <Check size={16} /> {t("doctor.supportingPages.saveDemoNoteBtn")}
                </button>
              </div>
            </form>
            {savedMessage && (
              <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-hv-mint-card border border-hv-border px-3 py-2 text-[12px] text-hv-ink">
                <CheckCircle2 size={15} className="text-hv-sidebar-active shrink-0" />
                {savedMessage}
              </div>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-4">
          <section className="bg-white border border-hv-border rounded-[18px] p-4">
            <h2 className="text-[16px] font-bold text-hv-ink mb-1">
              {t("doctor.supportingPages.sessionToolsHeading")}
            </h2>
            <p className="text-[12px] text-hv-muted mb-3">
              {t("doctor.supportingPages.communicationSupportSub")}
            </p>
            <div className="divide-y divide-hv-border">
              <button
                type="button"
                className="w-full py-3 flex items-center gap-3 text-left hover:bg-hv-page/60 rounded-lg px-1"
                onClick={() =>
                  window.alert(t("doctor.supportingPages.liveTranscriptionAlert"))
                }
              >
                <span className="size-8 rounded-[8px] bg-hv-mint-chip text-hv-sidebar-active grid place-items-center shrink-0">
                  <MessageCircle size={16} />
                </span>
                <span className="flex-1">
                  <strong className="block text-[13px] text-hv-ink">
                    {t("doctor.supportingPages.liveTranscriptionTitle")}
                  </strong>
                  <small className="text-[11px] text-hv-muted">
                    {t("doctor.supportingPages.notEnabledDemo")}
                  </small>
                </span>
                <ChevronRight size={16} className="text-hv-muted" />
              </button>
              <button
                type="button"
                className="w-full py-3 flex items-center gap-3 text-left hover:bg-hv-page/60 rounded-lg px-1"
                onClick={() =>
                  window.alert(t("doctor.supportingPages.requestInterpreterAlert"))
                }
              >
                <span className="size-8 rounded-[8px] bg-hv-status-checked-bg text-hv-status-checked-text grid place-items-center shrink-0">
                  <Languages size={16} />
                </span>
                <span className="flex-1">
                  <strong className="block text-[13px] text-hv-ink">
                    {t("doctor.supportingPages.requestInterpreterTitle")}
                  </strong>
                  <small className="text-[11px] text-hv-muted">
                    {t("doctor.supportingPages.requestInterpreterSub")}
                  </small>
                </span>
                <ChevronRight size={16} className="text-hv-muted" />
              </button>
              <a
                href={MOBILE_WEB_URL}
                className="w-full py-3 flex items-center gap-3 text-left hover:bg-hv-page/60 rounded-lg px-1"
              >
                <span className="size-8 rounded-[8px] bg-hv-mint-chip text-hv-sidebar-active grid place-items-center shrink-0">
                  <Heart size={16} />
                </span>
                <span className="flex-1">
                  <strong className="block text-[13px] text-hv-ink">
                    {t("common.patientView")}
                  </strong>
                  <small className="text-[11px] text-hv-muted">
                    {t("doctor.supportingPages.previewPatientSub")}
                  </small>
                </span>
                <ChevronRight size={16} className="text-hv-muted" />
              </a>
            </div>
          </section>

          <div className="bg-hv-status-checked-bg border border-[#d8b86f] rounded-[16px] p-4 text-hv-status-checked-text">
            <div className="flex items-center gap-2 font-bold text-[13px]">
              <LockKeyhole size={15} />
              <span>{t("doctor.supportingPages.demoOnlyTitle")}</span>
            </div>
            <p className="mt-1.5 text-[12px] leading-[1.5]">
              {t("doctor.supportingPages.demoOnlyBody")}
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
