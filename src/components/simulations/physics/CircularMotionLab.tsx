"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RefreshCw } from "lucide-react";

export function CircularMotionLab() {
  const [mass, setMass] = useState(2); // kg
  const [speed, setSpeed] = useState(6); // m/s
  const [radius, setRadius] = useState(3); // m
  const [theta, setTheta] = useState(0); // radians
  const [isPlaying, setIsPlaying] = useState(true);

  const omega = speed / radius; // rad/s
  const ac = (speed * speed) / radius;
  const fc = mass * ac;
  const period = (2 * Math.PI * radius) / speed;

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTheta((prev) => (prev + omega * dt) % (Math.PI * 2));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, omega]);

  const cx = 190;
  const cy = 115;
  const rPx = 30 + radius * 11; // 41..85 px
  const objX = cx + rPx * Math.cos(theta);
  const objY = cy + rPx * Math.sin(theta);

  // Tangent velocity vector (perpendicular to radius, clockwise/counter-clockwise)
  const vLen = 16 + speed * 2.6;
  const vxEnd = objX - vLen * Math.sin(theta);
  const vyEnd = objY + vLen * Math.cos(theta);

  // Centripetal force vector pointing inward toward (cx, cy)
  const fLen = Math.min(rPx - 10, 16 + fc * 0.65);
  const fxEnd = objX - fLen * Math.cos(theta);
  const fyEnd = objY - fLen * Math.sin(theta);

  return (
    <div className="rounded-2xl border border-sky-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
            <RefreshCw className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              ห้องทดลองเสมือน: การเคลื่อนที่แบบวงกลม (Fc = mv²/R)
            </h3>
            <p className="text-xs text-slate-500">
              สังเกตทิศทางของเวกเตอร์ความเร็วเชิงเส้น (v) ที่ตั้งฉากกับแรงสู่ศูนย์กลาง (Fc) เสมอ
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-700"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              หยุด
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              หมุนต่อ
            </>
          )}
        </button>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="space-y-4 rounded-xl bg-slate-50 p-4 text-xs">
          <div>
            <div className="flex justify-between font-semibold text-slate-700">
              <span>มวลวัตถุ (m)</span>
              <span className="text-sky-700">{mass} kg</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={mass}
              onChange={(e) => setMass(Number(e.target.value))}
              className="mt-1.5 w-full accent-sky-600"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold text-slate-700">
              <span>อัตราเร็วเชิงเส้น (v)</span>
              <span className="text-emerald-700">{speed} m/s</span>
            </div>
            <input
              type="range"
              min={2}
              max={12}
              step={1}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="mt-1.5 w-full accent-emerald-600"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold text-slate-700">
              <span>รัศมีวงโคจร (R)</span>
              <span className="text-indigo-700">{radius} m</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={0.5}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="mt-1.5 w-full accent-indigo-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
            <div className="rounded-lg bg-white p-2">
              <span className="text-slate-500">a_c = v²/R</span>
              <p className="font-bold text-slate-900">{ac.toFixed(1)} m/s²</p>
            </div>
            <div className="rounded-lg bg-white p-2">
              <span className="text-slate-500">คาบ (T)</span>
              <p className="font-bold text-slate-900">{period.toFixed(2)} s</p>
            </div>
            <div className="col-span-2 rounded-lg bg-rose-50 p-2.5">
              <span className="text-rose-800">แรงสู่ศูนย์กลาง (Fc)</span>
              <p className="text-base font-bold text-rose-950">
                {fc.toFixed(1)} N
              </p>
            </div>
          </div>
        </div>

        {/* Orbit SVG */}
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <svg
            viewBox="0 0 380 230"
            className="h-auto w-full max-w-md"
            aria-label="จำลองการเคลื่อนที่แบบวงกลม"
          >
            {/* Orbit ring */}
            <circle
              cx={cx}
              cy={cy}
              r={rPx}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="2"
              strokeDasharray="5,4"
            />

            {/* Radius string */}
            <line
              x1={cx}
              y1={cy}
              x2={objX}
              y2={objY}
              stroke="#cbd5e1"
              strokeWidth="2"
            />

            {/* Centripetal force arrow (inward) */}
            <line
              x1={objX}
              y1={objY}
              x2={fxEnd}
              y2={fyEnd}
              stroke="#e11d48"
              strokeWidth="3"
            />
            <text
              x={fxEnd}
              y={fyEnd - 6}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#be123c"
            >
              Fc
            </text>

            {/* Velocity vector (tangent) */}
            <line
              x1={objX}
              y1={objY}
              x2={vxEnd}
              y2={vyEnd}
              stroke="#059669"
              strokeWidth="3"
            />
            <text
              x={vxEnd + 6}
              y={vyEnd}
              fontSize="11"
              fontWeight="700"
              fill="#047857"
            >
              v
            </text>

            {/* Center */}
            <circle cx={cx} cy={cy} r="4.5" fill="#0f172a" />

            {/* Orbiting mass */}
            <circle
              cx={objX}
              cy={objY}
              r="9"
              fill="#0284c7"
              stroke="#ffffff"
              strokeWidth="2"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
