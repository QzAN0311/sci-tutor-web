import type { ReactNode } from "react";

interface LabMetricCardProps {
  label: ReactNode;
  value: ReactNode;
  subValue?: ReactNode;
  tone?: "neutral" | "sky" | "emerald" | "rose" | "amber" | "indigo";
  className?: string;
  valueClassName?: string;
}

const CARD_TONE_CLASS: Record<
  NonNullable<LabMetricCardProps["tone"]>,
  { container: string; label: string; value: string }
> = {
  neutral: {
    container: "bg-white",
    label: "text-slate-500",
    value: "text-slate-900",
  },
  sky: {
    container: "bg-sky-50",
    label: "text-sky-700",
    value: "text-sky-900",
  },
  emerald: {
    container: "bg-emerald-50",
    label: "text-emerald-800",
    value: "text-emerald-950",
  },
  rose: {
    container: "bg-rose-50",
    label: "text-rose-800",
    value: "text-rose-950",
  },
  amber: {
    container: "bg-amber-50",
    label: "text-amber-700",
    value: "text-amber-950",
  },
  indigo: {
    container: "bg-indigo-50",
    label: "text-indigo-700",
    value: "text-indigo-950",
  },
};

export function LabMetricCard({
  label,
  value,
  subValue,
  tone = "neutral",
  className = "",
  valueClassName,
}: LabMetricCardProps) {
  const styles = CARD_TONE_CLASS[tone];
  return (
    <div className={`rounded-lg p-2.5 text-xs ${styles.container} ${className}`}>
      <span className={styles.label}>{label}</span>
      <p className={`font-bold ${valueClassName ?? styles.value}`}>
        {value}
        {subValue && (
          <span className="ml-1 text-xs font-medium">{subValue}</span>
        )}
      </p>
    </div>
  );
}
