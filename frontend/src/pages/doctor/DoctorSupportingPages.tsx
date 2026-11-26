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
import { Link, useNavigate, useParams } from "react-router-dom";
import { StatusChip } from "../../components/doctor/StatusChip";
import { mockApi } from "../../services/mockApi";
import type { Appointment, ConsultationNote } from "../../types";

/**
 * Preserved supporting Doctor routes (/doctor/appointments, /doctor/patients, /doctor/consultation/:id)
 * rendered inside the updated Figma DoctorLayout shell.
 */
export function AppointmentPage() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All appointments");

  useEffect(() => {
    mockApi.getAppointments().then(setAppointments);
  }, []);

  const visible = appointments.filter((item) => {
    const matchesSearch = `${item.patient} ${item.subtitle} ${item.communication}`
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesSearch && (filter === "All appointments" || item.status === filter);
  });

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[12px] font-bold tracking-[1.1px] text-hv-sidebar-active uppercase">
            Schedule
          </p>
          <h1 className="mt-1 text-[32px] font-bold leading-[42px] tracking-[-1.6px] text-hv-ink">
            Appointments
          </h1>
          <p className="text-[15px] text-hv-muted">
            Review today&apos;s patient schedule and communication needs (mock data).
          </p>
        </div>
        <button
          type="button"
          className="h-[44px] px-4 rounded-[12px] bg-hv-sidebar text-white text-[14px] font-bold inline-flex items-center gap-2 hover:bg-[#063b33]"
          onClick={() => window.alert("Appointment creation is a demo-only interaction.")}
        >
          <Plus size={16} /> New appointment
        </button>
      </div>

      <div className="bg-white border border-hv-border rounded-[18px] overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between gap-3 p-4 border-b border-hv-border">
          <div className="flex items-center gap-2 h-[42px] px-3 border border-hv-border-soft rounded-[12px] sm:w-[300px]">
            <Search size={16} className="text-hv-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search patients..."
              aria-label="Search patients"
              className="w-full text-[14px] text-hv-ink placeholder:text-hv-muted outline-none"
            />
          </div>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter appointments"
            className="h-[42px] px-3 border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink bg-white"
          >
            <option>All appointments</option>
            <option>Completed</option>
            <option>Checked in</option>
            <option>Scheduled</option>
          </select>
        </div>

        {visible.length ? (
          <div className="px-4">
            {visible.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(`/doctor/consultation/${item.id}`)}
                className={`w-full min-h-[84px] px-2 flex items-center justify-between gap-3 text-left hover:bg-hv-page/70 ${
                  idx < visible.length - 1 ? "border-b border-hv-border" : ""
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
            <p className="text-[16px] font-bold text-hv-ink">No appointments found</p>
            <p className="text-[14px] mt-1">Try adjusting your search or filter.</p>
          </div>
        )}
      </div>
    </>
  );
}

export function PatientsPage() {
  const [patients, setPatients] = useState<Appointment[]>([]);
  useEffect(() => {
    mockApi.getAppointments().then(setPatients);
  }, []);

  return (
    <>
      <div className="mb-6">
        <p className="text-[12px] font-bold tracking-[1.1px] text-hv-sidebar-active uppercase">
          Care team
        </p>
        <h1 className="mt-1 text-[32px] font-bold leading-[42px] tracking-[-1.6px] text-hv-ink">
          Patients
        </h1>
        <p className="text-[15px] text-hv-muted">
          Demo directory with patient-selected communication preferences.
        </p>
      </div>

      <div className="bg-white border border-hv-border rounded-[18px] overflow-hidden">
        <div className="p-5 flex items-center justify-between border-b border-hv-border">
          <div>
            <h2 className="text-[18px] font-bold text-hv-ink">Recent patients</h2>
            <p className="text-[13px] text-hv-muted">
              {patients.length} fictional patient profiles
            </p>
          </div>
          <button
            type="button"
            className="h-[40px] px-4 rounded-[12px] border border-hv-border-btn text-[14px] font-bold text-hv-sidebar-active hover:bg-hv-mint-card inline-flex items-center gap-1.5"
            onClick={() => window.alert("Patient creation is a demo-only interaction.")}
          >
            <Plus size={16} /> Add patient
          </button>
        </div>
        <div>
          {patients.map((patient, idx) => (
            <div
              key={patient.id}
              className={`flex items-center gap-4 px-5 py-4 ${
                idx > 0 ? "border-t border-hv-border" : ""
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
                <p className="text-[11px] text-hv-muted uppercase">Visit</p>
                <p className="text-[13px] text-hv-ink">{patient.time}</p>
              </div>
              <Link
                aria-label={`Open consultation for ${patient.patient}`}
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
        <span>
          Patients control what information they share. These profiles are sample data
          for UI preview only.
        </span>
      </div>
    </>
  );
}

export function ConsultationPage() {
  const { id = "HV-042" } = useParams();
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
    setSavedMessage(
      `Demo note acknowledged at ${new Date(saved.savedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}. Not stored or sent.`,
    );
  };

  if (!appointment) {
    return (
      <div className="py-12 text-[14px] text-hv-muted">
        Loading demo consultation…
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-2 mb-4 text-[13px] text-hv-muted">
        <Link to="/doctor" className="inline-flex items-center gap-1.5 text-hv-sidebar-active font-bold">
          <ArrowLeft size={15} /> Dashboard
        </Link>
        <span>/</span>
        <span>Consultation</span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[12px] font-bold tracking-[1.1px] text-hv-sidebar-active uppercase">
            Patient session
          </p>
          <h1 className="mt-1 text-[32px] font-bold leading-[42px] tracking-[-1.6px] text-hv-ink">
            Consultation · {appointment.patient}
          </h1>
          <p className="text-[15px] text-hv-muted">
            A private, accessible space to support communication.
          </p>
        </div>
        <button
          type="button"
          className="h-[44px] px-4 rounded-[12px] bg-white border border-hv-border-btn text-[14px] font-bold text-hv-ink inline-flex items-center gap-2 hover:bg-hv-mint-card/40 disabled:opacity-60"
          onClick={() => setEnded(true)}
          disabled={ended}
        >
          {ended ? <Check size={16} /> : <X size={16} />}
          {ended ? "Session ended" : "End session"}
        </button>
      </div>

      {ended && (
        <div className="mb-4 flex items-center gap-2 rounded-[12px] bg-hv-mint-card border border-hv-border px-4 py-3 text-[13px] text-hv-ink">
          <CheckCircle2 size={16} className="text-hv-sidebar-active shrink-0" />
          Demo session ended. No patient information was transmitted or saved.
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
                  Patient
                </p>
                <h2 className="text-[20px] font-bold text-hv-ink">{appointment.patient}</h2>
                <p className="text-[13px] text-hv-muted">
                  {appointment.id} · Today, {appointment.time}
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
                  Communication preference
                </p>
                <p className="text-[13px] text-hv-muted">{appointment.communication}</p>
              </div>
              <span className="px-2.5 py-1 rounded-[10px] bg-hv-mint-card text-[11px] font-bold text-hv-sidebar-active">
                Patient selected
              </span>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-[12px] bg-hv-mint-card p-3 text-[12px] text-hv-ink">
              <ShieldCheck size={16} className="text-hv-sidebar-active shrink-0 mt-0.5" />
              <span>
                Ask the patient how they&apos;d like to communicate today. Preferences can
                be updated by the patient at any time.
              </span>
            </div>
          </section>

          <section className="bg-white border border-hv-border rounded-[18px] p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-[16px] font-bold text-hv-ink">Session notes</h2>
                <p className="text-[12px] text-hv-muted">
                  Optional notes for this local demo only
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
                Notes
              </label>
              <textarea
                id="consult-note"
                value={note}
                onChange={(event) => {
                  setNote(event.target.value);
                  setSavedMessage("");
                }}
                placeholder="Add a note about communication preferences or next steps..."
                rows={5}
                className="w-full p-3 border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink placeholder:text-hv-muted focus:outline-none focus:border-hv-sidebar-active"
              />
              <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-[12px] text-hv-muted">
                  Not stored or sent to a server.
                </span>
                <button
                  type="submit"
                  className="h-[42px] px-4 rounded-[12px] bg-hv-sidebar text-white text-[14px] font-bold inline-flex items-center justify-center gap-2 hover:bg-[#063b33]"
                >
                  <Check size={16} /> Save demo note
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
            <h2 className="text-[16px] font-bold text-hv-ink mb-1">Session tools</h2>
            <p className="text-[12px] text-hv-muted mb-3">Communication support</p>
            <div className="divide-y divide-hv-border">
              <button
                type="button"
                className="w-full py-3 flex items-center gap-3 text-left hover:bg-hv-page/60 rounded-lg px-1"
                onClick={() =>
                  window.alert("Live transcription is not enabled in this demo.")
                }
              >
                <span className="size-8 rounded-[8px] bg-hv-mint-chip text-hv-sidebar-active grid place-items-center shrink-0">
                  <MessageCircle size={16} />
                </span>
                <span className="flex-1">
                  <strong className="block text-[13px] text-hv-ink">
                    Live transcription
                  </strong>
                  <small className="text-[11px] text-hv-muted">Not enabled in demo</small>
                </span>
                <ChevronRight size={16} className="text-hv-muted" />
              </button>
              <button
                type="button"
                className="w-full py-3 flex items-center gap-3 text-left hover:bg-hv-page/60 rounded-lg px-1"
                onClick={() =>
                  window.alert("Interpreter booking is not enabled in this demo.")
                }
              >
                <span className="size-8 rounded-[8px] bg-hv-status-checked-bg text-hv-status-checked-text grid place-items-center shrink-0">
                  <Languages size={16} />
                </span>
                <span className="flex-1">
                  <strong className="block text-[13px] text-hv-ink">
                    Request an interpreter
                  </strong>
                  <small className="text-[11px] text-hv-muted">
                    Explore communication options
                  </small>
                </span>
                <ChevronRight size={16} className="text-hv-muted" />
              </button>
              <Link
                to="/patient"
                className="w-full py-3 flex items-center gap-3 text-left hover:bg-hv-page/60 rounded-lg px-1"
              >
                <span className="size-8 rounded-[8px] bg-hv-mint-chip text-hv-sidebar-active grid place-items-center shrink-0">
                  <Heart size={16} />
                </span>
                <span className="flex-1">
                  <strong className="block text-[13px] text-hv-ink">Patient view</strong>
                  <small className="text-[11px] text-hv-muted">
                    Preview patient experience
                  </small>
                </span>
                <ChevronRight size={16} className="text-hv-muted" />
              </Link>
            </div>
          </section>

          <div className="bg-hv-status-checked-bg border border-[#d8b86f] rounded-[16px] p-4 text-hv-status-checked-text">
            <div className="flex items-center gap-2 font-bold text-[13px]">
              <LockKeyhole size={15} />
              <span>Demo only</span>
            </div>
            <p className="mt-1.5 text-[12px] leading-[1.5]">
              No medical advice, clinical decisions, real-time communication, or secure
              data sharing is provided here.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
