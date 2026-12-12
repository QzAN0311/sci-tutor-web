"use client";

import { useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw, Sliders } from "lucide-react";

export function ProjectileLab() {
  const [speed, setSpeed] = useState(20); // m/s
  const [angleDeg, setAngleDeg] = useState(45); // degrees
  const [gravity, setGravity] = useState<9.8 | 10>(10);
  const [elapsed, setElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const metrics = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180;
    const ux = speed * Math.cos(rad);
    const uy = speed * Math.sin(rad);
    const totalTime = (2 * uy) / gravity;
    const maxHeight = (uy * uy) / (2 * gravity);
    const range = ux * totalTime;

    const originX = 40;
    const originY = 190;
    const maxPlotX = 450;
    const maxPlotY = 155;
    const scaleX = maxPlotX / 260;
    const scaleY = maxPlotY / 130;

    const points: string[] = [];
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = (totalTime * i) / steps;
      const x = ux * t;
      const y = uy * t - 0.5 * gravity * t * t;
      const px = originX + x * scaleX;
      const py = originY - Math.max(0, y) * scaleY;
      points.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }

    const peakX = originX + (range / 2) * scaleX;
    const peakY = originY - maxHeight * scaleY;
    const endX = originX + range * scaleX;

    return {
      ux,
      uy,
      totalTime,
      maxHeight,
      range,
      polyline: points.join(" "),
      peakX,
      peakY,
      endX,
      originX,
      originY,
      scaleX,
      scaleY,
    };
  }, [speed, angleDeg, gravity]);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setElapsed((prev) => {
        const next = prev + dt;
        return next > metrics.totalTime + 0.5 ? 0 : next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, metrics.totalTime]);

  const activeT = Math.min(elapsed, metrics.totalTime);
  const currX = metrics.ux * activeT;
  const currY = Math.max(
    0,
    metrics.uy * activeT - 0.5 * gravity * activeT * activeT
  );
  const currVy = metrics.uy - gravity * activeT;
  const ballPx = metrics.originX + currX * metrics.scaleX;
  const ballPy = metrics.originY - currY * metrics.scaleY;

  const vxVecLen = Math.min(45, metrics.ux * 1.1);
  const vyVecLen = Math.max(-45, Math.min(45, currVy * 1.1));

  return (
    <div className="rounded-2xl border border-sky-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
            <Sliders className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              ห้องทดลองเสมือน: การเคลื่อนที่แบบโพรเจกไทล์
            </h3>
            <p className="text-xs text-slate-500">
              ปรับความเร็วต้น (u) มุมยิง (θ) และค่า g พร้อมเวกเตอร์ความเร็ว vₓ, vᵧ แบบเรียลไทล์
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
                ยิงต่อ
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setElapsed(0);
              setIsPlaying(true);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            ยิงใหม่
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Sliders */}
        <div className="space-y-4 rounded-xl bg-slate-50 p-4">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>ความเร็วต้น (u)</span>
              <span className="text-sky-700">{speed} m/s</span>
            </div>
            <input
              type="range"
              min={5}
              max={50}
              step={1}
              value={speed}
              onChange={(e) => {
                setSpeed(Number(e.target.value));
                setElapsed(0);
              }}
              className="mt-1.5 w-full accent-sky-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>มุมยิง (θ)</span>
              <span className="text-sky-700">{angleDeg}°</span>
            </div>
            <input
              type="range"
              min={10}
              max={85}
              step={1}
              value={angleDeg}
              onChange={(e) => {
                setAngleDeg(Number(e.target.value));
                setElapsed(0);
              }}
              className="mt-1.5 w-full accent-sky-600"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700">
              ความเร่งโน้มถ่วง (g)
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {([10, 9.8] as const).map((gVal) => (
                <button
                  key={gVal}
                  type="button"
                  onClick={() => {
                    setGravity(gVal);
                    setElapsed(0);
                  }}
                  className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                    gravity === gVal
                      ? "bg-sky-600 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {gVal} m/s²
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 text-xs">
            <div className="rounded-lg bg-white p-2">
              <span className="text-slate-500">vₓ (คงตัว)</span>
              <p className="font-bold text-slate-900">
                {metrics.ux.toFixed(1)} m/s
              </p>
            </div>
            <div className="rounded-lg bg-white p-2">
              <span className="text-slate-500">vᵧ ณ t={activeT.toFixed(1)}s</span>
              <p className="font-bold text-rose-700">
                {currVy.toFixed(1)} m/s
              </p>
            </div>
            <div className="rounded-lg bg-white p-2">
              <span className="text-slate-500">เวลาทั้งหมด (T)</span>
              <p className="font-bold text-indigo-700">
                {metrics.totalTime.toFixed(2)} s
              </p>
            </div>
            <div className="rounded-lg bg-white p-2">
              <span className="text-slate-500">จุดสูงสุด (H)</span>
              <p className="font-bold text-emerald-700">
                {metrics.maxHeight.toFixed(1)} m
              </p>
            </div>
            <div className="col-span-2 rounded-lg bg-sky-50 p-2">
              <span className="text-sky-700">ระยะตกไกลสุด (R)</span>
              <p className="text-sm font-bold text-sky-900">
                {metrics.range.toFixed(1)} เมตร
              </p>
            </div>
          </div>
        </div>

        {/* SVG Trajectory */}
        <div className="flex flex-col justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <svg
            viewBox="0 0 520 220"
            className="h-auto w-full"
            aria-label="กราฟจำลองวิถีโพรเจกไทล์"
          >
            <line
              x1={metrics.originX}
              y1={metrics.originY}
              x2="500"
              y2={metrics.originY}
              stroke="#334155"
              strokeWidth="2"
            />
            <line
              x1={metrics.originX}
              y1="20"
              x2={metrics.originX}
              y2={metrics.originY}
              stroke="#64748b"
              strokeWidth="1.5"
            />

            {/* Peak height guide */}
            <line
              x1={metrics.peakX}
              y1={metrics.peakY}
              x2={metrics.peakX}
              y2={metrics.originY}
              stroke="#10b981"
              strokeWidth="1.5"
              strokeDasharray="4,4"
            />

            {/* Parabolic path */}
            <polyline
              fill="none"
              stroke="#0284c7"
              strokeWidth="2.5"
              strokeDasharray="5,3"
              points={metrics.polyline}
            />

            {/* Velocity vectors on moving ball */}
            <line
              x1={ballPx}
              y1={ballPy}
              x2={ballPx + vxVecLen}
              y2={ballPy}
              stroke="#0f766e"
              strokeWidth="2"
            />
            <line
              x1={ballPx}
              y1={ballPy}
              x2={ballPx}
              y2={ballPy - vyVecLen}
              stroke="#e11d48"
              strokeWidth="2"
            />

            {/* Moving projectile ball */}
            <circle
              cx={ballPx}
              cy={ballPy}
              r="6.5"
              fill="#f59e0b"
              stroke="#b45309"
              strokeWidth="2"
            />

            {/* Launch, peak, landing markers */}
            <circle cx={metrics.originX} cy={metrics.originY} r="4" fill="#dc2626" />
            <circle cx={metrics.peakX} cy={metrics.peakY} r="4" fill="#10b981" />
            <circle cx={metrics.endX} cy={metrics.originY} r="4" fill="#2563eb" />

            <text
              x={metrics.peakX}
              y={Math.max(16, metrics.peakY - 8)}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#047857"
            >
              H = {metrics.maxHeight.toFixed(1)} m
            </text>
            <text
              x={Math.min(470, metrics.endX)}
              y={metrics.originY + 16}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#1d4ed8"
            >
              R = {metrics.range.toFixed(1)} m
            </text>
            <text x="14" y="26" fontSize="10" fill="#475569">
              y (m)
            </text>
            <text x="488" y="206" fontSize="10" fill="#475569">
              x (m)
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
