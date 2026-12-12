"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Zap } from "lucide-react";

export function RollerCoasterEnergyLab() {
  const [mass, setMass] = useState(2); // kg
  const [initialHeight, setInitialHeight] = useState(16); // m (4 - 20)
  const [progress, setProgress] = useState(0); // 0..1 along curved track
  const [isPlaying, setIsPlaying] = useState(true);
  const g = 10;

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      setProgress((prev) => {
        // Oscillate smoothly 0 -> 1 -> 0 using sin wave progression
        const next = prev + dt * 0.25;
        return next > 1 ? next - 1 : next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  // Smooth U-shaped parabolic valley: phase goes 0 -> 1 -> 0
  const phase = 0.5 - 0.5 * Math.cos(progress * Math.PI * 2); // 0 at left peak, 0.5 at bottom, 1 at right peak? Actually cos goes 1 -> -1 -> 1 so phase goes 0 -> 1 -> 0!
  // Let's map xPos from -1 (left peak) to +1 (right peak) smoothly
  const normX = -Math.cos(progress * Math.PI * 2); // -1 -> +1 -> -1
  const currentHeight = initialHeight * (normX * normX); // m: initialHeight at ends, 0 at bottom

  const totalEnergy = mass * g * initialHeight;
  const potentialEnergy = mass * g * currentHeight;
  const kineticEnergy = Math.max(0, totalEnergy - potentialEnergy);
  const speed = Math.sqrt((2 * kineticEnergy) / mass);

  // Build parabolic track SVG points (x: 40..440, y: bottom 180, top scaled)
  const maxH = 20;
  const toSvgX = (nx: number) => 240 + nx * 185;
  const toSvgY = (h: number) => 185 - (h / maxH) * 145;

  const trackPoints: string[] = [];
  for (let i = -20; i <= 20; i++) {
    const nx = i / 20;
    const h = initialHeight * nx * nx;
    trackPoints.push(`${toSvgX(nx).toFixed(1)},${toSvgY(h).toFixed(1)}`);
  }

  const ballX = toSvgX(normX);
  const ballY = toSvgY(currentHeight);
  const epPct = totalEnergy > 0 ? (potentialEnergy / totalEnergy) * 100 : 0;
  const ekPct = totalEnergy > 0 ? (kineticEnergy / totalEnergy) * 100 : 0;
  void phase;

  return (
    <div className="rounded-2xl border border-sky-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
            <Zap className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              ห้องทดลองเสมือน: กฎอนุรักษ์พลังงานกล (Eₚ + Eₖ = คงตัว)
            </h3>
            <p className="text-xs text-slate-500">
              สังเกตการเปลี่ยนรูปพลังงานศักย์โน้มถ่วงและพลังงานจลน์ตลอดรางโค้งไร้แรงเสียดทาน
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
                หยุดชั่วคราว
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                เล่นต่อ
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setProgress(0);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            รีเซ็ต
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="space-y-4 rounded-xl bg-slate-50 p-4 text-xs">
          <div>
            <div className="flex justify-between font-semibold text-slate-700">
              <span>ความสูงเริ่มต้น (h₀)</span>
              <span className="text-sky-700">{initialHeight} m</span>
            </div>
            <input
              type="range"
              min={4}
              max={20}
              step={1}
              value={initialHeight}
              onChange={(e) => setInitialHeight(Number(e.target.value))}
              className="mt-1.5 w-full accent-sky-600"
            />
          </div>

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

          {/* Live Energy Bars */}
          <div className="space-y-2.5 border-t border-slate-200 pt-3">
            <div>
              <div className="flex justify-between font-semibold text-indigo-800">
                <span>Eₚ = mgh</span>
                <span>{potentialEnergy.toFixed(0)} J</span>
              </div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-indigo-600"
                  style={{ width: `${epPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-emerald-800">
                <span>Eₖ = ½mv²</span>
                <span>{kineticEnergy.toFixed(0)} J</span>
              </div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-emerald-500"
                  style={{ width: `${ekPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="rounded-lg bg-white p-2">
                <span className="text-slate-500">ความสูง h</span>
                <p className="font-bold text-slate-900">
                  {currentHeight.toFixed(1)} m
                </p>
              </div>
              <div className="rounded-lg bg-white p-2">
                <span className="text-slate-500">อัตราเร็ว v</span>
                <p className="font-bold text-emerald-700">
                  {speed.toFixed(1)} m/s
                </p>
              </div>
              <div className="col-span-2 rounded-lg bg-sky-50 p-2">
                <span className="text-sky-700">พลังงานกลรวม (E_total)</span>
                <p className="text-sm font-bold text-sky-950">
                  {totalEnergy.toFixed(0)} J (คงตัวตลอดการเคลื่อนที่)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Curved Track SVG */}
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <svg
            viewBox="0 0 480 210"
            className="h-auto w-full"
            aria-label="รางโค้งจำลองกฎอนุรักษ์พลังงานกล"
          >
            {/* Reference ground */}
            <line
              x1="35"
              y1="185"
              x2="445"
              y2="185"
              stroke="#64748b"
              strokeWidth="2"
            />
            {/* Max height guide */}
            <line
              x1="45"
              y1={toSvgY(initialHeight)}
              x2="435"
              y2={toSvgY(initialHeight)}
              stroke="#cbd5e1"
              strokeWidth="1.5"
              strokeDasharray="4,4"
            />
            <text
              x="48"
              y={toSvgY(initialHeight) - 6}
              fontSize="10"
              fill="#64748b"
            >
              h₀ = {initialHeight} m
            </text>

            {/* Curved Track */}
            <polyline
              fill="none"
              stroke="#0284c7"
              strokeWidth="4"
              strokeLinecap="round"
              points={trackPoints.join(" ")}
            />

            {/* Moving Ball */}
            <circle
              cx={ballX}
              cy={ballY - 7}
              r="9"
              fill="#f59e0b"
              stroke="#b45309"
              strokeWidth="2"
            />
            <text
              x={ballX}
              y={ballY - 22}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#0f172a"
            >
              v = {speed.toFixed(1)} m/s
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
