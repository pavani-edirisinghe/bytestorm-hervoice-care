import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import iconTick from "../../assets/figma/icon-tick.svg";
import { useAuth } from "../../context/AuthContext";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";

export function SessionCompletedPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { resetAllDemoState, closureSummary } = useDoctorWorkflow();

  const handleResetAndReturn = async () => {
    await resetAllDemoState();
    navigate("/doctor");
  };

  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center py-8">
      <div className="flex min-h-[464px] w-full max-w-[672px] flex-col items-center justify-center rounded-[18px] border border-[#d5e5dc] bg-white px-8 py-12 text-center shadow-sm">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#e3f3e9]">
          <img src={iconTick} alt="" className="h-9 w-9" />
        </div>

        <h1 className="mt-7 font-serifDisplay text-[40px] sm:text-[44px] leading-[1.12] text-[#103b34]">
          {t("doctor.sessionCompleted.title")}
        </h1>

        <p className="mt-3 max-w-[460px] text-[18px] text-[#49645b]">
          {t("doctor.sessionCompleted.subtitle")}
        </p>
        <p className="mt-2 max-w-[460px] text-[13px] text-[#49645b]">
          {t("doctor.summaryClose.retentionPreservedNotice")}
        </p>

        <span className="mt-6 inline-flex min-h-[40px] items-center rounded-[20px] bg-[#e3f3e9] px-6 py-2 text-[14px] font-semibold text-[#136957]">
          {closureSummary?.status === "COMPLETED"
            ? t("doctor.sessionCompleted.appointmentCompletedPill")
            : t("doctor.sessionCompleted.appointmentCompletedPill")}
        </span>

        <button
          type="button"
          onClick={() => navigate("/doctor")}
          className="mt-8 min-h-[56px] w-full max-w-[320px] rounded-[14px] bg-[#084a40] px-6 py-2 text-[16px] font-semibold text-white transition-colors hover:bg-[#136957]"
        >
          {t("doctor.sessionCompleted.backDashboardBtn")}
        </button>

        {user?.role !== "DOCTOR" && (
          <button
            type="button"
            onClick={handleResetAndReturn}
            className="mt-4 text-[14px] font-medium text-[#49645b] hover:text-[#136957] hover:underline"
          >
            {t("doctor.sessionCompleted.resetDemoBtn")}
          </button>
        )}
      </div>
    </div>
  );
}
