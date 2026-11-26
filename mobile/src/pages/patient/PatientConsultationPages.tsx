import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import cardBleeding from "../../assets/figma/card-bleeding.svg";
import cardBurning from "../../assets/figma/card-burning.svg";
import cardCramping from "../../assets/figma/card-cramping.svg";
import cardFever from "../../assets/figma/card-fever.svg";
import cardLowerBelly from "../../assets/figma/card-lower-belly.svg";
import examPressureFinger from "../../assets/figma/exam-pressure-finger.svg";
import iconTick from "../../assets/figma/icon-tick.svg";
import openPalm from "../../assets/figma/patient/open-palm.svg";
import privateRequestLock from "../../assets/figma/patient/private-request-lock.svg";
import smAbdomen from "../../assets/figma/patient/sm-abdomen.svg";
import smBloodDrop from "../../assets/figma/patient/sm-blood-drop.svg";
import smClosedMouth from "../../assets/figma/patient/sm-closed-mouth.svg";
import smConsentQuestion from "../../assets/figma/patient/sm-consent-question.svg";
import smDoor from "../../assets/figma/patient/sm-door.svg";
import smInjection from "../../assets/figma/patient/sm-injection.svg";
import smOpenPalm from "../../assets/figma/patient/sm-open-palm.svg";
import smRestingHand from "../../assets/figma/patient/sm-resting-hand.svg";
import { PatientPhoneShell } from "../../components/patient/PatientChrome";
import { useAuth } from "../../context/AuthContext";
import { usePatientWorkflow } from "../../context/PatientWorkflowContext";

