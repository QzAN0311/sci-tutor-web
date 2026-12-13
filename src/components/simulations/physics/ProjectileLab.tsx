"use client";

import { useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw, Sliders } from "lucide-react";
import { LabMetricCard } from "@/components/simulations/shared/LabMetricCard";
import { LabShell } from "@/components/simulations/shared/LabShell";
import { LabSlider } from "@/components/simulations/shared/LabSlider";
import {
  computeProjectileInstant,
  computeProjectileMetrics,
} from "@/lib/sim-math/projectile";

export function ProjectileLab() {
  const [speed, setSpeed] = useState(20); // m/s
  const [angleDeg, setAngleDeg] = useState(45); // degrees
  const [gravity, setGravity] = useState<9.8 | 10>(10);
  const [elapsed, setElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const metrics = useMemo(
    () => computeProjectileMetrics({ speed, angleDeg, gravity }),
    [speed, angleDeg, gravity]
  );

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

  const { activeT, currVy, ballPx, ballPy, vxVecLen, vyVecLen } =
    computeProjectileInstant(metrics, gravity, elapsed);

  return (
    <LabShell
      accent="sky"
      icon={<Sliders className="h-4 w-4" />}
      title="ห้องทดลองเสมือน: การเคลื่อนที่แบบโพรเจกไทล์"
      subtitle="ปรับความเร็วต้น (u) มุมยิง (θ) และค่า g พร้อมเวกเตอร์ความเร็ว vₓ, vᵧ แบบเรียลไทล์"
      actions={
        <>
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
        </>
      }
      controls={
        <>
          <LabSlider
            label="ความเร็วต้น (u)"
            valueLabel={`${speed} m/s`}
            min={5}
            max={50}
            value={speed}
            onChange={(val) => {
              setSpeed(val);
              setElapsed(0);
            }}
            accent="sky"
          />

          <LabSlider
            label="มุมยิง (θ)"
            valueLabel={`${angleDeg}°`}
            min={10}
            max={85}
            value={angleDeg}
            onChange={(val) => {
              setAngleDeg(val);
              setElapsed(0);
            }}
            accent="sky"
          />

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

          <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
            <LabMetricCard
              label="vₓ (คงตัว)"
              value={`${metrics.ux.toFixed(1)} m/s`}
            />
            <LabMetricCard
              label={`vᵧ ณ t=${activeT.toFixed(1)}s`}
              value={`${currVy.toFixed(1)} m/s`}
              valueClassName="text-rose-700"
            />
            <LabMetricCard
              label="เวลาทั้งหมด (T)"
              value={`${metrics.totalTime.toFixed(2)} s`}
              valueClassName="text-indigo-700"
            />
            <LabMetricCard
              label="จุดสูงสุด (H)"
              value={`${metrics.maxHeight.toFixed(1)} m`}
              valueClassName="text-emerald-700"
            />
            <LabMetricCard
              label="ระยะตกไกลสุด (R)"
              value={`${metrics.range.toFixed(1)} เมตร`}
              tone="sky"
              className="col-span-2"
              valueClassName="text-sm text-sky-900"
            />
          </div>
        </>
      }
    >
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
      </LabShell>
  );
}
