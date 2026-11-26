import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import bleedingSvg from "../../assets/figma/card-bleeding.svg";
import burningSvg from "../../assets/figma/card-burning.svg";
import crampingSvg from "../../assets/figma/card-cramping.svg";
import feverSvg from "../../assets/figma/card-fever.svg";
import lowerBellySvg from "../../assets/figma/card-lower-belly.svg";
import calendarSvg from "../../assets/figma/icon-calendar.svg";
import searchSvg from "../../assets/figma/icon-search.svg";
import tabletSvg from "../../assets/figma/icon-tablet.svg";
import tickSvg from "../../assets/figma/icon-tick.svg";
import { useDoctorWorkflow } from "../../context/DoctorWorkflowContext";

type CardCategory =
  | "Symptoms"
  | "Body areas"
  | "Bleeding"
  | "Medicines"
  | "Appointments";

interface VisualCardDef {
  id: string;
  key: string;
  category: CardCategory;
  iconUrl: string;
  iconStyle: "tall" | "full" | "square";
}

const categories: { value: CardCategory; labelKey: string }[] = [
  { value: "Symptoms", labelKey: "doctor.visualCards.categories.symptoms" },
  { value: "Body areas", labelKey: "doctor.visualCards.categories.bodyAreas" },
  { value: "Bleeding", labelKey: "doctor.visualCards.categories.bleeding" },
  { value: "Medicines", labelKey: "doctor.visualCards.categories.medicines" },
  { value: "Appointments", labelKey: "doctor.visualCards.categories.appointments" },
];

const visualCardDefs: VisualCardDef[] = [
  {
    id: "lower-belly",
    key: "lowerBelly",
    category: "Symptoms",
    iconUrl: lowerBellySvg,
    iconStyle: "tall",
  },
  {
    id: "bleeding",
    key: "bleeding",
    category: "Bleeding",
    iconUrl: bleedingSvg,
    iconStyle: "square",
  },
  {
    id: "burning",
    key: "burning",
    category: "Symptoms",
    iconUrl: burningSvg,
    iconStyle: "square",
  },
  {
    id: "cramping",
    key: "cramping",
    category: "Symptoms",
    iconUrl: crampingSvg,
    iconStyle: "full",
  },
  {
    id: "fever",
    key: "fever",
    category: "Symptoms",
    iconUrl: feverSvg,
    iconStyle: "square",
  },
  {
    id: "medicine",
    key: "medicine",
    category: "Medicines",
    iconUrl: tabletSvg,
    iconStyle: "square",
  },
  {
    id: "body-stomach",
    key: "gentleCheck",
    category: "Body areas",
    iconUrl: lowerBellySvg,
    iconStyle: "tall",
  },
  {
    id: "next-visit",
    key: "nextVisit",
    category: "Appointments",
    iconUrl: calendarSvg,
    iconStyle: "square",
  },
];

/**
 * D7 · Visual Cards, D7-S · Card Selected, D7-T · Card Sent
 */
