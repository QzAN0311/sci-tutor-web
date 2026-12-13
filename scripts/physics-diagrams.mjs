/**
 * Generates clean, textbook-style inline SVG illustrations for Physics problems
 * (Chapters 4-7) when the source data does not already provide an extraSvg.
 *
 * Uses explicit <polygon> arrowheads instead of <defs><marker id="..."> so
 * multiple SVGs on the same web or print page never collide on DOM IDs.
 */

function wrapSvg(ariaLabel, inner) {
  return `<div class="svg-wrap my-2 max-w-[330px]"><svg viewBox="0 0 320 140" width="100%" height="125" role="img" aria-label="${ariaLabel}">${inner}</svg></div>`;
}

const BG = `<rect x="1" y="1" width="318" height="138" rx="8" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.2"/>`;

function arrow(x1, y1, x2, y2, color = "#4f46e5", sw = 2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const hx = x2 - ux * 7;
  const hy = y2 - uy * 7;
  const px = -uy * 3.5;
  const py = ux * 3.5;
  return `<line x1="${x1}" y1="${y1}" x2="${(x2 - ux * 4).toFixed(1)}" y2="${(y2 - uy * 4).toFixed(1)}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/><polygon points="${x2},${y2} ${(hx + px).toFixed(1)},${(hy + py).toFixed(1)} ${(hx - px).toFixed(1)},${(hy - py).toFixed(1)}" fill="${color}"/>`;
}

function txt(x, y, label, color = "#1e293b", size = 11, weight = 600, anchor = "middle") {
  return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" font-family="sans-serif" text-anchor="${anchor}">${label}</text>`;
}

