import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import { mockApi } from "../../services/mockApi";
import type { Appointment } from "../../types";

const quickReplies: { label: string; highlighted?: boolean }[] = [
  { label: "I understand" },
  { label: "Please slow down", highlighted: true },
  { label: "I need a pause" },
  { label: "Show me a picture" },
  { label: "Write it down", highlighted: true },
  { label: "I need an interpreter" },
];

/**
 * D6 · Consultation & D6-S · Message Sent
 * Real-time-style written conversation demo + clinical action panel.
 */
export function ConsultationPage() {
  const { id = "HV-042" } = useParams();
  const navigate = useNavigate();
  const {
    messages,
    sendMessage,
    privateClinicalNotes,
    setPrivateClinicalNotes,
  } = useDoctorWorkflow();

  const [appointment, setAppointment] = useState<Appointment | undefined>();
  const [draft, setDraft] = useState("");
  const [preferWritten, setPreferWritten] = useState(true);
  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mockApi.getAppointment(id).then((item) => {
      setAppointment(
        item ?? {
          id,
          patient: "Anjali Perera",
          initials: "AP",
          age: 29,
          time: "10:30",
          reason: "Visit code HV-042",
          subtitle: "Visit code HV-042",
          communication: "Written messages · Visual prompts · Sign interpreter requested",
          status: "Checked in",
        },
      );
    });
  }, [id]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    sendMessage(draft, "doctor");
    setDraft("");
  };

  const patientFirstName = appointment?.patient.split(" ")[0] ?? "Anjali";

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
        <div>
          <h1 className="text-[32px] sm:text-[44px] font-bold leading-[1.12] tracking-[-1.6px] text-hv-ink">
            Consultation · {appointment?.patient ?? "Anjali Perera"}
          </h1>
          <p className="mt-1 text-[16px] sm:text-[18px] leading-[27px] text-hv-body">
            Written conversation · Access ends in 24:10
          </p>
        </div>

        <Link
          to="/doctor/workspace"
          className="h-[48px] px-4 rounded-[14px] inline-flex items-center justify-center text-[16px] font-bold text-hv-sidebar-active hover:bg-hv-mint-card transition-colors shrink-0"
        >
          Open workspace ↗
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,544px)_minmax(320px,392px)] gap-[24px] items-start">
        {/* Left column — Written conversation */}
        <section
          aria-label="Written conversation"
          className="bg-white border border-hv-border-soft rounded-[18px] p-[23px] min-h-[620px] flex flex-col justify-between"
        >
          {/* Scrollable message thread */}
          <div className="h-[328px] overflow-y-auto pr-1 flex flex-col gap-3">
            {messages.map((msg) => {
              const isDoctor = msg.sender === "doctor";
              return (
                <div
                  key={msg.id}
                  className={`rounded-[18px] px-[12px] py-[10px] max-w-[432px] ${
                    isDoctor
                      ? "self-end bg-hv-mint-chip ml-8"
                      : "self-start bg-[#f1f3f2] mr-8"
                  }`}
                >
                  {msg.cardTitle && (
                    <span className="inline-block mb-1 px-2 py-0.5 rounded-full bg-white/80 text-[11px] font-bold text-hv-sidebar-active">
                      Visual card: {msg.cardTitle}
                    </span>
                  )}
                  <p className="text-[14px] leading-[21px] text-hv-ink">{msg.text}</p>
                  <p className="mt-0.5 text-[12px] leading-[18px] text-hv-body">
                    {msg.senderLabel} · {msg.timestamp}
                  </p>
                </div>
              );
            })}
            <div ref={threadEndRef} />
          </div>

          {/* Patient quick-reply simulation chips */}
          <div className="mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {quickReplies.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => sendMessage(chip.label, "patient", true)}
                  title="Simulate patient quick reply"
                  className={`h-[48px] px-4 rounded-[18px] border text-[14px] text-center transition-colors ${
                    chip.highlighted
                      ? "bg-hv-status-checked-bg border-hv-gold-border text-[#6e4a06] hover:bg-[#ffefc2]"
                      : "bg-white border-hv-border-soft text-[#065f46] hover:bg-hv-mint-card/50"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSend} className="mt-4 flex items-center gap-3">
              <label htmlFor="consultation-message-box" className="sr-only">
                Type a message to {patientFirstName}
              </label>
              <input
                id="consultation-message-box"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Type a message to ${patientFirstName}`}
                className="flex-1 h-[48px] px-[15px] bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink placeholder:text-hv-body focus:outline-none focus:border-hv-sidebar-active focus:ring-2 focus:ring-hv-mint-chip"
              />
              <button
                type="submit"
                className="w-[104px] h-[52px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors shrink-0"
              >
                Send
              </button>
            </form>
          </div>
        </section>

        {/* Right column — Patient preference & clinical actions */}
        <aside className="bg-white border border-hv-border-soft rounded-[18px] p-[23px] min-h-[600px] flex flex-col justify-between">
          <div>
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              Patient preference
            </h2>
            <button
              type="button"
              onClick={() => setPreferWritten((prev) => !prev)}
              className={`mt-3 h-[48px] w-[160px] rounded-[18px] border text-[14px] transition-colors ${
                preferWritten
                  ? "bg-hv-mint-chip border-hv-sidebar-active text-[#065f46]"
                  : "bg-white border-hv-border-soft text-hv-body"
              }`}
            >
              {preferWritten ? "Prefers written" : "Visual + written"}
            </button>

            <div className="mt-6">
              <label
                htmlFor="private-clinical-notes"
                className="block text-[14px] font-bold leading-[20px] text-hv-ink mb-2"
              >
                Private clinical notes
              </label>
              <textarea
                id="private-clinical-notes"
                value={privateClinicalNotes}
                onChange={(e) => setPrivateClinicalNotes(e.target.value)}
                placeholder="Never shown to the patient."
                rows={4}
                className="w-full p-3.5 bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink placeholder:text-hv-body focus:outline-none focus:border-hv-sidebar-active"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => navigate("/doctor/visual-cards")}
              className="w-full h-[52px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
            >
              Open visual cards
            </button>
            <button
              type="button"
              onClick={() => navigate("/doctor/exam-consent")}
              className="w-full h-[52px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
            >
              Start examination
            </button>
            <button
              type="button"
              onClick={() => navigate("/doctor/show-me")}
              className="w-full h-[52px] bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors"
            >
              Check understanding
            </button>
            <button
              type="button"
              onClick={() => navigate("/doctor/care-plan")}
              className="w-full h-[52px] bg-white hover:bg-hv-mint-card/40 border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[16px] font-bold transition-colors"
            >
              Finish
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}

