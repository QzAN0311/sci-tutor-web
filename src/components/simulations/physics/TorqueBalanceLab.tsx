"use client";

import { useState } from "react";
import { Scale } from "lucide-react";

export function TorqueBalanceLab() {
  const [m1, setM1] = useState(4); // kg (left)
  const [d1, setD1] = useState(2.0); // m
  const [m2, setM2] = useState(4); // kg (right)
  const [d2, setD2] = useState(2.0); // m
  const g = 10;

  const torqueLeft = m1 * g * d1; // Counter-clockwise
  const torqueRight = m2 * g * d2; // Clockwise
  const netTorque = torqueLeft - torqueRight; // >0 tilts left down
  const isBalanced = Math.abs(netTorque) < 0.01;

  // Map netTorque to beam tilt angle (-16° to +16°, negative rotates counter-clockwise in SVG)
  const tiltDeg = Math.max(-16, Math.min(16, (-netTorque / 250) * 16));

  const autoBalance = () => {
    // Adjust d2 to match torqueLeft, clamped between 0.5 and 4.0 m
    const idealD2 = (m1 * d1) / m2;
    if (idealD2 >= 0.5 && idealD2 <= 4.0) {
      setD2(Number(idealD2.toFixed(2)));
    } else {
      const idealM2 = Math.max(1, Math.min(10, Math.round((m1 * d1) / d2)));
      setM2(idealM2);
      setD2(Number(((m1 * d1) / idealM2).toFixed(2)));
    }
  };

  // Beam pixels: center (240, 130), 1 meter = 42 px
  const cx = 240;
  const cy = 130;
  const leftX = cx - d1 * 42;
  const rightX = cx + d2 * 42;

  return (
    <div className="rounded-2xl border border-sky-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
            <Scale className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              ห้องทดลองเสมือน: โมเมนต์และความสมดุลต่อการหมุน (ΣM = 0)
            </h3>
            <p className="text-xs text-slate-500">
              ปรับมวลและระยะห่างจากจุดหมุน เพื่อสังเกตโมเมนต์ทวนเข็มและตามเข็มนาฬิกา
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={autoBalance}
          className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
        >
          จัดให้สมดุลอัตโนมัติ
        </button>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[270px_1fr]">
        <div className="space-y-4 rounded-xl bg-slate-50 p-4 text-xs">
          <div className="space-y-2 rounded-lg bg-white p-3">
            <p className="font-bold text-sky-800">ฝั่งซ้าย (ทวนเข็มนาฬิกา)</p>
            <div className="flex justify-between font-semibold text-slate-700">
              <span>มวล m₁</span>
              <span>{m1} kg</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={m1}
              onChange={(e) => setM1(Number(e.target.value))}
              className="w-full accent-sky-600"
            />
            <div className="flex justify-between font-semibold text-slate-700">
              <span>ระยะ r₁</span>
              <span>{d1.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={4.0}
              step={0.5}
              value={d1}
              onChange={(e) => setD1(Number(e.target.value))}
              className="w-full accent-sky-600"
            />
          </div>

          <div className="space-y-2 rounded-lg bg-white p-3">
            <p className="font-bold text-amber-800">ฝั่งขวา (ตามเข็มนาฬิกา)</p>
            <div className="flex justify-between font-semibold text-slate-700">
              <span>มวล m₂</span>
              <span>{m2} kg</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={m2}
              onChange={(e) => setM2(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
            <div className="flex justify-between font-semibold text-slate-700">
              <span>ระยะ r₂</span>
              <span>{d2.toFixed(2)} m</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={4.0}
              step={0.25}
              value={d2}
              onChange={(e) => setD2(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-sky-50 p-2">
              <span className="text-sky-700">M ทวนเข็ม</span>
              <p className="font-bold text-sky-950">{torqueLeft.toFixed(1)} N·m</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-2">
              <span className="text-amber-700">M ตามเข็ม</span>
              <p className="font-bold text-amber-950">{torqueRight.toFixed(1)} N·m</p>
            </div>
            <div
              className={`col-span-2 rounded-lg p-2.5 font-bold ${
                isBalanced
                  ? "bg-emerald-100 text-emerald-900"
                  : "bg-rose-50 text-rose-800"
              }`}
            >
              {isBalanced
                ? "สมดุลต่อการหมุน (M ทวน = M ตาม)"
                : netTorque > 0
                  ? `เอียงซ้าย (M ทวนมากกว่า ${netTorque.toFixed(1)} N·m)`
                  : `เอียงขวา (M ตามมากกว่า ${Math.abs(netTorque).toFixed(1)} N·m)`}
            </div>
          </div>
        </div>

        {/* Animated Seesaw SVG */}
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <svg
            viewBox="0 0 480 220"
            className="h-auto w-full max-w-lg"
            aria-label="คานจำลองโมเมนต์ของแรง"
          >
            {/* Base */}
            <line
              x1="40"
              y1="195"
              x2="440"
              y2="195"
              stroke="#94a3b8"
              strokeWidth="2"
            />
            {/* Pivot triangle */}
            <polygon
              points={`${cx},132 ${cx - 22},195 ${cx + 22},195`}
              fill="#475569"
            />

            {/* Rotating Beam */}
            <g
              style={{
                transform: `rotate(${tiltDeg}deg)`,
                transformOrigin: `${cx}px ${cy}px`,
                transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <rect
                x="55"
                y={cy - 5}
                width="370"
                height="10"
                rx="4"
                fill="#1e293b"
              />
              {/* Tick marks every 1m (42px) */}
              {[-4, -3, -2, -1, 1, 2, 3, 4].map((m) => (
                <line
                  key={m}
                  x1={cx + m * 42}
                  y1={cy - 5}
                  x2={cx + m * 42}
                  y2={cy + 5}
                  stroke="#94a3b8"
                  strokeWidth="1.5"
                />
              ))}

              {/* Left weight */}
              <rect
                x={leftX - 18}
                y={cy - 39}
                width="36"
                height="34"
                rx="5"
                fill="#0284c7"
              />
              <text
                x={leftX}
                y={cy - 18}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#ffffff"
              >
                {m1}kg
              </text>

              {/* Right weight */}
              <rect
                x={rightX - 18}
                y={cy - 39}
                width="36"
                height="34"
                rx="5"
                fill="#d97706"
              />
              <text
                x={rightX}
                y={cy - 18}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#ffffff"
              >
                {m2}kg
              </text>
            </g>

            {/* Pivot Dot */}
            <circle cx={cx} cy={cy} r="5" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
          </svg>
        </div>
      </div>
    </div>
  );
}
