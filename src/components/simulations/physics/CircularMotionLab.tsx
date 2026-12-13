"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RefreshCw } from "lucide-react";
import { LabMetricCard } from "@/components/simulations/shared/LabMetricCard";
import { LabShell } from "@/components/simulations/shared/LabShell";
import { LabSlider } from "@/components/simulations/shared/LabSlider";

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
    <LabShell
      accent="sky"
      icon={<RefreshCw className="h-4 w-4" />}
      title="ห้องทดลองเสมือน: การเคลื่อนที่แบบวงกลม (Fc = mv²/R)"
      subtitle="สังเกตทิศทางของเวกเตอร์ความเร็วเชิงเส้น (v) ที่ตั้งฉากกับแรงสู่ศูนย์กลาง (Fc) เสมอ"
      actions={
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
      }
      controls={
        <>
          <LabSlider
            label="มวลวัตถุ (m)"
            valueLabel={`${mass} kg`}
            min={1}
            max={10}
            value={mass}
            onChange={setMass}
            accent="sky"
          />

          <LabSlider
            label="อัตราเร็วเชิงเส้น (v)"
            valueLabel={`${speed} m/s`}
            min={2}
            max={12}
            value={speed}
            onChange={setSpeed}
            accent="emerald"
          />

          <LabSlider
            label="รัศมีวงโคจร (R)"
            valueLabel={`${radius} m`}
            min={1}
            max={5}
            step={0.5}
            value={radius}
            onChange={setRadius}
            accent="indigo"
          />

          <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
            <LabMetricCard label="a_c = v²/R" value={`${ac.toFixed(1)} m/s²`} />
            <LabMetricCard label="คาบ (T)" value={`${period.toFixed(2)} s`} />
            <LabMetricCard
              label="แรงสู่ศูนย์กลาง (Fc)"
              value={`${fc.toFixed(1)} N`}
              tone="rose"
              className="col-span-2"
              valueClassName="text-base text-rose-950"
            />
          </div>
        </>
      }
    >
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
      </LabShell>
  );
}