export function VisualCardsPage() {
  const { t } = useTranslation();
  const { sendMessage } = useDoctorWorkflow();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CardCategory>("Symptoms");
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [sentCardTitle, setSentCardTitle] = useState<string | null>(null);

  const cards = useMemo(
    () =>
      visualCardDefs.map((def) => ({
        ...def,
        title: t(`doctor.visualCards.cards.${def.key}.title`),
        subtitle: t(`doctor.visualCards.cards.${def.key}.subtitle`),
        detail: t(`doctor.visualCards.cards.${def.key}.detail`),
      })),
    [t],
  );

  const selectedCard = useMemo(
    () => cards.find((c) => c.id === selectedCardId) ?? null,
    [cards, selectedCardId],
  );

  const visibleCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cards.filter((card) => {
      if (q) {
        return `${card.title} ${card.subtitle}`.toLowerCase().includes(q);
      }
      if (selectedCategory === "Symptoms") {
        return [
          "lower-belly",
          "bleeding",
          "burning",
          "cramping",
          "fever",
          "medicine",
        ].includes(card.id);
      }
      return card.category === selectedCategory;
    });
  }, [cards, search, selectedCategory]);

  const handleSendToPatient = () => {
    if (!selectedCard) return;
    sendMessage(
      `${selectedCard.title} — ${selectedCard.detail}`,
      "doctor",
      false,
      selectedCard.title,
      selectedCard.id,
    );
    setSentCardTitle(selectedCard.title);
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
        <div>
          <h1 className="text-[32px] sm:text-[42px] font-bold leading-[1.15] tracking-[-1.2px] text-hv-ink">
            {t("doctor.visualCards.title")}
          </h1>
          <p className="mt-1 text-[16px] sm:text-[18px] leading-[27px] text-hv-body">
            {t("doctor.consultation.patientPrefBody")}
          </p>
        </div>
        <Link
          to="/doctor/consultation/HV-042"
          className="min-h-[48px] px-3 py-2 inline-flex items-center text-[15px] font-bold text-hv-ink hover:text-hv-sidebar-active shrink-0"
        >
          ‹ {t("doctor.visualCards.backConsultationBtn")}
        </Link>
      </div>

      {/* Search cards */}
      <div className="relative max-w-[560px]">
        <img
          src={searchSvg}
          alt=""
          width={20}
          height={20}
          className="absolute left-[15px] top-[14px] pointer-events-none"
        />
        <label htmlFor="search-visual-cards" className="sr-only">
          {t("doctor.visualCards.searchAria")}
        </label>
        <input
          id="search-visual-cards"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("doctor.visualCards.searchPlaceholder")}
          className="w-full h-[48px] pl-[44px] pr-4 bg-white border border-hv-border rounded-[12px] text-[14px] text-hv-ink placeholder:text-hv-muted focus:outline-none focus:border-hv-sidebar-active"
        />
      </div>

      {/* Category chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = selectedCategory === cat.value && !search.trim();
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.value);
                setSearch("");
              }}
              className={`min-h-[48px] min-w-[140px] px-4 py-2 rounded-[18px] border text-[14px] transition-colors ${
                active
                  ? "bg-hv-mint-chip border-hv-sidebar-active text-[#065f46] font-semibold"
                  : "bg-white border-hv-border-soft text-[#065f46] hover:bg-hv-page"
              }`}
            >
              {t(cat.labelKey)}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 xl:grid-cols-[560px_376px] gap-[24px] items-start">
        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-h-[452px] overflow-y-auto pr-1 pb-2">
          {visibleCards.length === 0 ? (
            <div className="col-span-full rounded-[16px] border border-hv-border bg-white p-6 text-center text-[14px] text-hv-muted">
              {t("doctor.visualCards.noCardsMatched")}
            </div>
          ) : (
            visibleCards.map((card) => {
              const isSelected = selectedCard?.id === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    setSelectedCardId(card.id);
                    setSentCardTitle(null);
                  }}
                  className={`relative bg-white rounded-[18px] min-h-[208px] p-[15px] text-center transition-all border ${
                    isSelected
                      ? "border-2 border-hv-sidebar-active shadow-sm"
                      : "border-hv-border-soft hover:border-hv-sidebar-active/60"
                  }`}
                >
                  {isSelected && (
                    <span className="absolute right-2 top-2 size-[26px] rounded-full bg-white border border-hv-border flex items-center justify-center">
                      <img src={tickSvg} alt="" width={16} height={16} />
                    </span>
                  )}
                  <div className="bg-hv-mint-chip rounded-[12px] h-[136px] flex items-center justify-center overflow-hidden">
                    {card.iconStyle === "tall" ? (
                      <img src={card.iconUrl} alt="" className="h-[120px] w-auto" />
                    ) : card.iconStyle === "full" ? (
                      <img src={card.iconUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <img src={card.iconUrl} alt="" width={64} height={64} />
                    )}
                  </div>
                  <p className="mt-3 text-[15px] font-bold text-hv-ink leading-snug">
                    {card.title}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Selected card panel */}
        <aside className="bg-white border border-hv-border-soft rounded-[18px] p-[23px] min-h-[440px] flex flex-col justify-between">
          <div>
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              {t("doctor.visualCards.selectedCardLabel")}
            </h2>

            {selectedCard ? (
              <div className="mt-4">
                <div className="bg-hv-mint-chip rounded-[12px] h-[144px] flex items-center justify-center overflow-hidden">
                  {selectedCard.iconStyle === "tall" ? (
                    <img src={selectedCard.iconUrl} alt="" className="h-[128px] w-auto" />
                  ) : selectedCard.iconStyle === "full" ? (
                    <img
                      src={selectedCard.iconUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img src={selectedCard.iconUrl} alt="" width={72} height={72} />
                  )}
                </div>
                <p className="mt-4 text-[20px] font-bold text-hv-ink">
                  {selectedCard.title}
                </p>
                <p className="mt-1 text-[13px] text-hv-muted">{selectedCard.detail}</p>
              </div>
            ) : (
              <div className="mt-4 bg-[#f6f9f6] rounded-[12px] h-[144px] flex items-center justify-center px-3 text-center">
                <p className="text-[16px] text-hv-body">
                  {t("doctor.visualCards.noCardSelected")}
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 space-y-4">
            <div className="bg-[#fff5db] border border-hv-gold-border rounded-[18px] p-[14px]">
              <p className="text-[12px] font-bold tracking-[1.1px] text-[#065f46] uppercase">
                {t("doctor.visualCards.reminderLabel")}
              </p>
              <p className="mt-1 text-[14px] leading-[21px] text-hv-ink">
                {t("doctor.visualCards.reminderText")}
              </p>
            </div>

            <button
              type="button"
              disabled={!selectedCard}
              onClick={handleSendToPatient}
              className={`w-full min-h-[52px] px-4 py-2 rounded-[14px] text-[16px] font-bold transition-colors ${
                selectedCard
                  ? "bg-hv-sidebar hover:bg-[#063b33] text-white"
                  : "bg-[#e3e8e5] text-hv-body cursor-not-allowed"
              }`}
            >
              {sentCardTitle === selectedCard?.title
                ? t("doctor.visualCards.sendAnotherBtn")
                : t("doctor.visualCards.sendToPatientBtn")}
            </button>
          </div>
        </aside>
      </div>

      {sentCardTitle && (
        <div className="mt-4 max-w-[960px] bg-hv-mint-chip border border-hv-border rounded-[14px] px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={tickSvg} alt="" width={24} height={24} />
            <p className="text-[15px] font-bold text-hv-ink">
              {t("doctor.visualCards.sentNotice", { title: sentCardTitle })}
            </p>
          </div>
          <Link
            to="/doctor/consultation/HV-042"
            className="text-[14px] font-bold text-hv-sidebar-active underline shrink-0"
          >
            {t("doctor.visualCards.viewInConsultationLink")}
          </Link>
        </div>
      )}
    </>
  );
}