/* 9. Private Moment Request (CL3 1:433 & CL3-1 1:2122) */
export function PrivateMomentRequestPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    privateMomentDetail,
    privateMomentStatus,
    requestPrivateMoment,
    submitSafetyAnswer,
    simulateDoctorAloneConfirm,
    resetPrivateMoment,
  } = usePatientWorkflow();

  return (
    <PatientPhoneShell onBack={() => navigate(-1)}>
      <div className="pt-2 flex min-h-[calc(100vh-140px)] sm:min-h-[700px] flex-col justify-between">
        {privateMomentStatus === "idle" ? (
          <>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#065f46]">
                {t("patient.privateMoment.eyebrow")}
              </p>
              <h1 className="mt-2 text-[25px] font-bold leading-[32px] text-[#103b34]">
                {t("patient.privateMoment.idleTitle")}
              </h1>
              <p className="mt-2 text-[14px] leading-[21px] text-[#49645b]">
                {t("patient.privateMoment.idleSubtitle")}
              </p>

              {/* Concentric emerald circular button */}
              <div className="my-7 flex justify-center">
                <button
                  type="button"
                  onClick={requestPrivateMoment}
                  className="relative flex h-[238px] w-[238px] items-center justify-center rounded-full bg-[#e3f3e9] transition-transform active:scale-[0.98]"
                >
                  <span className="flex h-[214px] w-[214px] items-center justify-center rounded-full bg-[#cde7d8]">
                    <span className="flex h-[190px] w-[190px] flex-col items-center justify-center rounded-full bg-[#065f46] px-4 text-center text-white shadow-lg">
                      <img src={openPalm} alt="" className="h-[44px] w-[44px]" />
                      <span className="mt-2 text-[18px] font-bold leading-[24px]">
                        {t("patient.privateMoment.bigButtonLine1")}
                        <br />
                        {t("patient.privateMoment.bigButtonLine2")}
                      </span>
                    </span>
                  </span>
                </button>
              </div>

              <div className="space-y-2.5">
                {[
                  t("patient.privateMoment.step1"),
                  t("patient.privateMoment.step2"),
                  t("patient.privateMoment.step3"),
                ].map((step, idx) => (
                  <div
                    key={step}
                    className="flex min-h-[48px] items-center gap-3 rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2"
                  >
                    <span className="text-[16px] font-bold text-[#065f46]">
                      {idx + 1}
                    </span>
                    <span className="text-[14px] text-[#103b34]">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mt-4 min-h-[52px] w-full rounded-[14px] px-4 py-2 font-bold text-[16px] text-[#136957] hover:bg-[#e3f3e9]/60"
            >
              {t("patient.privateMoment.notNowBtn")}
            </button>
          </>
        ) : (
          <>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#065f46]">
                {t("patient.privateMoment.eyebrow")}
              </p>

              <div className="my-5 flex justify-center">
                <div className="flex h-[220px] w-[220px] items-center justify-center rounded-full bg-[#e3f3e9]">
                  <div className="flex h-[196px] w-[196px] items-center justify-center rounded-full bg-[#cde7d8]">
                    <div className="flex h-[174px] w-[174px] flex-col items-center justify-center rounded-full bg-[#065f46] px-3 text-center text-white">
                      <span className="text-[36px] font-bold leading-none">✓</span>
                      <span className="mt-2 text-[17px] font-bold leading-[22px]">
                        {privateMomentStatus === "alone"
                          ? t("patient.privateMoment.statusAloneBadge")
                          : t("patient.privateMoment.statusSentBadge")}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <h1 className="text-[25px] font-bold leading-[32px] text-[#103b34]">
                {privateMomentStatus === "alone"
                  ? t("patient.privateMoment.aloneTitle")
                  : t("patient.privateMoment.sentTitle")}
              </h1>
              <p className="mt-2 text-[14px] leading-[21px] text-[#49645b]">
                {privateMomentStatus === "alone"
                  ? t("patient.privateMoment.aloneBody")
                  : privateMomentDetail?.stage === "ARRANGING"
                    ? t("patient.privateMoment.acknowledgedNotice")
                    : t("patient.privateMoment.sentBody")}
              </p>

              <div className="mt-4 flex items-start gap-3 rounded-[18px] bg-[#e3f3e9] p-4">
                <img src={privateRequestLock} alt="" className="h-6 w-6 shrink-0" />
                <p className="text-[14px] leading-[20px] text-[#103b34]">
                  {t("clinicalReviewGlossary.privateMomentIdentityHidden")}
                </p>
              </div>

              {privateMomentStatus === "alone" && user?.role === "PATIENT" && (
                <div className="mt-4 rounded-[16px] border border-[#d5e5dc] bg-white p-3.5 space-y-2.5">
                  <p className="text-[13px] font-bold text-[#103b34]">
                    {t("patient.privateMoment.safetyQuestionHeading")}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "SAFE", label: t("patient.privateMoment.safetySafeOption") },
                        { id: "NOT_SURE", label: t("patient.privateMoment.safetyNotSureOption") },
                        { id: "NEEDS_HELP", label: t("patient.privateMoment.safetyNeedsHelpOption") },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => void submitSafetyAnswer(opt.id)}
                        className={`min-h-[42px] rounded-[12px] border px-2 py-1 text-[12px] font-bold leading-snug ${
                          privateMomentDetail?.safetyAnswer === opt.id
                            ? "border-[#065f46] bg-[#e3f3e9] text-[#065f46]"
                            : "border-[#d5e5dc] bg-white text-[#103b34]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {privateMomentStatus === "sent" ? (
                user?.role !== "PATIENT" ? (
                  <button
                    type="button"
                    onClick={simulateDoctorAloneConfirm}
                    className="mt-4 min-h-[48px] w-full rounded-[16px] border border-[#d5e5dc] bg-[#e3f3e9] px-4 py-2 text-left text-[14px] font-semibold text-[#103b34] hover:bg-[#d5ecdf]"
                  >
                    {t("patient.privateMoment.simulateAloneBtn")}
                  </button>
                ) : null
              ) : (
                <button
                  type="button"
                  onClick={() => navigate("/patient/consultation")}
                  className="mt-4 min-h-[52px] w-full rounded-[14px] bg-[#084a40] px-4 py-2 font-bold text-[15px] text-white"
                >
                  {t("patient.privateMoment.writePrivatelyBtn")}
                </button>
              )}
            </div>

            <div className="space-y-2 pt-4">
              <button
                type="button"
                onClick={() => navigate("/patient/notes-disguise")}
                className="min-h-[48px] w-full rounded-[14px] px-4 py-2 font-bold text-[16px] text-[#136957]"
              >
                {t("patient.privateMoment.hideScreenBtn")}
              </button>
              {user?.role !== "PATIENT" && (
                <button
                  type="button"
                  onClick={resetPrivateMoment}
                  className="w-full text-center text-[12px] text-[#49645b] hover:underline"
                >
                  {t("patient.privateMoment.resetRequestBtn")}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </PatientPhoneShell>
  );
}

/* 10. Doctor–Patient Communication (CV1-W 1:454 & CV1-P 1:2363) */
export function DoctorPatientChatPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    activeAppointment,
    realtimeState,
    consultationClosed,
    chatMessages,
    sendPatientMessage,
    examPromptEvent,
    examConsentChoice,
    setExamConsentChoice,
  } = usePatientWorkflow();

  const [mode, setMode] = useState<"written" | "pictures">("written");
  const [draft, setDraft] = useState("");
  const [showExamCard, setShowExamCard] = useState(false);

  const liveDoctorExamPromptVisible =
    showExamCard || examPromptEvent?.status === "WAITING";

  const pictureCards = [
    { id: "belly", title: t("patient.chat.pictureCards.belly"), img: cardLowerBelly },
    { id: "cramp", title: t("patient.chat.pictureCards.cramp"), img: cardCramping },
    { id: "burn", title: t("patient.chat.pictureCards.burn"), img: cardBurning },
    { id: "bleed", title: t("patient.chat.pictureCards.bleed"), img: cardBleeding },
    { id: "fever", title: t("patient.chat.pictureCards.fever"), img: cardFever },
  ];

  const examOptions: { value: "yes" | "wait" | "stop"; label: string }[] = [
    { value: "yes", label: t("patient.chat.examChoiceYes") },
    { value: "wait", label: t("patient.chat.examChoiceWait") },
    { value: "stop", label: t("patient.chat.examChoiceStop") },
  ];

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    // Preserve user-entered text strictly untranslated
    sendPatientMessage(draft);
    setDraft("");
  };

  return (
    <PatientPhoneShell onBack={() => navigate("/patient/dashboard")}>
      <div className="flex min-h-[calc(100vh-140px)] sm:min-h-[700px] flex-col justify-between pt-1">
        {/* Doctor header */}
        <div className="flex items-start justify-between gap-2 border-b border-[#e7f0eb] pb-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-[#136957] text-[15px] font-bold text-white">
              MS
            </div>
            <div className="min-w-0">
              <p className="text-[16px] font-bold text-[#103b34] truncate">
                {user?.role === "PATIENT" && activeAppointment
                  ? activeAppointment.doctor.fullName
                  : t("patient.dashboard.doctorName")}
              </p>
              <p className="text-[12px] text-[#49645b] leading-snug">
                {user?.role === "PATIENT" && activeAppointment
                  ? activeAppointment.clinic.name
                  : t("patient.chat.doctorClinicRoom")}
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-[12px] border border-[#d5e5dc] bg-[#e3f3e9] px-2.5 py-0.5 text-[11px] text-[#103b34]">
            {user?.role === "PATIENT"
              ? consultationClosed
                ? t("patient.chat.sessionClosedBadge")
                : realtimeState === "connected"
                  ? t("patient.chat.connectedLive")
                  : t("patient.chat.reconnectingPolling")
              : t("patient.chat.connectedDemo")}
          </span>
        </div>

        {/* Mode segmented toggle */}
        <div className="mt-2.5 grid min-h-[52px] grid-cols-2 gap-1 rounded-[18px] bg-[#e3f3e9] p-1">
          <button
            type="button"
            onClick={() => setMode("written")}
            className={`rounded-[15px] px-2 py-2 text-[14px] font-bold transition-colors leading-snug ${
              mode === "written"
                ? "bg-white text-[#103b34] shadow-sm"
                : "text-[#49645b]"
            }`}
          >
            {t("patient.chat.tabWritten")}
          </button>
          <button
            type="button"
            onClick={() => setMode("pictures")}
            className={`rounded-[15px] px-2 py-2 text-[14px] font-bold transition-colors leading-snug ${
              mode === "pictures"
                ? "bg-white text-[#103b34] shadow-sm"
                : "text-[#49645b]"
            }`}
          >
            {t("patient.chat.tabPictures")}
          </button>
        </div>

        {/* Thread or Picture Grid */}
        <div className="my-2.5 flex-1 overflow-y-auto space-y-2.5 pr-1 max-h-[340px]">
          {mode === "pictures" && (
            <div className="grid grid-cols-2 gap-2 pb-2">
              {pictureCards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    sendPatientMessage(
                      t("patient.chat.sentPicturePrefix", { title: card.title }),
                      card.title,
                      card.id,
                    );
                    setMode("written");
                  }}
                  className="flex flex-col items-center rounded-[16px] border border-[#d5e5dc] bg-white p-2.5 text-center hover:border-[#136957] hover:bg-[#e3f3e9]/35"
                >
                  <img src={card.img} alt={card.title} className="h-[46px] w-[46px]" />
                  <span className="mt-1.5 text-[13px] font-bold text-[#103b34] leading-snug">
                    {card.title}
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowExamCard(!showExamCard)}
                className="flex flex-col items-center justify-center rounded-[16px] border border-dashed border-[#136957] bg-[#e3f3e9]/50 p-2.5 text-center"
              >
                <span className="text-[20px] font-bold text-[#065f46]">✋</span>
                <span className="mt-1 text-[13px] font-bold text-[#065f46] leading-snug">
                  {t("patient.chat.examChoiceCardLabel")}
                </span>
              </button>
            </div>
          )}

          {liveDoctorExamPromptVisible && (
            <div className="rounded-[16px] border border-[#136957] bg-[#fff5db] p-3.5 space-y-2">
              <p className="text-[12px] font-bold uppercase tracking-[1px] text-[#065f46]">
                {t("patient.chat.examChoiceCardLabel")}
              </p>
              <p className="text-[14px] text-[#103b34]">
                {t("patient.chat.examPromptDefaultText")}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {examOptions.map((choice) => (
                  <button
                    key={choice.value}
                    type="button"
                    disabled={consultationClosed}
                    onClick={() => setExamConsentChoice(choice.value)}
                    className={`min-h-[40px] rounded-[12px] px-1.5 py-1 font-bold text-[12px] uppercase border leading-tight ${
                      examConsentChoice === choice.value
                        ? choice.value === "stop"
                          ? "bg-[#b93d3e] text-white border-[#b93d3e]"
                          : "bg-[#065f46] text-white border-[#065f46]"
                        : "bg-white text-[#103b34] border-[#c6d9ce]"
                    }`}
                  >
                    {choice.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] font-semibold text-[#103b34]">
                {t("patient.chat.examCommAidNotice")}
              </p>
              <p className="text-[11px] text-[#49645b]">
                {t("clinicalReviewGlossary.examConsentCanChangeMind")}
              </p>
            </div>
          )}

          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-[18px] border p-2.5 text-[14px] ${
                msg.sender === "patient"
                  ? "ml-8 border-[#136957]/40 bg-[#e3f3e9]"
                  : "mr-6 border-[#c6d9ce] bg-white"
              }`}
            >
              <p className="text-[#103b34] leading-[21px] break-words">{msg.text}</p>
              <p className="mt-1 text-[12px] text-[#49645b]">
                {msg.timestamp} · {msg.senderLabel}
                {msg.sender === "patient" && msg.deliveryStatus
                  ? ` · ${
                      msg.deliveryStatus === "READ"
                        ? t("patient.chat.deliveryRead")
                        : t("patient.chat.deliveryDelivered")
                    }`
                  : ""}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom quick replies, composer, and tool row */}
        <div className="space-y-2 pt-1">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => sendPatientMessage(t("patient.chat.quickStomach"))}
              className="min-h-[44px] rounded-[16px] border border-[#136957] bg-white px-3 py-1.5 text-left text-[12px] leading-snug text-[#136957] hover:bg-[#e3f3e9]/45"
            >
              {t("patient.chat.quickStomach")}
            </button>
            <button
              type="button"
              onClick={() => sendPatientMessage(t("patient.chat.quickNotUnderstand"))}
              className="min-h-[44px] rounded-[16px] border border-[#136957] bg-white px-3 py-1.5 text-left text-[12px] leading-snug text-[#136957] hover:bg-[#e3f3e9]/45"
            >
              {t("patient.chat.quickNotUnderstand")}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (mode === "written") {
                sendPatientMessage(t("patient.chat.askPictures"));
                setMode("pictures");
              } else {
                sendPatientMessage(t("patient.chat.askWords"));
                setMode("written");
              }
            }}
            className="min-h-[44px] w-full rounded-[16px] border border-[#136957] bg-white px-3 py-1.5 text-left text-[13px] leading-snug text-[#136957] hover:bg-[#e3f3e9]/45"
          >
            {mode === "written"
              ? t("patient.chat.askPictures")
              : t("patient.chat.askWords")}
          </button>

          <form onSubmit={handleSend} className="flex gap-2">
            <input
              value={draft}
              disabled={consultationClosed}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t("patient.chat.composerPlaceholder")}
              className="h-[52px] flex-1 rounded-[18px] border border-[#c6d9ce] bg-white px-3.5 text-[14px] text-[#103b34] outline-none focus:border-[#136957] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={consultationClosed}
              aria-label={t("patient.chat.sendAria")}
              className="h-[52px] w-[52px] shrink-0 rounded-full bg-[#084a40] text-[18px] font-bold text-white hover:bg-[#136957] disabled:opacity-60"
            >
              ➤
            </button>
          </form>

          {/* Tool Row */}
          <div className="grid grid-cols-3 gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => navigate("/patient/health-card")}
              className="min-h-[44px] rounded-[14px] border border-[#c6d9ce] bg-white px-1.5 py-1.5 text-[11px] leading-tight text-[#136957] font-medium hover:bg-[#f6f9f4]"
            >
              {t("patient.chat.toolHealthCard")}
            </button>
            <button
              type="button"
              onClick={() => navigate("/patient/private-moment")}
              className="min-h-[44px] rounded-[14px] border border-[#c6d9ce] bg-white px-1.5 py-1.5 text-[11px] leading-tight text-[#136957] font-medium hover:bg-[#f6f9f4]"
            >
              {t("patient.chat.toolTakeMoment")}
            </button>
            <button
              type="button"
              onClick={() => navigate("/patient/show-me")}
              className="min-h-[44px] rounded-[14px] border border-[#c6d9ce] bg-white px-1.5 py-1.5 text-[11px] leading-tight text-[#136957] font-medium hover:bg-[#f6f9f4]"
            >
              {t("patient.chat.toolShowMe")}
            </button>
          </div>
        </div>
      </div>
    </PatientPhoneShell>
  );
}

