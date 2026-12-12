"use client";

import { useEffect, useState } from "react";
import { ArrowLeftRight, Pause, Play, RotateCcw } from "lucide-react";

type CollisionMode = "elastic" | "inelastic";

export function CollisionLab() {
  const [mode, setMode] = useState<CollisionMode>("elastic");
  const [m1, setM1] = useState(4); // kg
  const [u1, setU1] = useState(6); // m/s (moving right)
  const [m2, setM2] = useState(2); // kg
  const [u2, setU2] = useState(0); // m/s
  const [time, setTime] = useState(0); // 0..4 seconds
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTime((prev) => {
        const next = prev + dt;
        return next > 4.0 ? 0 : next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  // Physics calculations (collision happens at t = 1.6 s)
  const tCollide = 1.6;
  const v1After =
    mode === "elastic"
      ? ((m1 - m2) * u1 + 2 * m2 * u2) / (m1 + m2)
      : (m1 * u1 + m2 * u2) / (m1 + m2);
  const v2After =
    mode === "elastic"
      ? (2 * m1 * u1 + (m2 - m1) * u2) / (m1 + m2)
      : v1After;

  const pBefore = m1 * u1 + m2 * u2;
  const pAfter = m1 * v1After + m2 * v2After;
  const ekBefore = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2;
  const ekAfter = 0.5 * m1 * v1After * v1After + 0.5 * m2 * v2After * v2After;

  // Cart positions along SVG x (track 30..450, collision point around x=240)
  const pxPerMeter = 16;
  const collideX = 240;
  let x1 = collideX - 24;
  let x2 = collideX + 24;

  if (time < tCollide) {
    const dtBefore = tCollide - time;
    x1 = collideX - 24 - u1 * dtBefore * pxPerMeter;
    x2 = collideX + 24 - u2 * dtBefore * pxPerMeter;
  } else {
    const dtAfter = time - tCollide;
    x1 = collideX - 24 + v1After * dtAfter * pxPerMeter;
    x2 = collideX + 24 + v2After * dtAfter * pxPerMeter;
  }

  const clampedX1 = Math.max(35, Math.min(410, x1));
  const clampedX2 = Math.max(35, Math.min(435, x2));
  const isPost = time >= tCollide;

  return (
    <div className="rounded-2xl border border-sky-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
            <ArrowLeftRight className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              ห้องทดลองเสมือน: การชนและกฎอนุรักษ์โมเมนตัม (Σp ก่อน = Σp หลัง)
            </h3>
            <p className="text-xs text-slate-500">
              เปรียบเทียบการชนแบบยืดหยุ่นสมบูรณ์และการชนแบบไม่ยืดหยุ่น (ติดกันไป)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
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
                เล่น
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setTime(0);
              setIsPlaying(true);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            ชนใหม่
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[270px_1fr]">
        <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-xs">
          <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-200 p-1 font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode("elastic");
                setTime(0);
              }}
              className={`rounded-md py-1.5 transition ${
                mode === "elastic"
                  ? "bg-white text-sky-800 shadow-xs"
                  : "text-slate-600"
              }`}
            >
              ยืดหยุ่นสมบูรณ์
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("inelastic");
                setTime(0);
              }}
              className={`rounded-md py-1.5 transition ${
                mode === "inelastic"
                  ? "bg-white text-amber-800 shadow-xs"
                  : "text-slate-600"
              }`}
            >
              ติดกันไป (Inelastic)
            </button>
          </div>

          <div className="space-y-1.5 rounded-lg bg-white p-2.5">
            <div className="flex justify-between font-semibold text-sky-800">
              <span>รถ A: m₁ = {m1} kg</span>
              <span>u₁ = +{u1} m/s</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={m1}
              onChange={(e) => {
                setM1(Number(e.target.value));
                setTime(0);
              }}
              className="w-full accent-sky-600"
            />
            <input
              type="range"
              min={2}
              max={10}
              step={1}
              value={u1}
              onChange={(e) => {
                setU1(Number(e.target.value));
                setTime(0);
              }}
              className="w-full accent-sky-600"
            />
          </div>

          <div className="space-y-1.5 rounded-lg bg-white p-2.5">
            <div className="flex justify-between font-semibold text-emerald-800">
              <span>รถ B: m₂ = {m2} kg</span>
              <span>u₂ = {u2} m/s</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={m2}
              onChange={(e) => {
                setM2(Number(e.target.value));
                setTime(0);
              }}
              className="w-full accent-emerald-600"
            />
            <input
              type="range"
              min={-4}
              max={3}
              step={1}
              value={u2}
              onChange={(e) => {
                setU2(Number(e.target.value));
                setTime(0);
              }}
              className="w-full accent-emerald-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-white p-2">
              <span className="text-slate-500">v₁ หลังชน</span>
              <p className="font-bold text-sky-700">{v1After.toFixed(2)} m/s</p>
            </div>
            <div className="rounded-lg bg-white p-2">
              <span className="text-slate-500">v₂ หลังชน</span>
              <p className="font-bold text-emerald-700">
                {v2After.toFixed(2)} m/s
              </p>
            </div>
            <div className="rounded-lg bg-indigo-50 p-2">
              <span className="text-indigo-700">Σp (kg·m/s)</span>
              <p className="font-bold text-indigo-950">
                {pBefore.toFixed(1)} → {pAfter.toFixed(1)}
              </p>
            </div>
            <div className="rounded-lg bg-amber-50 p-2">
              <span className="text-amber-700">ΣEₖ (J)</span>
              <p className="font-bold text-amber-950">
                {ekBefore.toFixed(0)} → {ekAfter.toFixed(0)}
              </p>
            </div>
          </div>
        </div>

        {/* 1D Track Animation */}
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <svg
            viewBox="0 0 480 180"
            className="h-auto w-full"
            aria-label="รางจำลองการชน 1 มิติ"
          >
            {/* Status label */}
            <text
              x="240"
              y="28"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill={isPost ? "#047857" : "#0369a1"}
            >
              {isPost
                ? mode === "inelastic"
                  ? `หลังชน: เคลื่อนที่ติดกันไป v = ${v1After.toFixed(2)} m/s`
                  : `หลังชน: v₁ = ${v1After.toFixed(2)} m/s, v₂ = ${v2After.toFixed(2)} m/s`
                : `ก่อนชน (t = ${time.toFixed(1)} s)`}
            </text>

            {/* Track */}
            <line
              x1="20"
              y1="135"
              x2="460"
              y2="135"
              stroke="#334155"
              strokeWidth="3"
            />

            {/* Cart A */}
            <g transform={`translate(${clampedX1 - 24}, 85)`}>
              <rect
                width="48"
                height="44"
                rx="6"
                fill="#0284c7"
                stroke="#075985"
                strokeWidth="2"
              />
              <text
                x="24"
                y="22"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#ffffff"
              >
                A ({m1}kg)
              </text>
              <text
                x="24"
                y="36"
                textAnchor="middle"
                fontSize="10"
                fill="#e0f2fe"
              >
                {(isPost ? v1After : u1).toFixed(1)} m/s
              </text>
              <circle cx="12" cy="48" r="5" fill="#1e293b" />
              <circle cx="36" cy="48" r="5" fill="#1e293b" />
            </g>

            {/* Cart B */}
            <g transform={`translate(${clampedX2 - 24}, 85)`}>
              <rect
                width="48"
                height="44"
                rx="6"
                fill="#059669"
                stroke="#065f46"
                strokeWidth="2"
              />
              <text
                x="24"
                y="22"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#ffffff"
              >
                B ({m2}kg)
              </text>
              <text
                x="24"
                y="36"
                textAnchor="middle"
                fontSize="10"
                fill="#d1fae5"
              >
                {(isPost ? v2After : u2).toFixed(1)} m/s
              </text>
              <circle cx="12" cy="48" r="5" fill="#1e293b" />
              <circle cx="36" cy="48" r="5" fill="#1e293b" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
