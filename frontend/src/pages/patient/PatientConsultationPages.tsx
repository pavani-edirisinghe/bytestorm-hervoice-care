import { useState, type FormEvent } from "react";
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
import { usePatientWorkflow } from "../../context/PatientWorkflowContext";

/* 9. Private Moment Request (CL3 1:433 & CL3-1 1:2122) */
export function PrivateMomentRequestPage() {
  const navigate = useNavigate();
  const {
    privateMomentStatus,
    requestPrivateMoment,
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
                PRIVATE MOMENT
              </p>
              <h1 className="mt-2 text-[25px] font-bold leading-[32px] text-[#103b34]">
                Need a moment with your doctor?
              </h1>
              <p className="mt-2 text-[14px] leading-[21px] text-[#49645b]">
                Tap once. Your doctor will quietly ask to speak with you alone. Nothing is said out loud.
              </p>

              {/* Concentric emerald circular button matching BigMomentButton (1:7174) */}
              <div className="my-7 flex justify-center">
                <button
                  type="button"
                  onClick={requestPrivateMoment}
                  className="relative flex h-[238px] w-[238px] items-center justify-center rounded-full bg-[#e3f3e9] transition-transform active:scale-[0.98]"
                >
                  <span className="flex h-[214px] w-[214px] items-center justify-center rounded-full bg-[#cde7d8]">
                    <span className="flex h-[190px] w-[190px] flex-col items-center justify-center rounded-full bg-[#065f46] px-4 text-center text-white shadow-lg">
                      <img src={openPalm} alt="" className="h-[44px] w-[44px]" />
                      <span className="mt-2 text-[20px] font-bold leading-[26px]">
                        Ask for a
                        <br />
                        private moment
                      </span>
                    </span>
                  </span>
                </button>
              </div>

              <div className="space-y-2.5">
                {[
                  "You tap the button",
                  "Only your doctor sees the request",
                  "The doctor asks others to step out",
                ].map((step, idx) => (
                  <div
                    key={step}
                    className="flex h-[48px] items-center gap-3 rounded-[18px] border border-[#d5e5dc] bg-white px-4"
                  >
                    <span className="text-[16px] font-bold text-[#065f46]">{idx + 1}</span>
                    <span className="text-[14px] text-[#103b34]">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mt-4 h-[52px] w-full rounded-[14px] font-bold text-[16px] text-[#136957] hover:bg-[#e3f3e9]/60"
            >
              Not now
            </button>
          </>
        ) : (
          <>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#065f46]">
                PRIVATE MOMENT
              </p>

              <div className="my-5 flex justify-center">
                <div className="flex h-[220px] w-[220px] items-center justify-center rounded-full bg-[#e3f3e9]">
                  <div className="flex h-[196px] w-[196px] items-center justify-center rounded-full bg-[#cde7d8]">
                    <div className="flex h-[174px] w-[174px] flex-col items-center justify-center rounded-full bg-[#065f46] text-center text-white">
                      <span className="text-[36px] font-bold leading-none">✓</span>
                      <span className="mt-2 text-[20px] font-bold leading-[26px]">
                        {privateMomentStatus === "alone"
                          ? "You are alone"
                          : "Request sent"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <h1 className="text-[25px] font-bold leading-[32px] text-[#103b34]">
                {privateMomentStatus === "alone"
                  ? "Room is private now"
                  : "Your request was sent"}
              </h1>
              <p className="mt-2 text-[14px] leading-[21px] text-[#49645b]">
                {privateMomentStatus === "alone"
                  ? "Simulated clinic check: everyone else has stepped out. You can write or use Private Moment check."
                  : "Your doctor will ask to speak with you alone. You do not need to do anything."}
              </p>

              <div className="mt-4 flex items-start gap-3 rounded-[18px] bg-[#e3f3e9] p-4">
                <img src={privateRequestLock} alt="" className="h-6 w-6 shrink-0" />
                <p className="text-[14px] leading-[20px] text-[#103b34]">
                  This message does not show your name or the reason. (Simulated request)
                </p>
              </div>

              {privateMomentStatus === "sent" ? (
                <button
                  type="button"
                  onClick={simulateDoctorAloneConfirm}
                  className="mt-4 h-[48px] w-full rounded-[16px] border border-[#d5e5dc] bg-[#e3f3e9] px-4 text-left text-[14px] font-semibold text-[#103b34] hover:bg-[#d5ecdf]"
                >
                  Waiting for your doctor · Tap to simulate “Alone now” →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    resetPrivateMoment();
                    navigate("/patient/consultation");
                  }}
                  className="mt-4 h-[52px] w-full rounded-[14px] bg-[#084a40] font-bold text-[15px] text-white"
                >
                  Write privately with Dr. Silva
                </button>
              )}
            </div>

            <div className="space-y-2 pt-4">
              <button
                type="button"
                onClick={() => navigate("/patient/notes-disguise")}
                className="h-[48px] w-full rounded-[14px] font-bold text-[16px] text-[#136957]"
              >
                Hide this screen
              </button>
              <button
                type="button"
                onClick={resetPrivateMoment}
                className="w-full text-center text-[12px] text-[#49645b] hover:underline"
              >
                Reset simulated request
              </button>
            </div>
          </>
        )}
      </div>
    </PatientPhoneShell>
  );
}

/* 10. Doctor–Patient Communication (CV1-W 1:454 & CV1-P 1:2363) */
const PICTURE_CARDS = [
  { id: "belly", title: "Lower belly pain", img: cardLowerBelly },
  { id: "cramp", title: "Cramping", img: cardCramping },
  { id: "burn", title: "Burning pain", img: cardBurning },
  { id: "bleed", title: "Bleeding", img: cardBleeding },
  { id: "fever", title: "Fever", img: cardFever },
];

export function DoctorPatientChatPage() {
  const navigate = useNavigate();
  const {
    chatMessages,
    sendPatientMessage,
    examConsentChoice,
    setExamConsentChoice,
  } = usePatientWorkflow();

  const [mode, setMode] = useState<"written" | "pictures">("written");
  const [draft, setDraft] = useState("");
  const [showExamCard, setShowExamCard] = useState(false);

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendPatientMessage(draft);
    setDraft("");
  };

  return (
    <PatientPhoneShell onBack={() => navigate("/patient/dashboard")}>
      <div className="flex min-h-[calc(100vh-140px)] sm:min-h-[700px] flex-col justify-between pt-1">
        {/* Doctor header */}
        <div className="flex items-start justify-between border-b border-[#e7f0eb] pb-2.5">
          <div className="flex items-center gap-3">
            <div className="flex h-[40px] w-[40px] items-center justify-center rounded-full bg-[#136957] text-[15px] font-bold text-white">
              MS
            </div>
            <div>
              <p className="text-[16px] font-bold text-[#103b34]">Dr. Maya Silva</p>
              <p className="text-[12px] text-[#49645b]">
                Kandy Teaching Clinic · Room 3
              </p>
            </div>
          </div>
          <span className="rounded-[12px] border border-[#d5e5dc] bg-[#e3f3e9] px-2.5 py-0.5 text-[12px] text-[#103b34]">
            Connected (Demo)
          </span>
        </div>

        {/* Mode segmented toggle */}
        <div className="mt-2.5 grid h-[52px] grid-cols-2 gap-1 rounded-[18px] bg-[#e3f3e9] p-1">
          <button
            type="button"
            onClick={() => setMode("written")}
            className={`rounded-[15px] text-[15px] font-bold transition-colors ${
              mode === "written"
                ? "bg-white text-[#103b34] shadow-sm"
                : "text-[#49645b]"
            }`}
          >
            Write it down
          </button>
          <button
            type="button"
            onClick={() => setMode("pictures")}
            className={`rounded-[15px] text-[15px] font-bold transition-colors ${
              mode === "pictures"
                ? "bg-white text-[#103b34] shadow-sm"
                : "text-[#49645b]"
            }`}
          >
            Show pictures
          </button>
        </div>

        {/* Thread or Picture Grid */}
        <div className="my-2.5 flex-1 overflow-y-auto space-y-2.5 pr-1 max-h-[340px]">
          {mode === "pictures" && (
            <div className="grid grid-cols-2 gap-2 pb-2">
              {PICTURE_CARDS.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    sendPatientMessage(`Picture card: ${card.title}`, card.title);
                    setMode("written");
                  }}
                  className="flex flex-col items-center rounded-[16px] border border-[#d5e5dc] bg-white p-2.5 text-center hover:border-[#136957] hover:bg-[#e3f3e9]/35"
                >
                  <img src={card.img} alt={card.title} className="h-[46px] w-[46px]" />
                  <span className="mt-1.5 text-[13px] font-bold text-[#103b34]">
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
                <span className="mt-1 text-[13px] font-bold text-[#065f46]">
                  Exam Choice (Demo)
                </span>
              </button>
            </div>
          )}

          {showExamCard && (
            <div className="rounded-[16px] border border-[#136957] bg-[#fff5db] p-3.5 space-y-2">
              <p className="text-[12px] font-bold uppercase tracking-[1px] text-[#065f46]">
                SIMULATED EXAM CHOICE (EX1/EX2)
              </p>
              <p className="text-[14px] text-[#103b34]">
                Dr. Silva asks: “May I press gently on your stomach?” (This is a demo simulation.)
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(["yes", "wait", "stop"] as const).map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => setExamConsentChoice(choice)}
                    className={`h-[40px] rounded-[12px] font-bold text-[13px] uppercase border ${
                      examConsentChoice === choice
                        ? choice === "stop"
                          ? "bg-[#b93d3e] text-white border-[#b93d3e]"
                          : "bg-[#065f46] text-white border-[#065f46]"
                        : "bg-white text-[#103b34] border-[#c6d9ce]"
                    }`}
                  >
                    {choice}
                  </button>
                ))}
              </div>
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
              <p className="text-[#103b34] leading-[21px]">{msg.text}</p>
              <p className="mt-1 text-[12px] text-[#49645b]">
                {msg.timestamp} · {msg.senderLabel}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom quick replies, composer, and tool row */}
        <div className="space-y-2 pt-1">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => sendPatientMessage("My stomach hurts")}
              className="h-[44px] rounded-[16px] border border-[#136957] bg-white px-3 text-left text-[13px] text-[#136957] hover:bg-[#e3f3e9]/45 truncate"
            >
              My stomach hurts
            </button>
            <button
              type="button"
              onClick={() => sendPatientMessage("I did not understand")}
              className="h-[44px] rounded-[16px] border border-[#136957] bg-white px-3 text-left text-[13px] text-[#136957] hover:bg-[#e3f3e9]/45 truncate"
            >
              I did not understand
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (mode === "written") {
                sendPatientMessage("Please use pictures");
                setMode("pictures");
              } else {
                sendPatientMessage("Please use words");
                setMode("written");
              }
            }}
            className="h-[44px] w-full rounded-[16px] border border-[#136957] bg-white px-3 text-left text-[14px] text-[#136957] hover:bg-[#e3f3e9]/45"
          >
            {mode === "written" ? "Please use pictures" : "Please use words"}
          </button>

          <form onSubmit={handleSend} className="flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type a message…"
              className="h-[52px] flex-1 rounded-[18px] border border-[#c6d9ce] bg-white px-3.5 text-[14px] text-[#103b34] outline-none focus:border-[#136957]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="h-[52px] w-[52px] shrink-0 rounded-full bg-[#084a40] text-[18px] font-bold text-white hover:bg-[#136957]"
            >
              ➤
            </button>
          </form>

          {/* Tool Row: My Health Card | Take a moment | End visit (Show-Me Check) */}
          <div className="grid grid-cols-3 gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => navigate("/patient/health-card")}
              className="h-[44px] rounded-[14px] border border-[#c6d9ce] bg-white text-[12px] text-[#136957] font-medium hover:bg-[#f6f9f4]"
            >
              My Health Card
            </button>
            <button
              type="button"
              onClick={() => navigate("/patient/private-moment")}
              className="h-[44px] rounded-[14px] border border-[#c6d9ce] bg-white text-[12px] text-[#136957] font-medium hover:bg-[#f6f9f4]"
            >
              Take a moment
            </button>
            <button
              type="button"
              onClick={() => navigate("/patient/show-me")}
              className="h-[44px] rounded-[14px] border border-[#c6d9ce] bg-white text-[12px] text-[#136957] font-medium hover:bg-[#f6f9f4]"
            >
              Show-Me Check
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
                BEFORE WE START
              </p>
              <h1 className="mt-2 text-[30px] font-bold leading-[38px] text-[#103b34]">
                Let&apos;s check together
              </h1>
              <p className="mt-3 text-[16px] leading-[24px] text-[#49645b]">
                Two quick picture questions so Dr. Silva knows the picture is clear. It is not a test.
              </p>

              <div className="mt-8 space-y-5">
                {[
                  "It takes about a minute",
                  "You can ask for it to be explained again",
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
            </div>

            <div className="space-y-2.5 pt-6">
              <button
                type="button"
                onClick={() => setShowMeStep("q1")}
                className="h-[52px] w-full rounded-[14px] bg-[#084a40] font-bold text-[16px] text-white"
              >
                Start
              </button>
              <button
                type="button"
                onClick={() => setShowMeStep("q1_clarify")}
                className="h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[16px] text-[#136957]"
              >
                Explain it to me first
              </button>
            </div>
          </>
        )}

        {showMeStep === "q1" && (
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
              LET&apos;S CHECK TOGETHER · 1 OF 2
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <div className="h-[8px] rounded-[4px] bg-[#065f46]" />
              <div className="h-[8px] rounded-[4px] bg-[#d5e5dc]" />
            </div>

            <h1 className="mt-4 text-[30px] font-bold leading-[38px] text-[#103b34]">
              What will Dr. Silva do?
            </h1>
            <p className="mt-2 text-[16px] text-[#49645b]">
              Tap the picture that matches.
            </p>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => answerShowMeQ1("stomach")}
                className="flex h-[92px] w-full items-center gap-4 rounded-[18px] border border-[#d5e5dc] bg-white px-4 text-left hover:border-[#136957]"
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
                <span className="text-[16px] font-bold text-[#103b34]">
                  Press gently on my stomach
                </span>
              </button>

              <button
                type="button"
                onClick={() => answerShowMeQ1("injection")}
                className="flex h-[92px] w-full items-center gap-4 rounded-[18px] border border-[#d5e5dc] bg-white px-4 text-left hover:border-[#136957]"
              >
                <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smInjection} alt="" className="h-10 w-10" />
                </div>
                <span className="text-[16px] font-bold text-[#103b34]">
                  Give me an injection
                </span>
              </button>

              <button
                type="button"
                onClick={() => answerShowMeQ1("blood")}
                className="flex h-[92px] w-full items-center gap-4 rounded-[18px] border border-[#d5e5dc] bg-white px-4 text-left hover:border-[#136957]"
              >
                <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smBloodDrop} alt="" className="h-9 w-9" />
                </div>
                <span className="text-[16px] font-bold text-[#103b34]">
                  Take my blood
                </span>
              </button>

              <button
                type="button"
                onClick={() => answerShowMeQ1("unsure")}
                className="mt-4 h-[50px] w-full rounded-[14px] border border-dashed border-[#9ab4a6] font-bold text-[16px] text-[#103b34]"
              >
                I am not sure
              </button>
            </div>
          </div>
        )}

        {showMeStep === "q1_clarify" && (
          <>
            <div className="space-y-4">
              <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
                NO PROBLEM
              </p>
              <h1 className="text-[30px] font-bold leading-[38px] text-[#103b34]">
                Let&apos;s look at it again
              </h1>
              <p className="text-[16px] text-[#49645b]">
                Dr. Silva will do only this.
              </p>

              <div className="flex items-center gap-3.5 rounded-[18px] border border-[#d5e5dc] bg-white p-3.5">
                <div className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smAbdomen} alt="" className="h-9 w-9" />
                </div>
                <div>
                  <p className="text-[16px] font-bold text-[#103b34]">1. Gentle touch</p>
                  <p className="text-[14px] text-[#49645b]">
                    Dr. Silva places hands on your stomach.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-[18px] border border-[#d5e5dc] bg-white p-3.5">
                <div className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={examPressureFinger} alt="" className="h-8 w-8" />
                </div>
                <div>
                  <p className="text-[16px] font-bold text-[#103b34]">2. Light pressure</p>
                  <p className="text-[14px] text-[#49645b]">
                    Pressing gently to find where it hurts.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMeStep("q1")}
              className="h-[52px] w-full rounded-[14px] bg-[#084a40] font-bold text-[16px] text-white"
            >
              Try Question 1 again
            </button>
          </>
        )}

        {showMeStep === "q2" && (
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
              LET&apos;S CHECK TOGETHER · 2 OF 2
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <div className="h-[8px] rounded-[4px] bg-[#065f46]" />
              <div className="h-[8px] rounded-[4px] bg-[#065f46]" />
            </div>

            <h1 className="mt-4 text-[30px] font-bold leading-[38px] text-[#103b34]">
              What can you do at any time?
            </h1>
            <p className="mt-2 text-[16px] text-[#49645b]">
              Tap the picture that matches.
            </p>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => answerShowMeQ2("stop")}
                className="flex h-[92px] w-full items-center gap-4 rounded-[18px] border border-[#d5e5dc] bg-white px-4 text-left hover:border-[#136957]"
              >
                <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smOpenPalm} alt="" className="h-9 w-9" />
                </div>
                <span className="text-[16px] font-bold text-[#103b34]">Say stop</span>
              </button>

              <button
                type="button"
                onClick={() => answerShowMeQ2("quiet")}
                className="flex h-[92px] w-full items-center gap-4 rounded-[18px] border border-[#d5e5dc] bg-white px-4 text-left hover:border-[#136957]"
              >
                <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smClosedMouth} alt="" className="h-9 w-9" />
                </div>
                <span className="text-[16px] font-bold text-[#103b34]">Stay quiet</span>
              </button>

              <button
                type="button"
                onClick={() => answerShowMeQ2("leave")}
                className="flex h-[92px] w-full items-center gap-4 rounded-[18px] border border-[#d5e5dc] bg-white px-4 text-left hover:border-[#136957]"
              >
                <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smDoor} alt="" className="h-9 w-9" />
                </div>
                <span className="text-[16px] font-bold text-[#103b34]">
                  Leave without telling anyone
                </span>
              </button>

              <button
                type="button"
                onClick={() => answerShowMeQ2("unsure")}
                className="mt-4 h-[50px] w-full rounded-[14px] border border-dashed border-[#9ab4a6] font-bold text-[16px] text-[#103b34]"
              >
                I am not sure
              </button>
            </div>
          </div>
        )}

        {showMeStep === "q2_clarify" && (
          <>
            <div className="space-y-4">
              <p className="text-[12px] font-bold uppercase tracking-[1.1px] text-[#136957]">
                NO PROBLEM
              </p>
              <h1 className="text-[30px] font-bold leading-[38px] text-[#103b34]">
                You are in control
              </h1>
              <div className="flex items-center gap-3.5 rounded-[18px] border border-[#d5e5dc] bg-white p-4">
                <div className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-[12px] bg-[#e3f3e9]">
                  <img src={smOpenPalm} alt="" className="h-9 w-9" />
                </div>
                <div>
                  <p className="text-[16px] font-bold text-[#103b34]">
                    Raise your hand or tap STOP
                  </p>
                  <p className="text-[14px] text-[#49645b]">
                    Dr. Silva will pause or stop right away whenever you ask.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMeStep("q2")}
              className="h-[52px] w-full rounded-[14px] bg-[#084a40] font-bold text-[16px] text-white"
            >
              Try Question 2 again
            </button>
          </>
        )}

        {showMeStep === "result" && (
          <>
            <div>
              <span className="inline-flex h-[32px] items-center rounded-[12px] bg-[#e3f3e9] px-3 text-[12px] font-medium text-[#136957]">
                Understood (Show-Me Check only · Not medical consent)
              </span>

              <div className="mt-5 flex h-[84px] w-[84px] items-center justify-center rounded-[24px] bg-[#e3f3e9]">
                <img src={iconTick} alt="" className="h-10 w-10" />
              </div>

              <h1 className="mt-5 text-[30px] font-bold leading-[38px] text-[#103b34]">
                Thank you. We understand each other.
              </h1>
              <p className="mt-3 text-[16px] leading-[24px] text-[#49645b]">
                Dr. Silva can see that you are ready to decide.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-[20px] font-bold text-[#136957]">1</span>
                  <span className="text-[15px] text-[#103b34]">Question 1: understood</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[20px] font-bold text-[#136957]">2</span>
                  <span className="text-[15px] text-[#103b34]">Question 2: understood</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-6">
              <button
                type="button"
                onClick={() => navigate("/patient/care-summary")}
                className="h-[52px] w-full rounded-[14px] bg-[#084a40] font-bold text-[16px] text-white"
              >
                Continue to my choice
              </button>
              <button
                type="button"
                onClick={resetShowMe}
                className="h-[52px] w-full rounded-[14px] border border-[#c6d9ce] bg-white font-bold text-[16px] text-[#136957]"
              >
                Go back to my choice
              </button>
            </div>
          </>
        )}
      </div>
    </PatientPhoneShell>
  );
}