const DIAGRAMS = {
  // ---------------- CHAPTER 4: EQUILIBRIUM ----------------
  com1d: () =>
    wrapSvg(
      "แผนภาพศูนย์กลางมวลบนแกน x",
      BG +
        `<line x1="28" y1="88" x2="292" y2="88" stroke="#475569" stroke-width="2"/>` +
        arrow(272, 88, 295, 88, "#475569", 1.8) +
        txt(296, 102, "x", "#475569", 11, 700) +
        `<circle cx="75" cy="70" r="10" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>` +
        `<line x1="75" y1="80" x2="75" y2="93" stroke="#64748b" stroke-width="1.2"/>` +
        txt(75, 53, "m₁", "#4338ca") +
        txt(75, 107, "x₁", "#475569", 10) +
        `<circle cx="155" cy="68" r="12" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>` +
        `<line x1="155" y1="80" x2="155" y2="93" stroke="#64748b" stroke-width="1.2"/>` +
        txt(155, 50, "m₂", "#4338ca") +
        txt(155, 107, "x₂", "#475569", 10) +
        `<circle cx="235" cy="67" r="13" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>` +
        `<line x1="235" y1="80" x2="235" y2="93" stroke="#64748b" stroke-width="1.2"/>` +
        txt(235, 48, "m₃", "#4338ca") +
        txt(235, 107, "x₃", "#475569", 10) +
        `<polygon points="168,88 162,98 174,98" fill="#e11d48"/>` +
        txt(168, 122, "CM", "#e11d48", 11, 700)
    ),

  com2d: () =>
    wrapSvg(
      "แผนภาพศูนย์กลางมวล 2 มิติ",
      BG +
        arrow(48, 114, 48, 22, "#475569", 1.8) +
        arrow(48, 114, 275, 114, "#475569", 1.8) +
        txt(38, 26, "y", "#475569", 11, 700) +
        txt(284, 118, "x", "#475569", 11, 700) +
        `<circle cx="95" cy="90" r="9" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>` +
        txt(95, 76, "m₁", "#4338ca", 10) +
        `<circle cx="195" cy="95" r="10" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>` +
        txt(195, 80, "m₂", "#4338ca", 10) +
        `<circle cx="150" cy="44" r="11" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>` +
        txt(168, 42, "m₃", "#4338ca", 10) +
        `<line x1="145" y1="74" x2="145" y2="114" stroke="#e11d48" stroke-dasharray="3,3" stroke-width="1.2"/>` +
        `<line x1="48" y1="74" x2="145" y2="74" stroke="#e11d48" stroke-dasharray="3,3" stroke-width="1.2"/>` +
        `<circle cx="145" cy="74" r="4" fill="#e11d48"/>` +
        txt(162, 70, "CM", "#e11d48", 10, 700)
    ),

  hangingVertical: () =>
    wrapSvg(
      "แผนภาพมวลแขวนในแนวดิ่ง",
      BG +
        `<line x1="90" y1="20" x2="230" y2="20" stroke="#334155" stroke-width="4"/>` +
        `<line x1="160" y1="20" x2="160" y2="70" stroke="#64748b" stroke-width="2"/>` +
        arrow(160, 68, 160, 32, "#4f46e5", 2.2) +
        txt(174, 48, "T", "#4f46e5", 12, 700, "start") +
        `<rect x="136" y="70" width="48" height="30" rx="5" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(160, 89, "m", "#312e81", 12, 700) +
        arrow(160, 100, 160, 130, "#e11d48", 2.2) +
        txt(174, 124, "mg", "#e11d48", 11, 700, "start")
    ),

  stringsSymmetric: () =>
    wrapSvg(
      "แผนภาพเชือก 2 เส้นสมมาตร",
      BG +
        `<line x1="55" y1="18" x2="265" y2="18" stroke="#334155" stroke-width="4"/>` +
        `<line x1="85" y1="18" x2="160" y2="72" stroke="#64748b" stroke-width="2"/>` +
        `<line x1="235" y1="18" x2="160" y2="72" stroke="#64748b" stroke-width="2"/>` +
        `<line x1="160" y1="72" x2="160" y2="88" stroke="#64748b" stroke-width="2"/>` +
        arrow(160, 72, 112, 37, "#4f46e5", 2.2) +
        arrow(160, 72, 208, 37, "#4f46e5", 2.2) +
        `<path d="M 108 18 A 24 24 0 0 1 101 29" fill="none" stroke="#d97706" stroke-width="1.5"/>` +
        `<path d="M 212 18 A 24 24 0 0 0 219 29" fill="none" stroke="#d97706" stroke-width="1.5"/>` +
        txt(116, 33, "θ", "#b45309", 10) +
        txt(204, 33, "θ", "#b45309", 10) +
        txt(108, 56, "T", "#4f46e5", 11, 700) +
        txt(212, 56, "T", "#4f46e5", 11, 700) +
        `<rect x="138" y="88" width="44" height="24" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(160, 104, "m", "#312e81", 11, 700) +
        arrow(160, 112, 160, 134, "#e11d48", 2) +
        txt(174, 130, "mg", "#e11d48", 11, 700, "start")
    ),

  stringsAsymmetric: () =>
    wrapSvg(
      "แผนภาพสมดุลแรง 3 แรงจากเชือกเอียงและแนวระดับ",
      BG +
        `<line x1="50" y1="18" x2="260" y2="18" stroke="#334155" stroke-width="4"/>` +
        `<line x1="255" y1="18" x2="255" y2="115" stroke="#334155" stroke-width="3"/>` +
        `<line x1="90" y1="18" x2="155" y2="70" stroke="#64748b" stroke-width="2"/>` +
        `<line x1="155" y1="70" x2="255" y2="70" stroke="#64748b" stroke-width="2"/>` +
        `<line x1="155" y1="70" x2="155" y2="90" stroke="#64748b" stroke-width="2"/>` +
        arrow(155, 70, 110, 34, "#4f46e5", 2.2) +
        arrow(155, 70, 212, 70, "#0284c7", 2.2) +
        txt(106, 54, "T₁", "#4f46e5", 11, 700) +
        txt(196, 62, "T₂", "#0284c7", 11, 700) +
        txt(122, 32, "θ", "#b45309", 10) +
        `<rect x="137" y="90" width="36" height="22" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(155, 105, "m", "#312e81", 11, 700) +
        arrow(155, 112, 155, 134, "#e11d48", 2) +
        txt(167, 130, "mg", "#e11d48", 11, 700, "start")
    ),

  inclineEquilibrium: (withFriction = false) =>
    wrapSvg(
      "แผนภาพสมดุลวัตถุบนพื้นเอียง",
      BG +
        `<polygon points="50,122 255,122 255,40" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>` +
        `<path d="M 88 122 A 38 38 0 0 0 82 109" fill="none" stroke="#d97706" stroke-width="1.6"/>` +
        txt(98, 117, "θ", "#b45309", 11, 700) +
        `<g transform="translate(158,76) rotate(-21.8)">` +
        `<rect x="-20" y="-22" width="40" height="22" rx="3" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(0, -8, "m", "#312e81", 11, 700) +
        arrow(20, -11, 66, -11, "#4f46e5", 2) +
        txt(52, -18, "F", "#4f46e5", 11, 700) +
        arrow(0, -22, 0, -52, "#059669", 1.8) +
        txt(10, -44, "N", "#059669", 10, 700) +
        (withFriction
          ? arrow(-20, -2, -55, -2, "#d97706", 1.8) + txt(-44, -9, "f", "#b45309", 10, 700)
          : "") +
        `</g>` +
        arrow(158, 74, 158, 116, "#e11d48", 2) +
        txt(172, 112, "mg", "#e11d48", 10, 700, "start")
    ),

  doubleIncline: () =>
    wrapSvg(
      "แผนภาพระบบมวล 2 ก้อนบนพื้นเอียงคู่",
      BG +
        `<polygon points="40,122 160,44 280,122" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>` +
        `<circle cx="160" cy="40" r="8" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>` +
        `<line x1="102" y1="81" x2="155" y2="36" stroke="#64748b" stroke-width="1.8"/>` +
        `<line x1="165" y1="36" x2="218" y2="81" stroke="#64748b" stroke-width="1.8"/>` +
        `<g transform="translate(102,81) rotate(-33)">` +
        `<rect x="-16" y="-18" width="32" height="18" rx="3" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(0, -5, "m₁", "#312e81", 10, 700) +
        `</g>` +
        `<g transform="translate(218,81) rotate(33)">` +
        `<rect x="-16" y="-18" width="32" height="18" rx="3" fill="#dcfce7" stroke="#059669" stroke-width="2"/>` +
        txt(0, -5, "m₂", "#065f46", 10, 700) +
        `</g>` +
        txt(76, 116, "θ₁", "#b45309", 10, 700) +
        txt(244, 116, "θ₂", "#b45309", 10, 700)
    ),

  tablePulley: () =>
    wrapSvg(
      "แผนภาพมวลบนโต๊ะเชื่อมรอกและมวลแขวน",
      BG +
        `<rect x="40" y="68" width="168" height="14" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>` +
        `<line x1="196" y1="82" x2="196" y2="128" stroke="#475569" stroke-width="3"/>` +
        `<circle cx="212" cy="64" r="9" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>` +
        `<line x1="115" y1="55" x2="212" y2="55" stroke="#64748b" stroke-width="1.8"/>` +
        `<line x1="221" y1="64" x2="221" y2="96" stroke="#64748b" stroke-width="1.8"/>` +
        `<rect x="75" y="42" width="40" height="26" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(95, 59, "m₁", "#312e81", 11, 700) +
        arrow(75, 62, 42, 62, "#d97706", 1.8) +
        txt(54, 54, "f", "#b45309", 10, 700) +
        arrow(115, 55, 152, 55, "#4f46e5", 1.8) +
        txt(140, 48, "T", "#4f46e5", 10, 700) +
        `<rect x="206" y="96" width="30" height="24" rx="4" fill="#fee2e2" stroke="#e11d48" stroke-width="2"/>` +
        txt(221, 112, "m₂", "#9f1239", 10, 700)
    ),

  leverMoment: (angled = false) =>
    wrapSvg(
      "แผนภาพโมเมนต์ของแรงและคานหมุน",
      BG +
        `<line x1="45" y1="74" x2="275" y2="74" stroke="#334155" stroke-width="6" stroke-linecap="round"/>` +
        `<polygon points="152,77 140,104 164,104" fill="#e11d48"/>` +
        `<line x1="35" y1="104" x2="285" y2="104" stroke="#94a3b8" stroke-width="1.5"/>` +
        arrow(80, 32, 80, 71, "#4f46e5", 2.2) +
        txt(80, 24, "F₁", "#4f46e5", 11, 700) +
        (angled
          ? arrow(245, 71, 278, 30, "#059669", 2.2) +
            `<path d="M 262 74 A 18 18 0 0 0 256 59" fill="none" stroke="#d97706" stroke-width="1.5"/>` +
            txt(270, 66, "θ", "#b45309", 10, 700) +
            txt(278, 24, "F₂", "#059669", 11, 700)
          : arrow(245, 32, 245, 71, "#059669", 2.2) +
            txt(245, 24, "F₂", "#059669", 11, 700)) +
        txt(116, 120, "d₁", "#475569", 10) +
        txt(198, 120, "d₂", "#475569", 10) +
        `<line x1="80" y1="106" x2="152" y2="106" stroke="#64748b" stroke-dasharray="2,2" stroke-width="1"/>` +
        `<line x1="152" y1="106" x2="245" y2="106" stroke="#64748b" stroke-dasharray="2,2" stroke-width="1"/>`
    ),

  beamTwoSupports: () =>
    wrapSvg(
      "แผนภาพคานวางบนเสารองรับ 2 จุด",
      BG +
        `<rect x="42" y="66" width="236" height="10" rx="2" fill="#94a3b8" stroke="#334155" stroke-width="1.8"/>` +
        `<polygon points="75,76 65,104 85,104" fill="#4f46e5"/>` +
        `<polygon points="245,76 235,104 255,104" fill="#4f46e5"/>` +
        `<line x1="35" y1="104" x2="285" y2="104" stroke="#64748b" stroke-width="1.5"/>` +
        arrow(75, 118, 75, 79, "#4f46e5", 2) +
        txt(75, 130, "N₁", "#4f46e5", 10, 700) +
        arrow(245, 118, 245, 79, "#4f46e5", 2) +
        txt(245, 130, "N₂", "#4f46e5", 10, 700) +
        arrow(160, 76, 160, 114, "#e11d48", 2.2) +
        txt(172, 112, "W", "#e11d48", 11, 700, "start") +
        arrow(120, 32, 120, 64, "#d97706", 2) +
        txt(120, 24, "F", "#b45309", 10, 700)
    ),

  hingedBeamCable: () =>
    wrapSvg(
      "แผนภาพคานติดบานพับยึดด้วยสายเคเบิล",
      BG +
        `<line x1="58" y1="18" x2="58" y2="124" stroke="#334155" stroke-width="5"/>` +
        `<line x1="58" y1="92" x2="245" y2="92" stroke="#475569" stroke-width="7" stroke-linecap="round"/>` +
        `<circle cx="62" cy="92" r="5" fill="#e11d48"/>` +
        `<line x1="58" y1="30" x2="228" y2="92" stroke="#4f46e5" stroke-width="2"/>` +
        arrow(228, 92, 162, 68, "#4f46e5", 2.4) +
        txt(150, 56, "T", "#4f46e5", 12, 700) +
        txt(196, 86, "θ", "#b45309", 10, 700) +
        arrow(152, 92, 152, 128, "#e11d48", 2) +
        txt(164, 124, "mg", "#e11d48", 10, 700, "start") +
        `<rect x="233" y="92" width="22" height="20" rx="3" fill="#e0e7ff" stroke="#4338ca" stroke-width="1.6"/>` +
        txt(244, 106, "W", "#312e81", 10, 700)
    ),

  forceCouple: () =>
    wrapSvg(
      "แผนภาพโมเมนต์ของแรงคู่ควบ",
      BG +
        `<rect x="70" y="64" width="180" height="12" rx="4" fill="#cbd5e1" stroke="#334155" stroke-width="1.8"/>` +
        `<circle cx="160" cy="70" r="4" fill="#e11d48"/>` +
        arrow(85, 64, 85, 24, "#4f46e5", 2.2) +
        txt(98, 34, "F", "#4f46e5", 12, 700) +
        arrow(235, 76, 235, 116, "#4f46e5", 2.2) +
        txt(222, 112, "F", "#4f46e5", 12, 700) +
        `<line x1="85" y1="88" x2="235" y2="88" stroke="#0284c7" stroke-dasharray="3,3" stroke-width="1.4"/>` +
        txt(160, 101, "d", "#0284c7", 11, 700)
    ),

  toppleSlideBlock: () =>
    wrapSvg(
      "แผนภาพเสถียรภาพการล้มและการไถลของวัตถุ",
      BG +
        `<line x1="40" y1="114" x2="280" y2="114" stroke="#334155" stroke-width="3"/>` +
        `<rect x="128" y="34" width="54" height="80" rx="3" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        arrow(78, 48, 126, 48, "#4f46e5", 2.4) +
        txt(96, 40, "F", "#4f46e5", 12, 700) +
        arrow(155, 74, 155, 128, "#e11d48", 2) +
        txt(168, 129, "mg", "#e11d48", 10, 700, "start") +
        arrow(182, 110, 136, 110, "#d97706", 1.8) +
        txt(196, 106, "f", "#b45309", 11, 700) +
        `<circle cx="182" cy="114" r="3.5" fill="#e11d48"/>` +
        txt(214, 78, "h", "#64748b", 10, 700) +
        `<line x1="202" y1="48" x2="202" y2="114" stroke="#64748b" stroke-dasharray="2,2" stroke-width="1.2"/>`
    ),

  ladderWall: () =>
    wrapSvg(
      "แผนภาพบันไดพิงผนังลื่นบนพื้นฝืด",
      BG +
        `<line x1="78" y1="16" x2="78" y2="118" stroke="#334155" stroke-width="4"/>` +
        `<line x1="78" y1="118" x2="265" y2="118" stroke="#334155" stroke-width="4"/>` +
        `<line x1="78" y1="30" x2="215" y2="118" stroke="#b45309" stroke-width="5" stroke-linecap="round"/>` +
        arrow(78, 30, 118, 30, "#059669", 2) +
        txt(126, 33, "N₁", "#059669", 10, 700, "start") +
        arrow(215, 118, 215, 84, "#059669", 2) +
        txt(224, 90, "N₂", "#059669", 10, 700, "start") +
        arrow(215, 118, 168, 118, "#d97706", 2) +
        txt(180, 132, "f", "#b45309", 11, 700) +
        arrow(146, 74, 146, 108, "#e11d48", 2) +
        txt(155, 102, "mg", "#e11d48", 10, 700, "start") +
        txt(188, 112, "θ", "#475569", 10, 700)
    ),

  overhangPlank: () =>
    wrapSvg(
      "แผนภาพแผ่นไม้ยื่นพ้นขอบโต๊ะ",
      BG +
        `<rect x="35" y="76" width="135" height="44" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>` +
        `<rect x="65" y="64" width="175" height="12" rx="2" fill="#fde68a" stroke="#b45309" stroke-width="2"/>` +
        `<circle cx="170" cy="76" r="4" fill="#e11d48"/>` +
        arrow(152, 76, 152, 108, "#e11d48", 2) +
        txt(140, 102, "W", "#e11d48", 10, 700) +
        arrow(235, 76, 235, 108, "#4f46e5", 2) +
        txt(245, 102, "w", "#4f46e5", 10, 700, "start") +
        `<line x1="170" y1="54" x2="240" y2="54" stroke="#0284c7" stroke-dasharray="3,2" stroke-width="1.4"/>` +
        txt(205, 48, "x", "#0284c7", 11, 700)
    ),

  wheelCurb: () =>
    wrapSvg(
      "แผนภาพแรงกลิ้งล้อขึ้นขอบขั้นบันได",
      BG +
        `<line x1="35" y1="116" x2="180" y2="116" stroke="#334155" stroke-width="3"/>` +
        `<rect x="180" y="92" width="105" height="24" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>` +
        `<circle cx="144" cy="80" r="36" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.5"/>` +
        `<circle cx="144" cy="80" r="3.5" fill="#312e81"/>` +
        arrow(144, 80, 212, 80, "#4f46e5", 2.2) +
        txt(220, 84, "F", "#4f46e5", 12, 700, "start") +
        arrow(144, 80, 144, 114, "#e11d48", 2) +
        txt(130, 106, "mg", "#e11d48", 10, 700) +
        txt(162, 70, "R", "#312e81", 10, 700) +
        txt(194, 106, "h", "#475569", 10, 700)
    ),

  // ---------------- CHAPTER 5: WORK & ENERGY ----------------
  workPullAngled: (withFriction = false) =>
    wrapSvg(
      "แผนภาพงานจากแรงลากทำมุมกับแนวระดับ",
      BG +
        `<line x1="32" y1="108" x2="288" y2="108" stroke="#334155" stroke-width="3"/>` +
        `<rect x="68" y="76" width="48" height="32" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(92, 96, "m", "#312e81", 11, 700) +
        `<line x1="116" y1="84" x2="176" y2="84" stroke="#94a3b8" stroke-dasharray="3,2" stroke-width="1.3"/>` +
        arrow(116, 84, 174, 48, "#4f46e5", 2.4) +
        `<path d="M 145 84 A 29 29 0 0 0 140 69" fill="none" stroke="#d97706" stroke-width="1.6"/>` +
        txt(154, 78, "θ", "#b45309", 10, 700) +
        txt(180, 46, "F", "#4f46e5", 12, 700, "start") +
        (withFriction
          ? arrow(68, 100, 34, 100, "#e11d48", 1.8) + txt(45, 92, "f", "#e11d48", 11, 700)
          : "") +
        arrow(92, 122, 232, 122, "#0284c7", 1.8) +
        txt(162, 134, "s", "#0284c7", 11, 700)
    ),

  workHorizontal: (isFriction = false) =>
    wrapSvg(
      "แผนภาพงานของแรงในแนวระดับ",
      BG +
        `<line x1="32" y1="104" x2="288" y2="104" stroke="#334155" stroke-width="3"/>` +
        `<rect x="74" y="70" width="50" height="34" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(99, 91, "m", "#312e81", 11, 700) +
        arrow(124, 86, 184, 86, "#4f46e5", 2.4) +
        txt(154, 77, "F / v", "#4f46e5", 11, 700) +
        (isFriction
          ? arrow(74, 96, 36, 96, "#e11d48", 2) + txt(48, 86, "f", "#e11d48", 11, 700)
          : "") +
        arrow(99, 118, 224, 118, "#0284c7", 1.8) +
        txt(162, 132, "s", "#0284c7", 11, 700)
    ),

  verticalLift: () =>
    wrapSvg(
      "แผนภาพการยกวัตถุหรือลิฟต์ในแนวดิ่ง",
      BG +
        `<line x1="80" y1="120" x2="240" y2="120" stroke="#94a3b8" stroke-dasharray="3,3" stroke-width="1.5"/>` +
        `<rect x="136" y="34" width="48" height="34" rx="5" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(160, 55, "m", "#312e81", 12, 700) +
        arrow(160, 34, 160, 12, "#4f46e5", 2.2) +
        txt(174, 22, "F / T", "#4f46e5", 10, 700, "start") +
        arrow(160, 68, 160, 96, "#e11d48", 2) +
        txt(174, 92, "mg", "#e11d48", 10, 700, "start") +
        arrow(112, 120, 112, 50, "#0284c7", 1.8) +
        txt(100, 88, "h", "#0284c7", 12, 700)
    ),

  springBlock: (vertical = false) =>
    vertical
      ? wrapSvg(
          "แผนภาพมวลตกกระแทกสปริงแนวดิ่ง",
          BG +
            `<line x1="90" y1="126" x2="230" y2="126" stroke="#334155" stroke-width="3"/>` +
            `<polyline points="160,126 148,118 172,110 148,102 172,94 148,86 160,80" fill="none" stroke="#0284c7" stroke-width="2.2"/>` +
            `<line x1="142" y1="80" x2="178" y2="80" stroke="#475569" stroke-width="2.5"/>` +
            `<rect x="142" y="24" width="36" height="24" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
            txt(160, 40, "m", "#312e81", 11, 700) +
            arrow(160, 48, 160, 72, "#e11d48", 2) +
            txt(190, 65, "h", "#475569", 11, 700) +
            txt(196, 108, "k, x", "#0284c7", 11, 700)
        )
      : wrapSvg(
          "แผนภาพสปริงและมวล",
          BG +
            `<line x1="42" y1="24" x2="42" y2="112" stroke="#334155" stroke-width="4"/>` +
            `<line x1="42" y1="112" x2="282" y2="112" stroke="#334155" stroke-width="3"/>` +
            `<polyline points="42,92 60,92 68,80 80,104 92,80 104,104 116,80 128,104 136,92 152,92" fill="none" stroke="#0284c7" stroke-width="2.2"/>` +
            `<rect x="152" y="72" width="44" height="40" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
            txt(174, 96, "m", "#312e81", 12, 700) +
            txt(96, 68, "k", "#0284c7", 12, 700) +
            arrow(196, 92, 246, 92, "#4f46e5", 2) +
            txt(222, 84, "x / v", "#4f46e5", 11, 700)
        ),

  curvedRampTrack: () =>
    wrapSvg(
      "แผนภาพรางโค้งและพื้นราบอนุรักษ์พลังงาน",
      BG +
        `<path d="M 48 30 Q 82 114 156 114 L 278 114" fill="none" stroke="#334155" stroke-width="3"/>` +
        `<circle cx="56" cy="38" r="9" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(56, 22, "m", "#312e81", 11, 700) +
        `<line x1="34" y1="38" x2="34" y2="114" stroke="#0284c7" stroke-dasharray="2,2" stroke-width="1.4"/>` +
        txt(24, 80, "h", "#0284c7", 11, 700) +
        `<circle cx="172" cy="105" r="9" fill="#dcfce7" stroke="#059669" stroke-width="2"/>` +
        arrow(182, 105, 226, 105, "#4f46e5", 2) +
        txt(206, 97, "v", "#4f46e5", 11, 700) +
        arrow(226, 126, 268, 126, "#d97706", 1.6) +
        txt(247, 136, "f / s", "#b45309", 10, 700)
    ),

  pendulumSwing: () =>
    wrapSvg(
      "แผนภาพลูกตุ้มแกว่งอนุรักษ์พลังงานกล",
      BG +
        `<line x1="100" y1="18" x2="220" y2="18" stroke="#334155" stroke-width="4"/>` +
        `<line x1="160" y1="18" x2="160" y2="112" stroke="#94a3b8" stroke-dasharray="3,3" stroke-width="1.5"/>` +
        `<line x1="160" y1="18" x2="248" y2="34" stroke="#64748b" stroke-width="2"/>` +
        `<path d="M 160 112 A 92 92 0 0 0 248 34" fill="none" stroke="#cbd5e1" stroke-dasharray="3,2" stroke-width="1.5"/>` +
        `<circle cx="248" cy="34" r="9" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(264, 38, "m", "#312e81", 11, 700) +
        `<circle cx="160" cy="112" r="9" fill="#dcfce7" stroke="#059669" stroke-width="2"/>` +
        arrow(150, 112, 112, 112, "#4f46e5", 2) +
        txt(126, 104, "v", "#4f46e5", 11, 700) +
        txt(206, 22, "L", "#475569", 10, 700)
    ),

  // ---------------- CHAPTER 6: MOMENTUM & COLLISIONS ----------------
  collision1D: (stickTogether = false) =>
    wrapSvg(
      stickTogether ? "แผนภาพการชนแล้วเคลื่อนที่ติดกัน" : "แผนภาพการชนใน 1 มิติ",
      BG +
        `<line x1="30" y1="108" x2="290" y2="108" stroke="#334155" stroke-width="3"/>` +
        `<circle cx="72" cy="90" r="14" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(72, 94, "m₁", "#312e81", 11, 700) +
        arrow(88, 90, 126, 90, "#4f46e5", 2.2) +
        txt(106, 82, "u₁", "#4f46e5", 11, 700) +
        `<circle cx="160" cy="90" r="16" fill="#dcfce7" stroke="#059669" stroke-width="2"/>` +
        txt(160, 94, "m₂", "#065f46", 11, 700) +
        arrow(178, 90, 212, 90, "#059669", 2) +
        txt(196, 82, "u₂", "#059669", 11, 700) +
        txt(160, 32, stickTogether ? "หลังชน: (m₁ + m₂) v" : "หลังชน: v₁, v₂", "#e11d48", 11, 700) +
        arrow(115, 44, 215, 44, "#e11d48", 1.8)
    ),

  recoilExplosion: () =>
    wrapSvg(
      "แผนภาพการดีดตัวแยกจากกันและอนุรักษ์โมเมนตัม",
      BG +
        `<line x1="30" y1="108" x2="290" y2="108" stroke="#334155" stroke-width="3"/>` +
        `<rect x="92" y="78" width="42" height="28" rx="5" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(113, 96, "m₁", "#312e81", 11, 700) +
        arrow(92, 92, 46, 92, "#e11d48", 2.2) +
        txt(68, 82, "v₁", "#e11d48", 11, 700) +
        `<rect x="184" y="78" width="42" height="28" rx="5" fill="#dcfce7" stroke="#059669" stroke-width="2"/>` +
        txt(205, 96, "m₂", "#065f46", 11, 700) +
        arrow(226, 92, 274, 92, "#4f46e5", 2.2) +
        txt(250, 82, "v₂", "#4f46e5", 11, 700) +
        txt(160, 36, "Σp ก่อน = Σp หลัง = 0", "#475569", 11, 700)
    ),

  ballisticPendulum: () =>
    wrapSvg(
      "แผนภาพลูกตุ้มขีปนาวุธและการแกว่งขึ้นสูง h",
      BG +
        `<line x1="120" y1="16" x2="250" y2="16" stroke="#334155" stroke-width="4"/>` +
        `<line x1="175" y1="16" x2="175" y2="88" stroke="#64748b" stroke-width="2"/>` +
        `<rect x="155" y="88" width="40" height="24" rx="3" fill="#fde68a" stroke="#b45309" stroke-width="2"/>` +
        txt(175, 104, "M", "#78350f", 11, 700) +
        `<circle cx="72" cy="100" r="5" fill="#4f46e5"/>` +
        arrow(80, 100, 134, 100, "#4f46e5", 2.2) +
        txt(106, 91, "m, u", "#4f46e5", 11, 700) +
        `<line x1="175" y1="16" x2="232" y2="68" stroke="#94a3b8" stroke-dasharray="3,2" stroke-width="1.6"/>` +
        `<rect x="218" y="66" width="32" height="20" rx="3" fill="#fef3c7" stroke="#d97706" stroke-dasharray="3,2" stroke-width="1.6" transform="rotate(-38 234 76)"/>` +
        `<line x1="252" y1="78" x2="252" y2="100" stroke="#e11d48" stroke-dasharray="2,2" stroke-width="1.5"/>` +
        txt(264, 92, "h", "#e11d48", 11, 700)
    ),

  collision2D: () =>
    wrapSvg(
      "แผนภาพการชนใน 2 มิติ",
      BG +
        `<line x1="40" y1="72" x2="280" y2="72" stroke="#94a3b8" stroke-dasharray="3,3" stroke-width="1.4"/>` +
        `<circle cx="74" cy="72" r="10" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        arrow(84, 72, 130, 72, "#4f46e5", 2.2) +
        txt(106, 62, "u₁", "#4f46e5", 11, 700) +
        `<circle cx="148" cy="72" r="10" fill="#cbd5e1" stroke="#475569" stroke-dasharray="2,2" stroke-width="1.6"/>` +
        arrow(155, 67, 232, 30, "#059669", 2.2) +
        txt(244, 34, "v₁", "#059669", 11, 700) +
        arrow(155, 77, 232, 114, "#e11d48", 2.2) +
        txt(244, 118, "v₂", "#e11d48", 11, 700) +
        txt(186, 62, "θ₁", "#059669", 10, 700) +
        txt(186, 88, "θ₂", "#e11d48", 10, 700)
    ),

  wallRebound: () =>
    wrapSvg(
      "แผนภาพการชนกำแพงและสะท้อนกลับ",
      BG +
        `<rect x="240" y="20" width="16" height="102" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>` +
        `<circle cx="122" cy="54" r="10" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        arrow(134, 54, 236, 70, "#4f46e5", 2.2) +
        txt(180, 48, "u", "#4f46e5", 12, 700) +
        arrow(236, 70, 134, 96, "#e11d48", 2.2) +
        txt(180, 102, "v", "#e11d48", 12, 700) +
        `<line x1="120" y1="70" x2="240" y2="70" stroke="#94a3b8" stroke-dasharray="3,3" stroke-width="1.2"/>`
    ),

  // ---------------- CHAPTER 7: PROJECTILE & CIRCULAR ----------------
  projectileHorizontal: () =>
    wrapSvg(
      "แผนภาพการเคลื่อนที่แบบโพรเจกไทล์แนวระดับจากหน้าผา",
      BG +
        `<rect x="26" y="42" width="58" height="80" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>` +
        `<line x1="84" y1="122" x2="290" y2="122" stroke="#334155" stroke-width="3"/>` +
        `<circle cx="84" cy="36" r="6" fill="#4f46e5"/>` +
        arrow(90, 36, 146, 36, "#4f46e5", 2.2) +
        txt(118, 28, "uₓ", "#4f46e5", 11, 700) +
        `<path d="M 84 36 Q 190 38 250 122" fill="none" stroke="#0284c7" stroke-dasharray="4,3" stroke-width="2"/>` +
        txt(44, 84, "h", "#e11d48", 12, 700) +
        arrow(168, 128, 250, 128, "#059669", 1.8) +
        arrow(168, 128, 84, 128, "#059669", 1.8) +
        txt(167, 138, "sₓ", "#059669", 11, 700)
    ),

  projectileAngled: () =>
    wrapSvg(
      "แผนภาพการเคลื่อนที่แบบโพรเจกไทล์ยิงทำมุม",
      BG +
        `<line x1="28" y1="116" x2="292" y2="116" stroke="#334155" stroke-width="3"/>` +
        `<path d="M 52 116 Q 160 12 268 116" fill="none" stroke="#0284c7" stroke-dasharray="4,3" stroke-width="2.2"/>` +
        arrow(52, 116, 98, 72, "#4f46e5", 2.4) +
        txt(72, 82, "u", "#4f46e5", 12, 700) +
        txt(92, 110, "θ", "#b45309", 10, 700) +
        `<line x1="160" y1="64" x2="160" y2="116" stroke="#e11d48" stroke-dasharray="3,2" stroke-width="1.5"/>` +
        txt(174, 92, "Hₘₐₓ", "#e11d48", 10, 700, "start") +
        txt(160, 132, "R", "#059669", 11, 700)
    ),

  projectileWall: () =>
    wrapSvg(
      "แผนภาพโพรเจกไทล์ยิงข้ามสิ่งกีดขวาง",
      BG +
        `<line x1="28" y1="118" x2="292" y2="118" stroke="#334155" stroke-width="3"/>` +
        `<rect x="176" y="72" width="16" height="46" fill="#94a3b8" stroke="#334155" stroke-width="1.8"/>` +
        `<path d="M 48 118 Q 148 12 252 118" fill="none" stroke="#0284c7" stroke-dasharray="4,3" stroke-width="2.2"/>` +
        arrow(48, 118, 88, 78, "#4f46e5", 2.2) +
        txt(62, 92, "u", "#4f46e5", 11, 700) +
        txt(206, 98, "h", "#475569", 10, 700) +
        txt(116, 132, "x", "#059669", 10, 700)
    ),

  circularHorizontal: () =>
    wrapSvg(
      "แผนภาพการเคลื่อนที่แบบวงกลมในแนวระดับ",
      BG +
        `<ellipse cx="160" cy="76" rx="86" ry="30" fill="none" stroke="#0284c7" stroke-dasharray="4,3" stroke-width="2"/>` +
        `<circle cx="160" cy="76" r="4" fill="#334155"/>` +
        `<line x1="160" y1="76" x2="246" y2="76" stroke="#64748b" stroke-width="2"/>` +
        txt(202, 70, "r", "#475569", 11, 700) +
        `<circle cx="246" cy="76" r="8" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        arrow(246, 76, 198, 76, "#e11d48", 2.2) +
        txt(206, 94, "Fc", "#e11d48", 11, 700) +
        arrow(246, 76, 246, 36, "#4f46e5", 2) +
        txt(258, 46, "v", "#4f46e5", 11, 700, "start")
    ),

  bankedCurve: () =>
    wrapSvg(
      "แผนภาพรถยนต์เลี้ยวโค้งบนถนน",
      BG +
        `<line x1="40" y1="118" x2="280" y2="118" stroke="#94a3b8" stroke-dasharray="3,2" stroke-width="1.4"/>` +
        `<polygon points="52,118 262,118 262,56" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>` +
        txt(106, 113, "θ", "#b45309", 11, 700) +
        `<g transform="translate(178,81) rotate(-16.5)">` +
        `<rect x="-20" y="-18" width="40" height="18" rx="3" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        arrow(0, -18, 0, -52, "#059669", 2) +
        txt(12, -46, "N", "#059669", 10, 700) +
        `</g>` +
        arrow(178, 81, 178, 124, "#e11d48", 2) +
        txt(190, 124, "mg", "#e11d48", 10, 700, "start") +
        arrow(178, 72, 124, 72, "#4f46e5", 2) +
        txt(136, 64, "Fc", "#4f46e5", 10, 700)
    ),

  conicalPendulum: () =>
    wrapSvg(
      "แผนภาพลูกตุ้มกรวย (Conical Pendulum)",
      BG +
        `<circle cx="160" cy="20" r="3.5" fill="#334155"/>` +
        `<line x1="160" y1="20" x2="160" y2="96" stroke="#94a3b8" stroke-dasharray="3,3" stroke-width="1.4"/>` +
        `<ellipse cx="160" cy="96" rx="56" ry="18" fill="none" stroke="#0284c7" stroke-dasharray="3,3" stroke-width="1.8"/>` +
        `<line x1="160" y1="20" x2="216" y2="96" stroke="#64748b" stroke-width="2"/>` +
        arrow(216, 96, 186, 56, "#4f46e5", 2.2) +
        txt(206, 56, "T", "#4f46e5", 11, 700, "start") +
        `<circle cx="216" cy="96" r="8" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        arrow(216, 104, 216, 132, "#e11d48", 2) +
        txt(228, 128, "mg", "#e11d48", 10, 700, "start") +
        txt(171, 46, "θ", "#b45309", 10, 700) +
        txt(188, 92, "r", "#475569", 10, 700)
    ),

  verticalCircle: () =>
    wrapSvg(
      "แผนภาพการเคลื่อนที่เป็นวงกลมในแนวดิ่ง",
      BG +
        `<circle cx="160" cy="70" r="46" fill="none" stroke="#0284c7" stroke-dasharray="4,3" stroke-width="2"/>` +
        `<circle cx="160" cy="70" r="3.5" fill="#334155"/>` +
        `<circle cx="160" cy="24" r="7" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        arrow(160, 31, 160, 56, "#e11d48", 2) +
        txt(182, 46, "T+mg", "#e11d48", 10, 700, "start") +
        `<circle cx="160" cy="116" r="7" fill="#dcfce7" stroke="#059669" stroke-width="2"/>` +
        arrow(160, 109, 160, 84, "#4f46e5", 2) +
        txt(172, 96, "T", "#4f46e5", 10, 700, "start") +
        txt(128, 74, "R", "#475569", 10, 700)
    ),

  satelliteOrbit: () =>
    wrapSvg(
      "แผนภาพดาวเทียมโคจรรอบดาวเคราะห์",
      BG +
        `<circle cx="160" cy="72" r="24" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>` +
        txt(160, 76, "M", "#1e3a8a", 12, 700) +
        `<ellipse cx="160" cy="72" rx="88" ry="44" fill="none" stroke="#475569" stroke-dasharray="4,3" stroke-width="1.8"/>` +
        `<circle cx="248" cy="72" r="7" fill="#fde68a" stroke="#b45309" stroke-width="2"/>` +
        arrow(248, 72, 248, 36, "#4f46e5", 2) +
        txt(260, 44, "v", "#4f46e5", 11, 700, "start") +
        arrow(240, 72, 206, 72, "#e11d48", 2) +
        txt(222, 64, "Fg", "#e11d48", 10, 700) +
        txt(214, 108, "r, T", "#475569", 10, 700)
    ),

  beltPulleys: () =>
    wrapSvg(
      "แผนภาพระบบมู่เล่ย์เชื่อมต่อด้วยสายพาน",
      BG +
        `<circle cx="96" cy="70" r="34" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.2"/>` +
        `<circle cx="228" cy="70" r="20" fill="#dcfce7" stroke="#059669" stroke-width="2.2"/>` +
        `<line x1="96" y1="36" x2="228" y2="50" stroke="#334155" stroke-width="2"/>` +
        `<line x1="96" y1="104" x2="228" y2="90" stroke="#334155" stroke-width="2"/>` +
        txt(96, 74, "r₁, ω₁", "#312e81", 10, 700) +
        txt(228, 74, "r₂, ω₂", "#065f46", 10, 700)
    ),
};

