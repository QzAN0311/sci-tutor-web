"use client";

import { useMemo, useState } from "react";
import { FlaskConical } from "lucide-react";

type AcidKind = "strong" | "weak";

export function TitrationCurveLab() {
  const [acidKind, setAcidKind] = useState<AcidKind>("weak");
  const [acidConc, setAcidConc] = useState(0.1); // mol/L (25 mL sample, titrated with 0.1 M NaOH)

  const curve = useMemo(() => {
    const va = 25; // mL
    const cb = 0.1; // mol/L NaOH
    const vEq = (acidConc * va) / cb;
    const ka = 1.8e-5; // CH3COOH Ka

    const pts: string[] = [];
    for (let vb = 0; vb <= 50; vb += 0.5) {
      let ph = 7;
      const totalV = va + vb;
      const na = acidConc * va;
      const nb = cb * vb;

      if (Math.abs(vb - vEq) < 0.05) {
        if (acidKind === "strong") {
          ph = 7.0;
        } else {
          const cSalt = na / totalV;
          const kb = 1e-14 / ka;
          const oh = Math.sqrt(kb * cSalt);
          ph = 14 + Math.log10(oh);
        }
      } else if (vb < vEq) {
        if (acidKind === "strong") {
          const h = (na - nb) / totalV;
          ph = -Math.log10(Math.max(h, 1e-7));
        } else if (vb === 0) {
          const h = Math.sqrt(ka * acidConc);
          ph = -Math.log10(h);
        } else {
          // Buffer region
          const pka = -Math.log10(ka);
          ph = pka + Math.log10(nb / Math.max(na - nb, 1e-9));
        }
      } else {
        const oh = (nb - na) / totalV;
        ph = 14 + Math.log10(Math.max(oh, 1e-7));
      }

      ph = Math.min(13.8, Math.max(0.5, ph));
      const px = 48 + (vb / 50) * 420;
      const py = 190 - (ph / 14) * 165;
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }

    const eqPh =
      acidKind === "strong"
        ? 7.0
        : 14 + Math.log10(Math.sqrt((1e-14 / ka) * ((acidConc * va) / (va + vEq))));

    const eqX = 48 + (vEq / 50) * 420;
    const eqY = 190 - (eqPh / 14) * 165;

    return { polyline: pts.join(" "), vEq, eqPh, eqX, eqY };
  }, [acidKind, acidConc]);

  return (
    <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
          <FlaskConical className="h-4 w-4" />
        </span>
        <div>
          <h3 className="text-base font-bold text-slate-900">
            ห้องทดลองเสมือน: เส้นโค้งการไทเทรตกรด–เบส (Titration Curve)
          </h3>
          <p className="text-xs text-slate-500">
            ไทเทรตสารละลายกรด 25.0 mL ด้วย NaOH มาตรฐาน 0.10 mol/L
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="space-y-4 rounded-xl bg-slate-50 p-4">
          <div>
            <span className="block text-xs font-semibold text-slate-700">
              ชนิดของกรดที่นำมาไทเทรต
            </span>
            <div className="mt-1.5 grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => setAcidKind("strong")}
                className={`rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
                  acidKind === "strong"
                    ? "bg-emerald-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                กรดแก่ (HCl) + เบสแก่ (NaOH)
              </button>
              <button
                type="button"
                onClick={() => setAcidKind("weak")}
                className={`rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
                  acidKind === "weak"
                    ? "bg-emerald-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                กรดอ่อน (CH₃COOH) + เบสแก่ (NaOH)
              </button>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>ความเข้มข้นกรด</span>
              <span className="text-emerald-700">
                {acidConc.toFixed(2)} mol/L
              </span>
            </div>
            <input
              type="range"
              min={0.04}
              max={0.16}
              step={0.02}
              value={acidConc}
              onChange={(e) => setAcidConc(Number(e.target.value))}
              className="mt-1.5 w-full accent-emerald-600"
            />
          </div>

          <div className="space-y-2 border-t border-slate-200 pt-3 text-xs">
            <div className="rounded-lg bg-white p-2.5">
              <span className="text-slate-500">ปริมาตร NaOH ณ จุดสมมูล</span>
              <p className="text-sm font-bold text-slate-900">
                {curve.vEq.toFixed(1)} mL
              </p>
            </div>
            <div className="rounded-lg bg-emerald-50 p-2.5">
              <span className="text-emerald-800">pH ณ จุดสมมูล</span>
              <p className="text-sm font-bold text-emerald-950">
                {curve.eqPh.toFixed(2)}
              </p>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500">
              แถบสีชมพูคือช่วงเปลี่ยนสีของ <strong>ฟีนอล์ฟทาลีน</strong> (pH 8.3–10.0)
            </p>
          </div>
        </div>

        {/* Titration SVG */}
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <svg
            viewBox="0 0 500 220"
            className="h-auto w-full"
            aria-label="กราฟเส้นโค้งการไทเทรต"
          >
            {/* Phenolphthalein indicator band (pH 8.3 - 10.0) */}
            <rect
              x="48"
              y={190 - (10 / 14) * 165}
              width="420"
              height={((10 - 8.3) / 14) * 165}
              fill="#fbcfe8"
              fillOpacity="0.55"
            />

            {/* pH 7 dashed line */}
            <line
              x1="48"
              y1={190 - (7 / 14) * 165}
              x2="468"
              y2={190 - (7 / 14) * 165}
              stroke="#94a3b8"
              strokeWidth="1"
              strokeDasharray="4,4"
            />
            <text x="20" y={194 - (7 / 14) * 165} fontSize="10" fill="#64748b">
              pH 7
            </text>

            {/* Axes */}
            <line x1="48" y1="25" x2="48" y2="190" stroke="#334155" strokeWidth="2" />
            <line x1="48" y1="190" x2="468" y2="190" stroke="#334155" strokeWidth="2" />

            {/* Titration curve */}
            <polyline
              fill="none"
              stroke="#059669"
              strokeWidth="3"
              points={curve.polyline}
            />

            {/* Equivalence point */}
            <circle cx={curve.eqX} cy={curve.eqY} r="5" fill="#dc2626" />
            <text
              x={Math.min(410, curve.eqX + 8)}
              y={Math.max(20, curve.eqY - 6)}
              fontSize="11"
              fontWeight="700"
              fill="#b91c1c"
            >
              จุดสมมูล ({curve.vEq.toFixed(1)} mL, pH {curve.eqPh.toFixed(1)})
            </text>

            <text x="16" y="22" fontSize="10" fill="#475569">
              pH 14
            </text>
            <text x="260" y="210" textAnchor="middle" fontSize="11" fill="#475569">
              ปริมาตร NaOH ที่เติม (mL)
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
