interface LabSliderProps {
  label: string;
  valueLabel: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  accent?: "sky" | "emerald" | "amber" | "indigo";
}

const VALUE_COLOR_CLASS: Record<NonNullable<LabSliderProps["accent"]>, string> =
  {
    sky: "text-sky-700",
    emerald: "text-emerald-700",
    amber: "text-amber-700",
    indigo: "text-indigo-700",
  };

const ACCENT_CLASS: Record<NonNullable<LabSliderProps["accent"]>, string> = {
  sky: "accent-sky-600",
  emerald: "accent-emerald-600",
  amber: "accent-amber-600",
  indigo: "accent-indigo-600",
};

export function LabSlider({
  label,
  valueLabel,
  min,
  max,
  step = 1,
  value,
  onChange,
  accent = "sky",
}: LabSliderProps) {
  return (
    <div>
      <div className="flex justify-between text-xs font-semibold text-slate-700">
        <span>{label}</span>
        <span className={VALUE_COLOR_CLASS[accent]}>{valueLabel}</span>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`mt-1.5 w-full ${ACCENT_CLASS[accent]}`}
      />
    </div>
  );
}
