"use client";

import { useState } from "react";
import { Sliders } from "lucide-react";

export function ForceEquilibriumLab() {
  const [mass, setMass] = useState(10); // kg
  const [angleDeg, setAngleDeg] = useState(30); // degrees from horizontal ceiling
  const g = 10;

  const weight = mass * g; // N
  const rad = (angleDeg * Math.PI) / 180;
  const sinA = Math.sin(rad);
  const cosA = Math.cos(rad);
  const tension = weight / (2 * sinA);
  const tx = tension * cosA;
  const ty = tension * sinA;

  // Center knot at (220, 145)
  const knotX = 220;
  const knotY = 145;
  const ceilingY = 30;
  const dy = knotY - ceilingY;
  const dx = Math.min(185, dy / Math.tan(rad));
  const leftAnchorX = knotX - dx;
  const rightAnchorX = knotX + dx;

  // Component dashed vector lengths proportional to force
  const scale = 0.55;
  const compX = Math.min(95, tx * scale * 0.6);
  const compY = Math.min(75, ty * scale * 0.6);

  return (
    <div className="rounded-2xl border border-sky-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
          <Sliders className="h-4 w-4" />
        </span>
        <div>
          <h3 className="text-base font-bold text-slate-900">
            ห้องทดลองเสมือน: สมดุลต่อการเลื่อนที่ (ΣF = 0)
          </h3>
          <p className="text-xs text-slate-500">
            ปรับมวลแขวน (m) และมุมเชือกกับเพดาน (θ) เพื่อสังเกตการแตกแรง T cos θ และ T sin θ
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="space-y-4 rounded-xl bg-slate-50 p-4">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>มวลวัตถุ (m)</span>
              <span className="text-sky-700">{mass} kg</span>
            </div>
            <input
              type="range"
              min={1}
              max={20}
              step={1}
              value={mass}
              onChange={(e) => setMass(Number(e.target.value))}
              className="mt-1.5 w-full accent-sky-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>มุมเชือกกับเพดาน (θ)</span>
              <span className="text-sky-700">{angleDeg}°</span>
            </div>
            <input
              type="range"
              min={15}
              max={75}
              step={1}
              value={angleDeg}
              onChange={(e) => setAngleDeg(Number(e.target.value))}
              className="mt-1.5 w-full accent-sky-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 text-xs">
            <div className="rounded-lg bg-white p-2">
              <span className="text-slate-500">น้ำหนัก (mg)</span>
              <p className="font-bold text-rose-700">{weight.toFixed(0)} N</p>
            </div>
            <div className="rounded-lg bg-white p-2">
              <span className="text-slate-500">2T sin θ</span>
              <p className="font-bold text-emerald-700">
                {(2 * ty).toFixed(0)} N
              </p>
            </div>
            <div className="col-span-2 rounded-lg bg-sky-50 p-2.5">
              <span className="text-sky-800">แรงตึงเชือกแต่ละเส้น (T₁ = T₂)</span>
              <p className="text-base font-bold text-sky-950">
                {tension.toFixed(1)} N
              </p>
            </div>
          </div>
        </div>

        {/* SVG Force Diagram */}
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <svg
            viewBox="0 0 440 245"
            className="h-auto w-full max-w-md"
            aria-label="แผนภาพการแตกแรงในเชือกแขวนมวล"
          >
            {/* Ceiling */}
            <line
              x1="20"
              y1={ceilingY}
              x2="420"
              y2={ceilingY}
              stroke="#334155"
              strokeWidth="4"
            />

            {/* Ropes */}
            <line
              x1={leftAnchorX}
              y1={ceilingY}
              x2={knotX}
              y2={knotY}
              stroke="#0284c7"
              strokeWidth="3"
            />
            <line
              x1={rightAnchorX}
              y1={ceilingY}
              x2={knotX}
              y2={knotY}
              stroke="#0284c7"
              strokeWidth="3"
            />

            {/* Horizontal ceiling angle labels */}
            <text
              x={leftAnchorX + 16}
              y={ceilingY + 18}
              fontSize="11"
              fontWeight="600"
              fill="#0369a1"
            >
              θ={angleDeg}°
            </text>
            <text
              x={rightAnchorX - 42}
              y={ceilingY + 18}
              fontSize="11"
              fontWeight="600"
              fill="#0369a1"
            >
              θ={angleDeg}°
            </text>

            {/* Dashed force components around knot */}
            <line
              x1={knotX}
              y1={knotY}
              x2={knotX - compX}
              y2={knotY}
              stroke="#64748b"
              strokeWidth="1.5"
              strokeDasharray="4,3"
            />
            <line
              x1={knotX}
              y1={knotY}
              x2={knotX + compX}
              y2={knotY}
              stroke="#64748b"
              strokeWidth="1.5"
              strokeDasharray="4,3"
            />
            <line
              x1={knotX}
              y1={knotY}
              x2={knotX}
              y2={knotY - compY}
              stroke="#10b981"
              strokeWidth="2.5"
              strokeDasharray="4,3"
            />
            <text
              x={knotX + 8}
              y={knotY - compY + 6}
              fontSize="11"
              fontWeight="700"
              fill="#047857"
            >
              2T sin θ = {weight} N
            </text>

            {/* Hanging weight */}
            <line
              x1={knotX}
              y1={knotY}
              x2={knotX}
              y2="185"
              stroke="#e11d48"
              strokeWidth="3"
            />
            <rect
              x={knotX - 24}
              y="185"
              width="48"
              height="36"
              rx="6"
              fill="#fda4af"
              stroke="#be123c"
              strokeWidth="2"
            />
            <text
              x={knotX}
              y="207"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#881337"
            >
              {mass} kg
            </text>
            <text
              x={knotX + 32}
              y="207"
              fontSize="11"
              fontWeight="700"
              fill="#be123c"
            >
              mg = {weight} N
            </text>

            {/* Knot */}
            <circle cx={knotX} cy={knotY} r="5.5" fill="#0f172a" />
            <text
              x={leftAnchorX + (knotX - leftAnchorX) * 0.45 - 24}
              y={ceilingY + dy * 0.5}
              fontSize="11"
              fontWeight="700"
              fill="#0369a1"
            >
              T₁={tension.toFixed(0)}N
            </text>
            <text
              x={knotX + (rightAnchorX - knotX) * 0.55 + 6}
              y={ceilingY + dy * 0.5}
              fontSize="11"
              fontWeight="700"
              fill="#0369a1"
            >
              T₂={tension.toFixed(0)}N
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
