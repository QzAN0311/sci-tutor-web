"use client";

import { useMemo, useState } from "react";
import { Sliders } from "lucide-react";

export function ProjectileLab() {
  const [speed, setSpeed] = useState(20); // m/s
  const [angleDeg, setAngleDeg] = useState(45); // degrees
  const [gravity, setGravity] = useState<9.8 | 10>(10);

  const metrics = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180;
    const ux = speed * Math.cos(rad);
    const uy = speed * Math.sin(rad);
    const totalTime = (2 * uy) / gravity;
    const maxHeight = (uy * uy) / (2 * gravity);
    const range = ux * totalTime;

    // SVG plot area: width 520, height 220, origin at (40, 190)
    const originX = 40;
    const originY = 190;
    const maxPlotX = 450; // corresponds to 260 m
    const maxPlotY = 155; // corresponds to 130 m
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
    };
  }, [speed, angleDeg, gravity]);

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
              ปรับความเร็วต้น (u) มุมยิง (θ) และค่า g เพื่อสังเกตวิถีพาราโบลา
            </p>
          </div>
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
              onChange={(e) => setSpeed(Number(e.target.value))}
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
              onChange={(e) => setAngleDeg(Number(e.target.value))}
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
                  onClick={() => setGravity(gVal)}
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
              <span className="text-slate-500">uₓ</span>
              <p className="font-bold text-slate-900">
                {metrics.ux.toFixed(1)} m/s
              </p>
            </div>
            <div className="rounded-lg bg-white p-2">
              <span className="text-slate-500">uᵧ</span>
              <p className="font-bold text-slate-900">
                {metrics.uy.toFixed(1)} m/s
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
            {/* Grid */}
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
              strokeWidth="3"
              points={metrics.polyline}
            />

            {/* Launch, peak, landing markers */}
            <circle cx={metrics.originX} cy={metrics.originY} r="4.5" fill="#dc2626" />
            <circle cx={metrics.peakX} cy={metrics.peakY} r="4.5" fill="#10b981" />
            <circle cx={metrics.endX} cy={metrics.originY} r="4.5" fill="#2563eb" />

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