export function getPhysicsProblemDiagram(chapterCode, problem) {
  const topic = `${problem.topicLabel || ""} ${problem.promptHtml || ""}`;
  const t = problem.topicLabel || "";

  if (chapterCode === "บทที่ 4") {
    if (/ศูนย์กลางมวล.*2 มิติ/.test(t)) return DIAGRAMS.com2d();
    if (/ศูนย์กลางมวล/.test(t) || /ท่อนวัตถุต่อกัน/.test(t)) return DIAGRAMS.com1d();
    if (/ทฤษฎีของลามี|เชือกตั้งฉาก|เชือกเอียง \+ เชือกแนวระดับ/.test(t))
      return DIAGRAMS.stringsAsymmetric();
    if (/เชือก 2 เส้นสมมาตร|แขวนอยู่ด้วยเชือก 2 เส้น/.test(topic))
      return DIAGRAMS.stringsSymmetric();
    if (/ต่อการเลื่อนที่ \(แนวดิ่ง\)|สายเคเบิลเส้นเดียว/.test(topic))
      return DIAGRAMS.hangingVertical();
    if (/พื้นเอียงคู่/.test(t)) return DIAGRAMS.doubleIncline();
    if (/ระบบรอกและแรงเสียดทาน/.test(t)) return DIAGRAMS.tablePulley();
    if (/พื้นเอียงฝืด/.test(t)) return DIAGRAMS.inclineEquilibrium(true);
    if (/พื้นเอียงลื่น|บนพื้นเอียง/.test(t) && !/เสถียรภาพ/.test(t))
      return DIAGRAMS.inclineEquilibrium(false);
    if (/คานบนเสารับ 2 ต้น/.test(t)) return DIAGRAMS.beamTwoSupports();
    if (/คานติดบานพับ|คานปั้นจั่น|ลวดสลิง/.test(t)) return DIAGRAMS.hingedBeamCable();
    if (/แรงคู่ควบ/.test(t)) return DIAGRAMS.forceCouple();
    if (/คาน|จุดหมุนของคาน|โมเมนต์ของแรง/.test(t)) {
      return DIAGRAMS.leverMoment(/ทำมุม/.test(t));
    }
    if (/บันไดพิงผนัง/.test(t)) return DIAGRAMS.ladderWall();
    if (/แผ่นไม้ยื่นขอบโต๊ะ/.test(t)) return DIAGRAMS.overhangPlank();
    if (/ขอบฟุตบาท|กลิ้งล้อ/.test(t)) return DIAGRAMS.wheelCurb();
    if (/เสถียรภาพ|ไถลก่อน|ล้มก่อน|ลูกบาศก์/.test(t)) return DIAGRAMS.toppleSlideBlock();
    return undefined;
  }

  if (chapterCode === "บทที่ 5") {
    if (/สปริงในแนวดิ่ง/.test(t)) return DIAGRAMS.springBlock(true);
    if (/สปริง|ยืดหยุ่น/.test(t) && /พื้นเอียง/.test(t)) return DIAGRAMS.inclineEquilibrium(false);
    if (/สปริง|ยืดหยุ่น/.test(t)) return DIAGRAMS.springBlock(false);
    if (/ลูกตุ้ม/.test(t)) return DIAGRAMS.pendulumSwing();
    if (/รางโค้ง|รถไฟเหาะ/.test(t)) return DIAGRAMS.curvedRampTrack();
    if (/พื้นเอียง/.test(t) || /พื้นเอียง/.test(topic)) return DIAGRAMS.inclineEquilibrium(false);
    if (/ยกวัตถุ|ยกลิฟต์|โน้มถ่วง|สูบน้ำ|ตกอิสระ/.test(t)) return DIAGRAMS.verticalLift();
    if (/งานทำมุม|แรงทำมุม/.test(t)) return DIAGRAMS.workPullAngled(/แรงเสียดทาน/.test(t));
    if (/งาน \(Work\)|แรงเสียดทาน|งานลัพธ์|งานเป็นลบ|ทฤษฎีบทงาน/.test(t))
      return DIAGRAMS.workHorizontal(/แรงเสียดทาน|เป็นลบ|แผ่นไม้/.test(t));
    return undefined;
  }

  if (chapterCode === "บทที่ 6") {
    if (/ลูกตุ้มขีปนาวุธ/.test(t)) return DIAGRAMS.ballisticPendulum();
    if (/2 มิติ/.test(t)) return DIAGRAMS.collision2D();
    if (/กำแพง|สะท้อนกลับ/.test(t)) return DIAGRAMS.wallRebound();
    if (/ดีดตัว|ปืนใหญ่|นักสเก็ต|ระเบิด|รถเข็น/.test(t)) return DIAGRAMS.recoilExplosion();
    if (/ชนติดกัน|ฝัง/.test(t)) return DIAGRAMS.collision1D(true);
    if (/การชน|ตู้รถไฟ|ยืดหยุ่น|ทะลุผ่าน/.test(t)) return DIAGRAMS.collision1D(false);
    return undefined;
  }

  if (chapterCode === "บทที่ 7") {
    if (/ข้ามกำแพง|เข้าเป้า/.test(t)) return DIAGRAMS.projectileWall();
    if (/โพรเจกไทล์แนวระดับ|จากหน้าผา|เครื่องบินทิ้งสัมภาระ/.test(t))
      return DIAGRAMS.projectileHorizontal();
    if (/โพรเจกไทล์|ความสูงสูงสุด|พิสัยไกลสุด|ระยะตกแนวราบ|เวลาทั้งหมด|ความเร็วที่จุดสูงสุด|ยิงทำมุม|มุมคู่เติมเต็ม/.test(t))
      return DIAGRAMS.projectileAngled();
    if (/ลูกตุ้มกรวย/.test(t)) return DIAGRAMS.conicalPendulum();
    if (/วงกลมแนวดิ่ง|รางตีลังกา|ลูกตุ้มแกว่ง/.test(t)) return DIAGRAMS.verticalCircle();
    if (/ดาวเทียม|เคปเลอร์/.test(t)) return DIAGRAMS.satelliteOrbit();
    if (/มู่เล่ย์|สายพาน/.test(t)) return DIAGRAMS.beltPulleys();
    if (/ยกโค้ง/.test(t)) return DIAGRAMS.bankedCurve();
    if (/ความเร่งสู่ศูนย์กลาง|แรงสู่ศูนย์กลาง|เชือกขาด|โค้งราบ|จานหมุน/.test(t))
      return DIAGRAMS.circularHorizontal();
    return undefined;
  }

  return undefined;
}
