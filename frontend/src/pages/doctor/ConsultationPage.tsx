import { useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";
import { mockApi } from "../../services/mockApi";
import type { Appointment } from "@hervoice/shared";

/**
 * D6 · Consultation & D6-S · Message Sent + 15 · Consultation Workspace
 */
export function ConsultationPage() {
  const { id = "HV-042" } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    appointments,
    messages,
    sendMessage,
    privateClinicalNotes,
    setPrivateClinicalNotes,
    realtimeState,
    consultationClosed,
  } = useDoctorWorkflow();

  const [appointment, setAppointment] = useState<Appointment | undefined>();
  const [draft, setDraft] = useState("");
  const [preferWritten, setPreferWritten] = useState(true);
  const threadEndRef = useRef<HTMLDivElement>(null);

  const quickReplies: { key: string; label: string; highlighted?: boolean }[] = [
    { key: "hurt", label: t("doctor.consultation.quickReplies.hurt") },
    {
      key: "showAgain",
      label: t("doctor.consultation.quickReplies.showAgain"),
      highlighted: true,
    },
    { key: "yes", label: t("doctor.consultation.quickReplies.yes") },
    { key: "wait", label: t("doctor.consultation.quickReplies.wait") },
    {
      key: "needMoment",
      label: t("doctor.consultation.quickReplies.needMoment"),
      highlighted: true,
    },
    { key: "notUnderstand", label: t("doctor.consultation.quickReplies.notUnderstand") },
  ];

  useEffect(() => {
    if (user?.role === "DOCTOR" && appointments.length > 0) {
      const matched =
        appointments.find((a) => a.visitCode === id || a.id === id) ??
        appointments[0];
      setAppointment(matched);
      return;
    }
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
          communication: t("doctor.consultation.patientPrefBody"),
          status: "Checked in",
        },
      );
    });
  }, [id, t, user?.role, appointments]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    // User-entered doctor message stays strictly untranslated
    sendMessage(draft, "doctor");
    setDraft("");
  };

  const patientFirstName = appointment?.patient.split(" ")[0] ?? "Anjali";

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
        <div>
          <h1 className="text-[32px] sm:text-[42px] font-bold leading-[1.15] tracking-[-1.2px] text-hv-ink">
            {t("doctor.consultation.title")}
          </h1>
          <p className="mt-1 text-[16px] sm:text-[18px] leading-[27px] text-hv-body">
            {t("doctor.consultation.writtenConversationTitle")} ·{" "}
            {user?.role === "DOCTOR"
              ? consultationClosed
                ? t("doctor.consultation.sessionClosedNotice")
                : realtimeState === "connected"
                  ? t("doctor.consultation.connectedLive")
                  : t("doctor.consultation.pollingFallback")
              : t("doctor.approvedSummary.timeRemainingValue")}
          </p>
        </div>

        <Link
          to="/doctor/workspace"
          className="min-h-[48px] px-4 py-2 rounded-[14px] inline-flex items-center justify-center text-[15px] font-bold text-hv-sidebar-active hover:bg-hv-mint-card transition-colors shrink-0"
        >
          {t("doctor.consultation.openWorkspaceLink")}
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,544px)_minmax(320px,392px)] gap-[24px] items-start">
        {/* Left column — Written conversation */}
        <section
          aria-label={t("doctor.consultation.writtenConversationTitle")}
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
                      {msg.cardTitle}
                    </span>
                  )}
                  <p className="text-[14px] leading-[21px] text-hv-ink break-words">
                    {msg.text}
                  </p>
                  <p className="mt-0.5 text-[12px] leading-[18px] text-hv-body">
                    {msg.senderLabel} · {msg.timestamp}
                    {isDoctor && msg.deliveryStatus
                      ? ` · ${
                          msg.deliveryStatus === "READ"
                            ? t("doctor.consultation.deliveryRead")
                            : t("doctor.consultation.deliveryDelivered")
                        }`
                      : ""}
                  </p>
                </div>
              );
            })}
            <div ref={threadEndRef} />
          </div>

          {/* Patient quick-reply simulation chips (hidden when live Doctor authenticated) */}
          <div className="mt-4">
            {user?.role !== "DOCTOR" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {quickReplies.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => sendMessage(chip.label, "patient", true)}
                    title={t("doctor.consultation.quickRepliesLabel")}
                    className={`min-h-[48px] px-4 py-2 rounded-[18px] border text-[13px] leading-snug text-center transition-colors ${
                      chip.highlighted
                        ? "bg-hv-status-checked-bg border-hv-gold-border text-[#6e4a06] hover:bg-[#ffefc2]"
                        : "bg-white border-hv-border-soft text-[#065f46] hover:bg-hv-mint-card/50"
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSend} className="mt-4 flex items-center gap-3">
              <label htmlFor="consultation-message-box" className="sr-only">
                {`${t("doctor.consultation.composerPlaceholder")} (${patientFirstName})`}
              </label>
              <input
                id="consultation-message-box"
                type="text"
                value={draft}
                disabled={consultationClosed}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t("doctor.consultation.composerPlaceholder")}
                className="flex-1 h-[48px] px-[15px] bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink placeholder:text-hv-body focus:outline-none focus:border-hv-sidebar-active focus:ring-2 focus:ring-hv-mint-chip disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={consultationClosed}
                className="min-w-[104px] min-h-[52px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[16px] font-bold transition-colors shrink-0 disabled:opacity-60"
              >
                {t("doctor.consultation.sendBtn")}
              </button>
            </form>
          </div>
        </section>

        {/* Right column — Patient preference & clinical actions */}
        <aside className="bg-white border border-hv-border-soft rounded-[18px] p-[23px] min-h-[600px] flex flex-col justify-between">
          <div>
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              {t("doctor.consultation.patientPrefHeading")}
            </h2>
            <button
              type="button"
              onClick={() => setPreferWritten((prev) => !prev)}
              className={`mt-3 min-h-[48px] min-w-[160px] px-4 py-2 rounded-[18px] border text-[13px] transition-colors ${
                preferWritten
                  ? "bg-hv-mint-chip border-hv-sidebar-active text-[#065f46] font-semibold"
                  : "bg-white border-hv-border-soft text-hv-body"
              }`}
            >
              {preferWritten
                ? t("doctor.approvedSummary.badgeWritten")
                : t("doctor.approvedSummary.commNeedsText")}
            </button>

            <div className="mt-6">
              <label
                htmlFor="private-clinical-notes"
                className="block text-[14px] font-bold leading-[20px] text-hv-ink mb-2"
              >
                {t("doctor.consultation.notesTitle")}
              </label>
              <textarea
                id="private-clinical-notes"
                value={privateClinicalNotes}
                onChange={(e) => setPrivateClinicalNotes(e.target.value)}
                placeholder={t("doctor.consultation.notesPlaceholder")}
                rows={4}
                className="w-full p-3.5 bg-white border border-hv-border-soft rounded-[12px] text-[14px] text-hv-ink placeholder:text-hv-body focus:outline-none focus:border-hv-sidebar-active"
              />
              <p className="mt-1 text-[12px] text-hv-muted">
                {t("doctor.consultation.notesSub")}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => navigate("/doctor/visual-cards")}
              className="w-full min-h-[52px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[15px] font-bold transition-colors leading-snug"
            >
              {t("doctor.consultation.toolVisualCards")}
            </button>
            <button
              type="button"
              onClick={() => navigate("/doctor/exam-consent")}
              className="w-full min-h-[52px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[15px] font-bold transition-colors leading-snug"
            >
              {t("doctor.consultation.toolStartExam")}
            </button>
            <button
              type="button"
              onClick={() => navigate("/doctor/show-me")}
              className="w-full min-h-[52px] px-4 py-2 bg-hv-sidebar hover:bg-[#063b33] text-white rounded-[14px] text-[15px] font-bold transition-colors leading-snug"
            >
              {t("doctor.consultation.toolCheckUnderstanding")}
            </button>
            <button
              type="button"
              onClick={() => navigate("/doctor/care-plan")}
              className="w-full min-h-[52px] px-4 py-2 bg-white hover:bg-hv-mint-card/40 border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[15px] font-bold transition-colors leading-snug"
            >
              {t("doctor.consultation.toolFinish")}
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}

/**
 * 15 · Consultation Workspace and Understanding Check
 */
export function ConsultationWorkspacePage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { alert, messages } = useDoctorWorkflow();
  const latestDoctorMsg =
    [...messages].reverse().find((m) => m.sender === "doctor")?.text ??
    t("doctor.sharedPreview.accessibilityPreviewSample");
  const latestPatientMsg =
    [...messages].reverse().find((m) => m.sender === "patient")?.text ??
    t("doctor.consultation.quickReplies.showAgain");

  return (
    <div className="max-w-[940px]">
      <p className="text-[12px] font-bold tracking-[0.96px] text-hv-sidebar-active uppercase">
        {t("doctor.layout.nav.consultation")} &nbsp;/&nbsp; HV–042
      </p>
      <h1 className="mt-2 font-serifDisplay text-[36px] sm:text-[42px] leading-tight text-hv-ink">
        {t("doctor.consultation.workspaceTitle")}
      </h1>
      <p className="mt-2 text-[18px] text-hv-body">
        {t("doctor.consultation.workspaceSubtitle")}
      </p>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[480px_1fr] gap-6 items-start">
        <div className="bg-white border border-hv-border-btn rounded-[16px] p-5 min-h-[434px] flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <p className="text-[12px] font-bold tracking-[0.96px] text-hv-sidebar-active uppercase">
              {t("doctor.consultation.writtenConversationTitle")}
            </p>
            <div className="bg-hv-page rounded-[16px] p-4 max-w-[382px]">
              <p className="text-[12px] font-bold tracking-[0.96px] text-hv-sidebar-active">
                {t("doctor.sharedPreview.defaultDoctorName")} · 10:32
              </p>
              <p className="mt-2 text-[17px] text-hv-ink break-words">
                {latestDoctorMsg}
              </p>
            </div>
            <div className="bg-[#d7eee2] rounded-[16px] p-4 max-w-[344px] ml-auto">
              <p className="text-[12px] font-bold tracking-[0.96px] text-hv-sidebar-active">
                Anjali · 10:33
              </p>
              <p className="mt-2 text-[17px] text-hv-ink break-words">
                {latestPatientMsg}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/doctor/private-moment")}
            className="w-full bg-hv-gold-leaf rounded-[16px] p-4 text-left hover:brightness-95 transition"
          >
            <p className="text-[18px] font-bold text-hv-ink">
              {alert.acknowledged
                ? t("doctor.privateMomentCard.acknowledgedSuffix")
                : t("doctor.privateMomentCard.requestedTitle")}
            </p>
            <p className="mt-1 text-[16px] text-hv-ink">
              {t("doctor.privateMoment.askedToSpeakAlone")}
            </p>
          </button>
        </div>

        <div className="bg-hv-sidebar rounded-[16px] p-6 min-h-[434px] flex flex-col justify-between text-white">
          <div>
            <p className="text-[12px] font-bold tracking-[0.96px] text-hv-gold-leaf uppercase">
              {t("doctor.showMe.title")}
            </p>
            <h2 className="mt-4 font-serifDisplay text-[32px] leading-tight text-white">
              {t("doctor.consultation.confirmNextVisitBtn")}
            </h2>
            <p className="mt-4 text-[18px] leading-relaxed text-white/95">
              {t("doctor.consultation.examSupportSub")}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/doctor/show-me")}
            className="mt-8 w-full min-h-[52px] px-4 py-2 bg-white border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[16px] font-bold hover:bg-hv-mint-card transition-colors"
          >
            {t("doctor.consultation.toolCheckUnderstanding")} &nbsp;&nbsp;→
          </button>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate("/doctor/consultation/HV-042")}
          className="min-h-[52px] px-6 py-2 bg-white border border-hv-border-btn text-hv-sidebar-active rounded-[14px] text-[16px] font-bold hover:bg-hv-mint-card/40"
        >
          ‹ &nbsp;{t("common.back")}
        </button>
        <button
          type="button"
          onClick={() => navigate("/doctor/summary-close")}
          className="min-h-[52px] px-8 py-2 bg-hv-sidebar text-white rounded-[14px] text-[16px] font-bold hover:bg-[#063b33]"
        >
          {t("doctor.consultation.finishConsultationBtn")}
        </button>
      </div>
    </div>
  );
}
