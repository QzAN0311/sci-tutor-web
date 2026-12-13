"use client";

import { useEffect, useState } from "react";
import { Thermometer } from "lucide-react";
import { LabMetricCard } from "@/components/simulations/shared/LabMetricCard";
import { LabShell } from "@/components/simulations/shared/LabShell";
import { LabSlider } from "@/components/simulations/shared/LabSlider";
import { computeColligative } from "@/lib/sim-math/colligative";

const SOLUTE_DOTS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: 68 + ((i * 31) % 104),
  y: 112 + ((i * 23) % 62),
}));

export function ColligativeLab() {
  const [molality, setMolality] = useState(2.0); // mol/kg
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const loop = (now: number) => {
      setPhase((now - start) / 1000);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const {
    deltaTb,
    deltaTf,
    boilingPoint,
    freezingPoint,
    soluteCount,
    boilFillH,
    freezeFillH,
  } = computeColligative({ molality, maxDots: SOLUTE_DOTS.length });

  return (
    <LabShell
      accent="emerald"
      icon={<Thermometer className="h-4 w-4" />}
      title="ห้องทดลองเสมือน: สมบัติคอลลิเกทีฟของสารละลาย (ΔT_b และ ΔT_f)"
      subtitle="ปรับความเข้มข้นโมแลล (m) ของตัวละลายไม่แตกตัวในน้ำ (Kb = 0.51, Kf = 1.86 °C·kg/mol)"
      controls={
        <>
          <LabSlider
            label="ความเข้มข้นโมแลล (m)"
            valueLabel={`${molality.toFixed(1)} mol/kg`}
            min={0}
            max={4.0}
            step={0.2}
            value={molality}
            onChange={setMolality}
            accent="emerald"
          />

          <div className="space-y-2 border-t border-slate-200 pt-3">
            <LabMetricCard
              label="จุดเดือดสารละลาย (100 + ΔT_b)"
              value={`${boilingPoint.toFixed(2)} °C`}
              subValue={`(+${deltaTb.toFixed(2)} °C)`}
              tone="rose"
              valueClassName="text-base text-rose-950"
            />
            <LabMetricCard
              label="จุดเยือกแข็งสารละลาย (0 − ΔT_f)"
              value={`${freezingPoint.toFixed(2)} °C`}
              subValue={`(−${deltaTf.toFixed(2)} °C)`}
              tone="sky"
              valueClassName="text-base text-sky-950"
            />
          </div>
        </>
      }
    >
      {/* Beaker + Dual Thermometers SVG */}
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <svg
            viewBox="0 0 430 210"
            className="h-auto w-full max-w-md"
            aria-label="จำลองจุดเดือดและจุดเยือกแข็งของสารละลาย"
          >
            {/* Solution Beaker */}
            <rect
              x="55"
              y="75"
              width="130"
              height="110"
              rx="6"
              fill="#ffffff"
              stroke="#475569"
              strokeWidth="2.5"
            />
            <rect
              x="57"
              y="102"
              width="126"
              height="81"
              rx="4"
              fill="#38bdf8"
              fillOpacity="0.25"
            />

            {/* Animated vapor bubbles (fewer as molality rises) */}
            {[0, 1, 2, 3].map((bIdx) => {
              const rise = ((phase * 25 + bIdx * 18) % 45);
              const bx = 75 + bIdx * 28;
              const by = 100 - rise;
              const opacity = Math.max(0.15, 0.85 - molality * 0.16);
              return (
                <circle
                  key={bIdx}
                  cx={bx}
                  cy={by}
                  r="3.5"
                  fill="#0284c7"
                  fillOpacity={opacity}
                />
              );
            })}

            {/* Solute particles blocking surface */}
            {SOLUTE_DOTS.slice(0, soluteCount).map((dot) => (
              <circle
                key={dot.id}
                cx={dot.x}
                cy={dot.y + Math.sin(phase * 2 + dot.id) * 2.5}
                r="4"
                fill="#059669"
              />
            ))}

            <text
              x="120"
              y="200"
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="#334155"
            >
              อนุภาคตัวละลาย ({molality.toFixed(1)} m)
            </text>

            {/* Boiling Thermometer */}
            <rect
              x="245"
              y="30"
              width="16"
              height="140"
              rx="8"
              fill="#ffffff"
              stroke="#475569"
              strokeWidth="2"
            />
            <rect
              x="248"
              y={168 - boilFillH}
              width="10"
              height={boilFillH}
              rx="5"
              fill="#e11d48"
            />
            <circle cx="253" cy="173" r="11" fill="#e11d48" />
            <text
              x="253"
              y="22"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#be123c"
            >
              Tb {boilingPoint.toFixed(2)}°C
            </text>

            {/* Freezing Thermometer */}
            <rect
              x="345"
              y="30"
              width="16"
              height="140"
              rx="8"
              fill="#ffffff"
              stroke="#475569"
              strokeWidth="2"
            />
            <rect
              x="348"
              y={168 - freezeFillH}
              width="10"
              height={freezeFillH}
              rx="5"
              fill="#0284c7"
            />
            <circle cx="353" cy="173" r="11" fill="#0284c7" />
            <text
              x="353"
              y="22"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#0369a1"
            >
              Tf {freezingPoint.toFixed(2)}°C
            </text>
          </svg>
        </div>
      </LabShell>
  );
}
