import { Atom, FlaskConical } from "lucide-react";
import type { SubjectId } from "@/data/curriculum";
import { SUBJECT_THEME } from "@/lib/subject-theme";

interface SubjectBadgeProps {
  subjectId: SubjectId;
  label: string;
  size?: "sm" | "md";
}

export function SubjectBadge({
  subjectId,
  label,
  size = "sm",
}: SubjectBadgeProps) {
  const theme = SUBJECT_THEME[subjectId];
  const Icon = subjectId === "physics" ? Atom : FlaskConical;

  const sizeClass =
    size === "md" ? "gap-1.5 px-3 py-1 text-xs" : "gap-1 px-2.5 py-0.5 text-xs";

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold ${sizeClass} ${theme.badgeClass}`}
    >
      <Icon className="h-3.5 w-3.5" />
      <span>{label}</span>
    </span>
  );
}
