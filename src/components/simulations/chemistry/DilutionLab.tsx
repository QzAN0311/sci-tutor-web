"use client";

import { useState } from "react";
import { Beaker } from "lucide-react";

export function DilutionLab() {
  const [c1, setC1] = useState(2.0); // mol/L
  const [v1, setV1] = useState(50); // mL
  const [v2, setV2] = useState(250); // mL

  const effectiveV2 = Math.max(v1, v2);
  const c2 = (c1 * v1) / effectiveV2;
  const waterAdded = effectiveV2 - v1;
  const moles = c1 * (v1 / 1000);

  // Opacity reflects concentration (higher C -> deeper blue/teal)
  const stockOpacity = Math.min(0.9, 0.25 + (c1 / 6) * 0.65);
  const dilutedOpacity = Math.min(0.9, 0.12 + (c2 / 6) * 0.78);

  const stockFillHeight = Math.max(18, (v1 / 200) * 90);
  const dilutedFillHeight = Math.max(20, (effectiveV2 / 1000) * 100);

  return (
    <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
          <Beaker className="h-4 w-4" />
        </span>
        <div>
          <h3 className="text-base font-bold text-slate-900">
            ห้องทดลองเสมือน: การเจือจางสารละลาย (C₁V₁ = C₂V₂)
          </h3>
          <p className="text-xs text-slate-500">
            ปรับความเข้มข้นเริ่มต้น (C₁) ปริมาตรที่ปิเปต (V₁) และปริมาตรสุดท้าย (V₂)
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[270px_1fr]">
        <div className="space-y-4 rounded-xl bg-slate-50 p-4">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>ความเข้มข้นตั้งต้น (C₁)</span>
              <span className="text-emerald-700">{c1.toFixed(1)} mol/L</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={6.0}
              step={0.5}
              value={c1}
              onChange={(e) => setC1(Number(e.target.value))}
              className="mt-1.5 w-full accent-emerald-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>ปริมาตรสารละลายเดิม (V₁)</span>
              <span className="text-emerald-700">{v1} mL</span>
            </div>
            <input
              type="range"
              min={10}
              max={200}
              step={10}
              value={v1}
              onChange={(e) => {
                const nextV1 = Number(e.target.value);
                setV1(nextV1);
                if (v2 < nextV1) setV2(nextV1);
              }}
              className="mt-1.5 w-full accent-emerald-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>ปริมาตรรวมหลังเติมน้ำ (V₂)</span>
              <span className="text-sky-700">{effectiveV2} mL</span>
            </div>
            <input
              type="range"
              min={100}
              max={1000}
              step={50}
              value={effectiveV2}
              onChange={(e) => setV2(Math.max(v1, Number(e.target.value)))}
              className="mt-1.5 w-full accent-sky-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 text-xs">
            <div className="rounded-lg bg-white p-2">
              <span className="text-slate-500">จำนวนโมลตัวละลาย</span>
              <p className="font-bold text-slate-900">{moles.toFixed(3)} mol</p>
            </div>
            <div className="rounded-lg bg-white p-2">
              <span className="text-slate-500">น้ำที่ต้องเติมเพิ่ม</span>
              <p className="font-bold text-sky-700">{waterAdded} mL</p>
            </div>
            <div className="col-span-2 rounded-lg bg-emerald-50 p-2.5">
              <span className="text-emerald-800">ความเข้มข้นใหม่ (C₂)</span>
              <p className="text-base font-bold text-emerald-950">
                {c2.toFixed(3)} mol/L
              </p>
            </div>
          </div>
        </div>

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
      </div>
    </div>
  );
}
