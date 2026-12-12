"use client";

import { useEffect, useState } from "react";
import { FlaskConical } from "lucide-react";

const GAS_OPTIONS = [
  { formula: "CO₂", name: "คาร์บอนไดออกไซด์", molarMass: 44, color: "#0284c7" },
  { formula: "O₂", name: "ออกซิเจน", molarMass: 32, color: "#059669" },
  { formula: "NH₃", name: "แอมโมเนีย", molarMass: 17, color: "#7c3aed" },
  { formula: "CH₄", name: "มีเทน", molarMass: 16, color: "#d97706" },
  { formula: "H₂", name: "ไฮโดรเจน", molarMass: 2, color: "#e11d48" },
] as const;

// Deterministic initial molecule offsets
const MOLECULE_SEEDS = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  baseX: ((i * 53 + 17) % 100) / 100,
  baseY: ((i * 37 + 29) % 100) / 100,
  speedX: ((i % 5) - 2) * 0.35 + 0.45,
  speedY: (((i + 2) % 5) - 2) * 0.35 + 0.35,
}));

export function MoleConverterLab() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [moles, setMoles] = useState(1.0); // 0.2 - 4.0 mol
  const [tickSec, setTickSec] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const loop = (now: number) => {
      setTickSec((now - start) / 1000);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const gas = GAS_OPTIONS[selectedIdx];
  const massG = moles * gas.molarMass;
  const volumeStp = moles * 22.4;
  const particlesCoeff = (moles * 6.02).toFixed(2);
  const visibleMolecules = Math.max(2, Math.round(moles * 6));

  // Cylinder dimensions (height scales linearly with moles 0.2..4.0)
  const cylX = 110;
  const cylW = 180;
  const cylBottom = 185;
  const gasHeight = 14 + (moles / 4.0) * 126; // 20..140 px
  const pistonY = cylBottom - gasHeight;

  return (
    <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
          <FlaskConical className="h-4 w-4" />
        </span>
        <div>
          <h3 className="text-base font-bold text-slate-900">
            ห้องทดลองเสมือน: โมล มวล อนุภาค และปริมาตรแก๊สที่ STP (22.4 dm³/mol)
          </h3>
          <p className="text-xs text-slate-500">
            เลือกชนิดแก๊สและปรับจำนวนโมล (n) เพื่อดูปริมาตรลูกสูบและจำนวนอนุภาคที่เปลี่ยนแปลง
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[270px_1fr]">
        <div className="space-y-4 rounded-xl bg-slate-50 p-4 text-xs">
          <div>
            <span className="block font-semibold text-slate-700">
              เลือกแก๊สที่ต้องการศึกษา
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {GAS_OPTIONS.map((item, idx) => (
                <button
                  key={item.formula}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`rounded-lg px-2.5 py-1.5 font-semibold transition ${
                    selectedIdx === idx
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.formula} (M={item.molarMass})
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold text-slate-700">
              <span>จำนวนโมล (n)</span>
              <span className="text-emerald-700">{moles.toFixed(1)} mol</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={4.0}
              step={0.2}
              value={moles}
              onChange={(e) => setMoles(Number(e.target.value))}
              className="mt-1.5 w-full accent-emerald-600"
            />
          </div>

          <div className="space-y-2 border-t border-slate-200 pt-3">
            <div className="rounded-lg bg-white p-2.5">
              <span className="text-slate-500">
                มวลของ {gas.name} (g = n × M)
              </span>
              <p className="text-sm font-bold text-slate-900">
                {massG.toFixed(1)} g
              </p>
            </div>
            <div className="rounded-lg bg-white p-2.5">
              <span className="text-slate-500">จำนวนโมเลกุล (N = n × Nₐ)</span>
              <p className="text-sm font-bold text-indigo-700">
                {particlesCoeff} × 10²³ โมเลกุล
              </p>
            </div>
            <div className="rounded-lg bg-emerald-50 p-2.5">
              <span className="text-emerald-800">
                ปริมาตรที่ STP (V = 22.4 × n)
              </span>
              <p className="text-base font-bold text-emerald-950">
                {volumeStp.toFixed(2)} dm³ (L)
              </p>
            </div>
          </div>
        </div>

        {/* Animated Gas Piston SVG */}
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <svg
            viewBox="0 0 400 210"
            className="h-auto w-full max-w-md"
            aria-label="กระบอกสูบจำลองปริมาตรแก๊สที่ STP"
          >
            {/* Cylinder walls */}
            <rect
              x={cylX}
              y="35"
              width={cylW}
              height={cylBottom - 35}
              fill="#ffffff"
              stroke="#475569"
              strokeWidth="3"
            />

            {/* Gas fill */}
            <rect
              x={cylX + 2}
              y={pistonY}
              width={cylW - 4}
              height={gasHeight}
              fill={gas.color}
              fillOpacity="0.14"
            />

            {/* Animated molecules */}
            {MOLECULE_SEEDS.slice(0, visibleMolecules).map((seed) => {
              const px =
                cylX +
                12 +
                ((seed.baseX + Math.abs(Math.sin(tickSec * seed.speedX + seed.id))) %
                  1) *
                  (cylW - 24);
              const py =
                pistonY +
                8 +
                ((seed.baseY + Math.abs(Math.cos(tickSec * seed.speedY + seed.id))) %
                  1) *
                  Math.max(6, gasHeight - 16);
              return (
                <circle
                  key={seed.id}
                  cx={px}
                  cy={py}
                  r="4"
                  fill={gas.color}
                />
              );
            })}

            {/* Movable piston */}
            <rect
              x={cylX + 2}
              y={pistonY - 10}
              width={cylW - 4}
              height="10"
              fill="#334155"
            />
            <rect
              x={cylX + cylW / 2 - 5}
              y="12"
              width="10"
              height={Math.max(0, pistonY - 22)}
              fill="#64748b"
            />

            <text
              x={cylX + cylW + 14}
              y={pistonY + gasHeight / 2}
              fontSize="12"
              fontWeight="700"
              fill="#047857"
            >
              V = {volumeStp.toFixed(1)} L
            </text>
            <text
              x={cylX + cylW / 2}
              y="202"
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="#475569"
            >
              สภาวะ STP (0 °C, 1 atm)
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