/* 11. Show-Me Check (SM0 1:480, SM1 1:2948, SM2 1:2973, RE1 1:3025, SM3 1:2998) */
export function ShowMeCheckPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
    showMeStep,
    setShowMeStep,
    answerShowMeQ1,
    answerShowMeQ2,
    resetShowMe,
  } = usePatientWorkflow();

  return (
    <PatientPhoneShell onBack={() => navigate("/patient/consultation")}>
      <div className="flex min-h-[calc(100vh-140px)] sm:min-h-[700px] flex-col justify-between pt-2">
        {showMeStep === "intro" && (
          <>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
                {t("patient.showMe.introEyebrow")}
              </p>
              <h1 className="mt-2 text-[28px] font-bold leading-[1.25] text-[#103b34]">
                {t("patient.showMe.introTitle")}
              </h1>
              <p className="mt-3 text-[16px] leading-[24px] text-[#49645b]">
                {t("patient.showMe.introBody")}
              </p>

              <div className="mt-7 space-y-5">
                {[
                  t("patient.showMe.introPoint1"),
                  t("patient.showMe.introPoint2"),
                ].map((line, i) => (
                  <div key={line} className="flex items-start gap-4">
                    <span className="text-[20px] font-bold text-[#136957]">
                      {i + 1}
                    </span>
                    <span className="text-[15px] leading-[22px] text-[#103b34]">
                      {line}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-6 rounded-[12px] border border-[#d8b86f] bg-[#fff5db] p-3 text-[12px] text-[#103b34] leading-snug">
                {t("clinicalReviewGlossary.showMeNotConsentTitle")}{" "}
                {t("clinicalReviewGlossary.showMeNotConsentPlain")}
              </p>
            </div>

            <div className="space-y-2.5 pt-6">
              <button
                type="button"
                onClick={() => setShowMeStep("q1")}
                className="min-h-[52px] w-full rounded-[14px] bg-[#084a40] px-4 py-2 font-bold text-[16px] text-white"
              >
                {t("patient.showMe.startBtn")}
              </button>
              <button
                type="button"
                onClick={() => setShowMeStep("q1_clarify")}
                className="min-h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white px-4 py-2 font-bold text-[15px] text-[#136957]"
              >
                {t("patient.showMe.explainFirstBtn")}
              </button>
            </div>
          </>
        )}

        {showMeStep === "q1" && (
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
              {t("patient.showMe.q1Eyebrow")}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <div className="h-[8px] rounded-[4px] bg-[#065f46]" />
              <div className="h-[8px] rounded-[4px] bg-[#d5e5dc]" />
            </div>

            <h1 className="mt-4 text-[28px] font-bold leading-[1.25] text-[#103b34]">
              {t("patient.showMe.q1Title")}
            </h1>
            <p className="mt-2 text-[16px] text-[#49645b]">
              {t("patient.showMe.q1Prompt")}
            </p>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => answerShowMeQ1("stomach")}
                className="flex min-h-[92px] w-full items-center gap-4 rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2.5 text-left hover:border-[#136957]"
              >
                <div className="relative flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smAbdomen} alt="" className="h-9 w-9" />
                  <img
                    src={smRestingHand}
                    alt=""
                    className="absolute bottom-3 left-2.5 h-4 w-6"
                  />
                  <img
                    src={smConsentQuestion}
                    alt=""
                    className="absolute right-2 top-2 h-3 w-2"
                  />
                </div>
                <span className="text-[15px] font-bold text-[#103b34] leading-snug">
                  {t("patient.showMe.q1OptStomach")}
                </span>
              </button>

              <button
                type="button"
                onClick={() => answerShowMeQ1("injection")}
                className="flex min-h-[92px] w-full items-center gap-4 rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2.5 text-left hover:border-[#136957]"
              >
                <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smInjection} alt="" className="h-10 w-10" />
                </div>
                <span className="text-[15px] font-bold text-[#103b34] leading-snug">
                  {t("patient.showMe.q1OptInjection")}
                </span>
              </button>

              <button
                type="button"
                onClick={() => answerShowMeQ1("blood")}
                className="flex min-h-[92px] w-full items-center gap-4 rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2.5 text-left hover:border-[#136957]"
              >
                <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smBloodDrop} alt="" className="h-9 w-9" />
                </div>
                <span className="text-[15px] font-bold text-[#103b34] leading-snug">
                  {t("patient.showMe.q1OptBlood")}
                </span>
              </button>

              <button
                type="button"
                onClick={() => answerShowMeQ1("unsure")}
                className="mt-4 min-h-[50px] w-full rounded-[14px] border border-dashed border-[#9ab4a6] px-4 py-2 font-bold text-[15px] text-[#103b34]"
              >
                {t("patient.showMe.unsureBtn")}
              </button>
            </div>
          </div>
        )}

        {showMeStep === "q1_clarify" && (
          <>
            <div className="space-y-4">
              <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
                {t("patient.showMe.clarifyEyebrow")}
              </p>
              <h1 className="text-[28px] font-bold leading-[1.25] text-[#103b34]">
                {t("patient.showMe.q1ClarifyTitle")}
              </h1>
              <p className="text-[16px] text-[#49645b]">
                {t("patient.showMe.q1ClarifySub")}
              </p>

              <div className="flex items-center gap-3.5 rounded-[18px] border border-[#d5e5dc] bg-white p-3.5">
                <div className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smAbdomen} alt="" className="h-9 w-9" />
                </div>
                <div>
                  <p className="text-[16px] font-bold text-[#103b34]">
                    {t("patient.showMe.q1Step1Title")}
                  </p>
                  <p className="text-[14px] text-[#49645b]">
                    {t("patient.showMe.q1Step1Body")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-[18px] border border-[#d5e5dc] bg-white p-3.5">
                <div className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={examPressureFinger} alt="" className="h-8 w-8" />
                </div>
                <div>
                  <p className="text-[16px] font-bold text-[#103b34]">
                    {t("patient.showMe.q1Step2Title")}
                  </p>
                  <p className="text-[14px] text-[#49645b]">
                    {t("patient.showMe.q1Step2Body")}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMeStep("q1")}
              className="min-h-[52px] w-full rounded-[14px] bg-[#084a40] px-4 py-2 font-bold text-[15px] text-white"
            >
              {t("patient.showMe.tryQ1AgainBtn")}
            </button>
          </>
        )}

        {showMeStep === "q2" && (
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
              {t("patient.showMe.q2Eyebrow")}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <div className="h-[8px] rounded-[4px] bg-[#065f46]" />
              <div className="h-[8px] rounded-[4px] bg-[#065f46]" />
            </div>

            <h1 className="mt-4 text-[28px] font-bold leading-[1.25] text-[#103b34]">
              {t("patient.showMe.q2Title")}
            </h1>
            <p className="mt-2 text-[16px] text-[#49645b]">
              {t("patient.showMe.q2Prompt")}
            </p>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => answerShowMeQ2("stop")}
                className="flex min-h-[92px] w-full items-center gap-4 rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2.5 text-left hover:border-[#136957]"
              >
                <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smOpenPalm} alt="" className="h-9 w-9" />
                </div>
                <span className="text-[15px] font-bold text-[#103b34] leading-snug">
                  {t("patient.showMe.q2OptStop")}
                </span>
              </button>

              <button
                type="button"
                onClick={() => answerShowMeQ2("quiet")}
                className="flex min-h-[92px] w-full items-center gap-4 rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2.5 text-left hover:border-[#136957]"
              >
                <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smClosedMouth} alt="" className="h-9 w-9" />
                </div>
                <span className="text-[15px] font-bold text-[#103b34] leading-snug">
                  {t("patient.showMe.q2OptQuiet")}
                </span>
              </button>

              <button
                type="button"
                onClick={() => answerShowMeQ2("leave")}
                className="flex min-h-[92px] w-full items-center gap-4 rounded-[18px] border border-[#d5e5dc] bg-white px-4 py-2.5 text-left hover:border-[#136957]"
              >
                <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smDoor} alt="" className="h-9 w-9" />
                </div>
                <span className="text-[15px] font-bold text-[#103b34] leading-snug">
                  {t("patient.showMe.q2OptLeave")}
                </span>
              </button>

              <button
                type="button"
                onClick={() => answerShowMeQ2("unsure")}
                className="mt-4 min-h-[50px] w-full rounded-[14px] border border-dashed border-[#9ab4a6] px-4 py-2 font-bold text-[15px] text-[#103b34]"
              >
                {t("patient.showMe.unsureBtn")}
              </button>
            </div>
          </div>
        )}

        {showMeStep === "q2_clarify" && (
          <>
            <div className="space-y-4">
              <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
                {t("patient.showMe.clarifyEyebrow")}
              </p>
              <h1 className="text-[28px] font-bold leading-[1.25] text-[#103b34]">
                {t("patient.showMe.q2ClarifyTitle")}
              </h1>
              <div className="flex items-center gap-3.5 rounded-[18px] border border-[#d5e5dc] bg-white p-4">
                <div className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smOpenPalm} alt="" className="h-9 w-9" />
                </div>
                <div>
                  <p className="text-[16px] font-bold text-[#103b34]">
                    {t("patient.showMe.q2ClarifyCardTitle")}
                  </p>
                  <p className="text-[14px] text-[#49645b]">
                    {t("patient.showMe.q2ClarifyCardBody")}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMeStep("q2")}
              className="min-h-[52px] w-full rounded-[14px] bg-[#084a40] px-4 py-2 font-bold text-[15px] text-white"
            >
              {t("patient.showMe.tryQ2AgainBtn")}
            </button>
          </>
        )}

        {showMeStep === "result" && (
          <>
            <div>
              <span className="inline-flex min-h-[32px] items-center rounded-[12px] bg-[#e3f3e9] px-3 py-1.5 text-[12px] font-medium text-[#136957] leading-snug">
                {t("clinicalReviewGlossary.showMeNotConsentBadge")}
              </span>

              <div className="mt-5 flex h-[84px] w-[84px] items-center justify-center rounded-[24px] bg-[#e3f3e9]">
                <img src={iconTick} alt="" className="h-10 w-10" />
              </div>

              <h1 className="mt-5 text-[28px] font-bold leading-[1.25] text-[#103b34]">
                {t("patient.showMe.resultTitle")}
              </h1>
              <p className="mt-3 text-[16px] leading-[24px] text-[#49645b]">
                {t("patient.showMe.resultSubtitle")}
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-[20px] font-bold text-[#136957]">1</span>
                  <span className="text-[15px] text-[#103b34]">
                    {t("patient.showMe.resultQ1Done")}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[20px] font-bold text-[#136957]">2</span>
                  <span className="text-[15px] text-[#103b34]">
                    {t("patient.showMe.resultQ2Done")}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-6">
              <button
                type="button"
                onClick={() => navigate("/patient/care-summary")}
                className="min-h-[52px] w-full rounded-[14px] bg-[#084a40] px-4 py-2 font-bold text-[16px] text-white"
              >
                {t("patient.showMe.resultContinueBtn")}
              </button>
              <button
                type="button"
                onClick={resetShowMe}
                className="min-h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white px-4 py-2 font-bold text-[16px] text-[#136957]"
              >
                {t("patient.showMe.resultBackBtn")}
              </button>
            </div>
          </>
        )}
      </div>
    </PatientPhoneShell>
  );
}