/**
 * 15 · Consultation Workspace and Understanding Check
 * Overview workspace pairing written conversation with the dark-emerald Show-Me Check launch card.
 */
export function ConsultationWorkspacePage() {
  const navigate = useNavigate();
  const { alert, messages } = useDoctorWorkflow();
  const latestDoctorMsg =
    [...messages].reverse().find((m) => m.sender === "doctor")?.text ??
    "Your next clinic visit is 23 November at 10:30 AM.";
  const latestPatientMsg =
    [...messages].reverse().find((m) => m.sender === "patient")?.text ??
    "Please show me the date and time in writing.";

  return (
    <div className="max-w-[940px]">
      <p className="text-[12px] font-bold tracking-[0.96px] text-hv-sidebar-active uppercase">
        CONSULTATION &nbsp;/&nbsp; HV–042
      </p>
      <h1 className="mt-2 font-serifDisplay text-[36px] sm:text-[44px] leading-tight text-hv-ink">
        Consultation workspace
      </h1>
      <p className="mt-2 text-[18px] text-hv-body">
        Anjali Perera &nbsp;·&nbsp; Communicate in writing and check the plan together.
      </p>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[480px_1fr] gap-6 items-start">
        <div className="bg-white border border-hv-border-btn rounded-[16px] p-5 min-h-[434px] flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <p className="text-[12px] font-bold tracking-[0.96px] text-hv-sidebar-active uppercase">
              WRITTEN CONVERSATION
            </p>
            <div className="bg-hv-page rounded-[16px] p-4 max-w-[382px]">
              <p className="text-[12px] font-bold tracking-[0.96px] text-hv-sidebar-active">
                DR. SILVA &nbsp;·&nbsp; 10:32
              </p>
              <p className="mt-2 text-[18px] text-hv-ink">{latestDoctorMsg}</p>
            </div>
            <div className="bg-[#d7eee2] rounded-[16px] p-4 max-w-[344px] ml-auto">
              <p className="text-[12px] font-bold tracking-[0.96px] text-hv-sidebar-active">
                ANJALI &nbsp;·&nbsp; 10:33
              </p>
              <p className="mt-2 text-[18px] text-hv-ink">{latestPatientMsg}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/doctor/private-moment")}
            className="w-full bg-hv-gold-leaf rounded-[16px] p-4 text-left hover:brightness-95 transition"
          >
            <p className="text-[18px] font-bold text-hv-ink">
              {alert.acknowledged ? "Private Moment acknowledged" : "Private Moment requested"}
            </p>
            <p className="mt-1 text-[16px] text-hv-ink">
              Arrange a one-to-one conversation with Anjali.
            </p>
          </button>
        </div>

        <div className="bg-hv-sidebar rounded-[16px] p-6 min-h-[434px] flex flex-col justify-between text-white">
          <div>
            <p className="text-[12px] font-bold tracking-[0.96px] text-hv-gold-leaf uppercase">
              SHOW-ME CHECK
            </p>
            <h2 className="mt-4 font-serifDisplay text-[32px] leading-tight text-white">
              Confirm the next visit
            </h2>
            <p className="mt-4 text-[18px] leading-relaxed text-white/95">
              Invite Anjali to choose the appointment card that matches the written plan.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/doctor/show-me")}
            className="mt-8 w-full h-[52px] bg-white border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[16px] font-bold hover:bg-hv-mint-card transition-colors"
          >
            Check understanding &nbsp;&nbsp;→
          </button>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate("/doctor/consultation/HV-042")}
          className="h-[52px] px-6 bg-white border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[16px] font-bold hover:bg-hv-mint-card/40"
        >
          ‹ &nbsp;Back
        </button>
        <button
          type="button"
          onClick={() => navigate("/doctor/summary-close")}
          className="h-[52px] px-8 bg-hv-sidebar text-white rounded-[14px] text-[16px] font-bold hover:bg-[#063b33]"
        >
          Finish consultation
        </button>
      </div>
    </div>
  );
}
