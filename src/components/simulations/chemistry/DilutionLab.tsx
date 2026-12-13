"use client";

import { useState } from "react";
import { Beaker } from "lucide-react";
import { LabMetricCard } from "@/components/simulations/shared/LabMetricCard";
import { LabShell } from "@/components/simulations/shared/LabShell";
import { LabSlider } from "@/components/simulations/shared/LabSlider";
import { computeDilution } from "@/lib/sim-math/dilution";

export function DilutionLab() {
  const [c1, setC1] = useState(2.0); // mol/L
  const [v1, setV1] = useState(50); // mL
  const [v2, setV2] = useState(250); // mL

  const {
    effectiveV2,
    c2,
    waterAdded,
    moles,
    stockOpacity,
    dilutedOpacity,
    stockFillHeight,
    dilutedFillHeight,
  } = computeDilution({ c1, v1, v2 });

  return (
    <LabShell
      accent="emerald"
      sidebarWidth="270"
      icon={<Beaker className="h-4 w-4" />}
      title="ห้องทดลองเสมือน: การเจือจางสารละลาย (C₁V₁ = C₂V₂)"
      subtitle="ปรับความเข้มข้นเริ่มต้น (C₁) ปริมาตรที่ปิเปต (V₁) และปริมาตรสุดท้าย (V₂)"
      controls={
        <>
          <LabSlider
            label="ความเข้มข้นตั้งต้น (C₁)"
            valueLabel={`${c1.toFixed(1)} mol/L`}
            min={0.5}
            max={6.0}
            step={0.5}
            value={c1}
            onChange={setC1}
            accent="emerald"
          />

          <LabSlider
            label="ปริมาตรสารละลายเดิม (V₁)"
            valueLabel={`${v1} mL`}
            min={10}
            max={200}
            step={10}
            value={v1}
            onChange={(nextV1) => {
              setV1(nextV1);
              if (v2 < nextV1) setV2(nextV1);
            }}
            accent="emerald"
          />

          <LabSlider
            label="ปริมาตรรวมหลังเติมน้ำ (V₂)"
            valueLabel={`${effectiveV2} mL`}
            min={100}
            max={1000}
            step={50}
            value={effectiveV2}
            onChange={(val) => setV2(Math.max(v1, val))}
            accent="sky"
          />

          <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
            <LabMetricCard
              label="จำนวนโมลตัวละลาย"
              value={`${moles.toFixed(3)} mol`}
            />
            <LabMetricCard
              label="น้ำที่ต้องเติมเพิ่ม"
              value={`${waterAdded} mL`}
              valueClassName="text-sky-700"
            />
            <LabMetricCard
              label="ความเข้มข้นใหม่ (C₂)"
              value={`${c2.toFixed(3)} mol/L`}
              tone="emerald"
              className="col-span-2"
              valueClassName="text-base text-emerald-950"
            />
          </div>
        </>
      }
    >
      {/* SVG Beakers Comparison */}
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <svg
            viewBox="0 0 440 200"
            className="h-auto w-full max-w-md"
            aria-label="แผนภาพเปรียบเทียบการเจือจางสารละลาย"
          >
            {/* Stock Beaker */}
            <rect
              x="40"
              y="40"
              width="100"
              height="120"
              rx="6"
              fill="#ffffff"
              stroke="#475569"
              strokeWidth="2.5"
            />
            <rect
              x="42"
              y={158 - stockFillHeight}
              width="96"
              height={stockFillHeight}
              rx="4"
              fill="#0284c7"
              fillOpacity={stockOpacity}
            />
            <text
              x="90"
              y="28"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#0f172a"
            >
              ก่อนเจือจาง (C₁V₁)
            </text>
            <text
              x="90"
              y="182"
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="#334155"
            >
              {c1.toFixed(1)} M • {v1} mL
            </text>

            {/* Arrow + water added */}
            <path
              d="M 160 100 L 245 100"
              stroke="#0f172a"
              strokeWidth="2.5"
              strokeDasharray="4,3"
            />
            <polygon points="245,95 257,100 245,105" fill="#0f172a" />
            <text
              x="205"
              y="88"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#0369a1"
            >
              + น้ำ {waterAdded} mL
            </text>

            {/* Diluted Beaker */}
            <rect
              x="275"
              y="40"
              width="120"
              height="120"
              rx="6"
              fill="#ffffff"
              stroke="#475569"
              strokeWidth="2.5"
            />
            <rect
              x="277"
              y={158 - dilutedFillHeight}
              width="116"
              height={dilutedFillHeight}
              rx="4"
              fill="#0284c7"
              fillOpacity={dilutedOpacity}
            />
            <text
              x="335"
              y="28"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#0f172a"
            >
              หลังเจือจาง (C₂V₂)
            </text>
            <text
              x="335"
              y="182"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#047857"
            >
              {c2.toFixed(3)} M • {effectiveV2} mL
            </text>
          </svg>
        </div>
      </LabShell>
  );
}
