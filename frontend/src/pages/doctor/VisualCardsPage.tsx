import { useMemo, useState } from "react";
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

interface VisualCardItem {
  id: string;
  title: string;
  category: CardCategory;
  iconUrl: string;
  iconStyle: "tall" | "full" | "square";
  patientPrompt: string;
}

const categories: CardCategory[] = [
  "Symptoms",
  "Body areas",
  "Bleeding",
  "Medicines",
  "Appointments",
];

const visualCards: VisualCardItem[] = [
  {
    id: "lower-belly",
    title: "Lower belly pain",
    category: "Symptoms",
    iconUrl: lowerBellySvg,
    iconStyle: "tall",
    patientPrompt: "Picture card sent: Lower belly pain — do you feel pain here?",
  },
  {
    id: "bleeding",
    title: "Bleeding",
    category: "Bleeding",
    iconUrl: bleedingSvg,
    iconStyle: "square",
    patientPrompt: "Picture card sent: Bleeding — have you noticed bleeding?",
  },
  {
    id: "burning",
    title: "Burning",
    category: "Symptoms",
    iconUrl: burningSvg,
    iconStyle: "square",
    patientPrompt: "Picture card sent: Burning — does it feel like burning?",
  },
  {
    id: "cramping",
    title: "Cramping",
    category: "Symptoms",
    iconUrl: crampingSvg,
    iconStyle: "full",
    patientPrompt: "Picture card sent: Cramping — does it come in cramps?",
  },
  {
    id: "fever",
    title: "Fever",
    category: "Symptoms",
    iconUrl: feverSvg,
    iconStyle: "square",
    patientPrompt: "Picture card sent: Fever — have you felt warm or feverish?",
  },
  {
    id: "medicine",
    title: "Medicine",
    category: "Medicines",
    iconUrl: tabletSvg,
    iconStyle: "square",
    patientPrompt: "Picture card sent: Medicine — are you taking any medicine?",
  },
  {
    id: "body-stomach",
    title: "Lower belly area",
    category: "Body areas",
    iconUrl: lowerBellySvg,
    iconStyle: "tall",
    patientPrompt: "Picture card sent: Lower belly area — point to where it hurts.",
  },
  {
    id: "next-visit",
    title: "Next appointment",
    category: "Appointments",
    iconUrl: calendarSvg,
    iconStyle: "square",
    patientPrompt: "Picture card sent: Next appointment — 23 November, 10:30 AM.",
  },
];

/**
 * D7 · Visual Cards, D7-S · Card Selected, D7-T · Card Sent
 */
export function VisualCardsPage() {
  const { sendMessage } = useDoctorWorkflow();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CardCategory>("Symptoms");
  const [selectedCard, setSelectedCard] = useState<VisualCardItem | null>(null);
  const [sentCardTitle, setSentCardTitle] = useState<string | null>(null);

  const visibleCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visualCards.filter((card) => {
      if (q) {
        return card.title.toLowerCase().includes(q);
      }
      if (selectedCategory === "Symptoms") {
        // Figma D7 shows Lower belly pain, Bleeding, Burning, Cramping, Fever, Medicine under Symptoms
        return ["lower-belly", "bleeding", "burning", "cramping", "fever", "medicine"].includes(
          card.id,
        );
      }
      return card.category === selectedCategory;
    });
  }, [search, selectedCategory]);

  const handleSendToPatient = () => {
    if (!selectedCard) return;
    sendMessage(selectedCard.patientPrompt, "doctor", false, selectedCard.title);
    setSentCardTitle(selectedCard.title);
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
        <div>
          <h1 className="text-[32px] sm:text-[44px] font-bold leading-[1.12] tracking-[-1.6px] text-hv-ink">
            Visual cards
          </h1>
          <p className="mt-1 text-[16px] sm:text-[18px] leading-[27px] text-hv-body">
            Choose a picture card to send to Anjali
          </p>
        </div>
        <Link
          to="/doctor/consultation/HV-042"
          className="h-[48px] px-3 inline-flex items-center text-[16px] font-bold text-hv-ink hover:text-hv-sidebar-active shrink-0"
        >
          ‹ Back to consultation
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
          Search cards
        </label>
        <input
          id="search-visual-cards"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search cards"
          className="w-full h-[48px] pl-[44px] pr-4 bg-white border border-hv-border rounded-[12px] text-[14px] text-hv-ink placeholder:text-hv-muted focus:outline-none focus:border-hv-sidebar-active"
        />
      </div>

      {/* Category chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = selectedCategory === cat && !search.trim();
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setSearch("");
              }}
              className={`h-[48px] min-w-[140px] sm:w-[160px] px-4 rounded-[18px] border text-[14px] transition-colors ${
                active
                  ? "bg-hv-mint-chip border-hv-sidebar-active text-[#065f46]"
                  : "bg-white border-hv-border-soft text-[#065f46] hover:bg-hv-page"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 xl:grid-cols-[560px_376px] gap-[24px] items-start">
        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-h-[452px] overflow-y-auto pr-1 pb-2">
          {visibleCards.map((card) => {
            const isSelected = selectedCard?.id === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  setSelectedCard(card);
                  setSentCardTitle(null);
                }}
                className={`relative bg-white rounded-[18px] h-[208px] p-[15px] text-center transition-all border ${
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
                <p className="mt-3 text-[16px] font-bold text-hv-ink">{card.title}</p>
              </button>
            );
          })}
        </div>

        {/* Selected card panel */}
        <aside className="bg-white border border-hv-border-soft rounded-[18px] p-[23px] min-h-[440px] flex flex-col justify-between">
          <div>
            <h2 className="text-[20px] font-bold leading-[28px] text-hv-ink">
              Selected card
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
              </div>
            ) : (
              <div className="mt-4 bg-[#f6f9f6] rounded-[12px] h-[144px] flex items-center justify-center">
                <p className="text-[18px] text-hv-body">No card selected</p>
              </div>
            )}
          </div>

          <div className="mt-5 space-y-4">
            <div className="bg-[#fff5db] border border-hv-gold-border rounded-[18px] p-[14px]">
              <p className="text-[12px] font-bold tracking-[1.1px] text-[#065f46] uppercase">
                REMINDER
              </p>
              <p className="mt-1 text-[14px] leading-[21px] text-hv-ink">
                Pause for the patient to respond.
              </p>
            </div>

            <button
              type="button"
              disabled={!selectedCard}
              onClick={handleSendToPatient}
              className={`w-full h-[52px] rounded-[14px] text-[16px] font-bold transition-colors ${
                selectedCard
                  ? "bg-hv-sidebar hover:bg-[#063b33] text-white"
                  : "bg-[#e3e8e5] text-hv-body cursor-not-allowed"
              }`}
            >
              {sentCardTitle === selectedCard?.title
                ? "Send another card"
                : "Send to patient"}
            </button>
          </div>
        </aside>
      </div>

      {sentCardTitle && (
        <div className="mt-4 max-w-[960px] bg-hv-mint-chip border border-hv-border rounded-[14px] px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={tickSvg} alt="" width={24} height={24} />
            <p className="text-[15px] font-bold text-hv-ink">
              Sent to Anjali. Pause for her to respond.
            </p>
          </div>
          <Link
            to="/doctor/consultation/HV-042"
            className="text-[14px] font-bold text-hv-sidebar-active underline shrink-0"
          >
            View in consultation
          </Link>
        </div>
      )}
    </>
  );
}
