import type { SubjectId } from "@/data/curriculum";

export interface SubjectThemeStyle {
  badgeClass: string;
  cardHoverClass: string;
  linkClass: string;
  softButtonClass: string;
  activeTabClass: string;
  inactiveTabClass: string;
  iconColorClass: string;
}

export const SUBJECT_THEME: Record<SubjectId, SubjectThemeStyle> = {
  physics: {
    badgeClass: "bg-sky-50 text-sky-700",
    cardHoverClass: "hover:border-sky-300",
    linkClass: "text-sky-700 hover:text-sky-800",
    softButtonClass:
      "border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100",
    activeTabClass: "bg-sky-600 text-white shadow-xs",
    inactiveTabClass: "bg-sky-50 text-sky-800 hover:bg-sky-100",
    iconColorClass: "text-sky-600",
  },
  chemistry: {
    badgeClass: "bg-emerald-50 text-emerald-700",
    cardHoverClass: "hover:border-emerald-300",
    linkClass: "text-emerald-700 hover:text-emerald-800",
    softButtonClass:
      "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
    activeTabClass: "bg-emerald-600 text-white shadow-xs",
    inactiveTabClass: "bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
    iconColorClass: "text-emerald-600",
  },
};
