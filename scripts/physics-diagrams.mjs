/**
 * Context- and value-accurate SVG diagram generator for Physics problems (Chapters 4-7).
 *
 * Uses explicit <polygon> arrowheads instead of <defs><marker id="..."> so multiple SVGs
 * on the same page never collide on DOM IDs. Designed with viewBox="0 0 380 175" so it
 * scales cleanly up to 460px on web and stays compact (330px) in A4 print worksheets.
 */

function wrapSvg(ariaLabel, inner, vb = "0 0 380 175") {
  const safeLabel = String(ariaLabel || "แผนภาพประกอบโจทย์").replace(/"/g, "");
  return `<div class="svg-wrap my-2.5 w-full max-w-[460px] print:max-w-[330px]"><svg viewBox="${vb}" width="100%" role="img" aria-label="${safeLabel}">${inner}</svg></div>`;
}

const BG = `<rect x="1.5" y="1.5" width="377" height="172" rx="10" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.4"/>`;

function arrow(x1, y1, x2, y2, color = "#4f46e5", sw = 2.2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const head = Math.min(8, len * 0.45);
  const hx = x2 - ux * head;
  const hy = y2 - uy * head;
  const px = -uy * (head * 0.48);
  const py = ux * (head * 0.48);
  return `<line x1="${x1}" y1="${y1}" x2="${(x2 - ux * (head * 0.55)).toFixed(1)}" y2="${(y2 - uy * (head * 0.55)).toFixed(1)}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/><polygon points="${x2},${y2} ${(hx + px).toFixed(1)},${(hy + py).toFixed(1)} ${(hx - px).toFixed(1)},${(hy - py).toFixed(1)}" fill="${color}"/>`;
}

function txt(x, y, label, color = "#1e293b", size = 12, weight = 600, anchor = "middle") {
  const safe = String(label ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" font-family="system-ui, -apple-system, sans-serif" text-anchor="${anchor}">${safe}</text>`;
}

function pill(cx, cy, label, bg = "#ffffff", border = "#cbd5e1", fg = "#1e293b") {
  const s = String(label ?? "");
  const w = Math.max(28, s.length * 6.8 + 12);
  return `<rect x="${(cx - w / 2).toFixed(1)}" y="${cy - 10}" width="${w.toFixed(1)}" height="18" rx="4" fill="${bg}" stroke="${border}" stroke-width="1"/>` + txt(cx, cy + 3.5, s, fg, 11, 700);
}

function cleanText(raw) {
  return String(raw || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\$/g, " ")
    .replace(/\\theta/g, "θ")
    .replace(/\\circ/g, "°")
    .replace(/\s+/g, " ")
    .trim();
}

function matchFirst(text, patterns) {
  for (const re of patterns) {
    const m = text.match(re);
    if (m && m[1]) return m[1].trim();
  }
  return null;
}

function matchAllNums(text, re) {
  const out = [];
  let m;
  const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
  while ((m = g.exec(text)) !== null) {
    if (m[1]) out.push(m[1].trim());
  }
  return out;
}

export function extractPhysicsValues(promptRaw, givenRaw = "") {
  const p = cleanText(promptRaw);
  const g = cleanText(givenRaw);
  const all = `${p} ${g}`;

  const masses = matchAllNums(p, /มวล\s*(?:[A-Za-zก-ฮ0-9_]+\s*)?(?:=|ขนาด|หนัก|เท่ากับ)?\s*([0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?)\s*(?:กิโลกรัม|kg)/);
  const weights = matchAllNums(p, /(?:หนัก|น้ำหนัก|W\s*=)\s*([0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?)\s*(?:นิวตัน|N)/);
  const forces = matchAllNums(p, /(?:แรง(?:\s*[A-Za-z0-9_]+)?\s*(?:ขนาด|=)?|F\s*=)\s*([0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?)\s*(?:นิวตัน|N)/);
  const angles = matchAllNums(p, /ทำมุม\s*([0-9]+(?:\.[0-9]+)?)\s*(?:องศา|°)/);
  const speeds = matchAllNums(p, /(?:ความเร็ว(?:ต้น|เฉลี่ย)?|อัตราเร็ว(?:ต้น|เฉลี่ย)?|u_?x?|u|v)\s*(?:=|ในแนวระดับ|ที่จุดสูงสุด)?\s*(?:ด้วยความเร็ว\s*)?([0-9]+(?:\.[0-9]+)?)\s*(?:เมตร\/วินาที|m\/s)/);
  const radii = matchAllNums(p, /(?:รัศมี(?:วงกลม|โค้ง|วงโคจร|ราง)?|ห่างจาก(?:แกนหมุน|จุดศูนย์กลาง|จุดหมุน|บานพับ)|r\s*=)\s*(?:ของ(?:วงโคจร|ราง|ถนน|เชือก))?\s*([0-9]+(?:\.[0-9]+)?)\s*(?:เมตร|m|เซนติเมตร|cm)/);
  const heights = matchAllNums(p, /(?:สูง(?:จากพื้น)?|ความสูง|ขึ้นไป(?:ได้)?สูง|ที่ความสูง|ลึก)\s*([0-9]+(?:\.[0-9]+)?)\s*(?:เมตร|m|เซนติเมตร|cm)/);
  const lengths = matchAllNums(p, /(?:ยาว|ความยาว|ระยะทาง(?:รวม)?|ไถล(?:ได้)?|ห่างจากบานพับ|s\s*=)\s*([0-9]+(?:\.[0-9]+)?)\s*(?:เมตร|m|เซนติเมตร|cm)/);
  const springK = matchFirst(all, [/ค่านิจสปริง[^0-9]*([0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?)\s*N\/m/, /k\s*=\s*([0-9]+(?:\.[0-9]+)?)/]);
  const mu = matchFirst(all, [/สัมประสิทธิ์ความเสียดทาน[^0-9]*([0-9]+(?:\.[0-9]+)?)/, /\\mu\s*=\s*([0-9]+(?:\.[0-9]+)?)/]);

  // Special x coordinates list: e.g. x = 1, 3 และ 6 เมตร or x = 0 ... x = 4
  const xs = [];
  const xListMatch = p.match(/ตำแหน่ง\s*x\s*=\s*([0-9.,\sและ]+)/);
  if (xListMatch) {
    const nums = xListMatch[1].match(/[0-9]+(?:\.[0-9]+)?/g);
    if (nums) xs.push(...nums);
  }
  if (xs.length < 2) {
    xs.push(...matchAllNums(p, /x\s*=\s*([0-9]+(?:\.[0-9]+)?)/));
  }

  // Mass list e.g. มีมวล 1, 2 และ 2 กิโลกรัม
  let massList = [...masses];
  const mListMatch = p.match(/มีมวล\s*([0-9.,\sและ]+)\s*(?:กิโลกรัม|kg)/);
  if (mListMatch) {
    const nums = mListMatch[1].match(/[0-9]+(?:\.[0-9]+)?/g);
    if (nums && nums.length > massList.length) massList = nums;
  }

  return {
    massList,
    weights,
    forces,
    angles,
    speeds,
    radii,
    heights,
    lengths,
    xs,
    springK,
    mu,
    promptPlain: p,
  };
}

const DIAGRAMS = {
  // ---------------- CHAPTER 4: EQUILIBRIUM ----------------
  com1d: (v) => {
    const isThree = v.massList.length >= 3 || v.xs.length >= 3 || /3 ก้อน/.test(v.promptPlain);
    const isRods = /ท่อน|คานต่อ|แผ่น|แท่ง/.test(v.promptPlain);
    if (isRods) {
      const m1 = v.massList[0] ? `${v.massList[0]} kg` : "m₁";
      const m2 = v.massList[1] ? `${v.massList[1]} kg` : "m₂";
      return wrapSvg(
        "แผนภาพศูนย์กลางมวลของท่อนวัตถุต่อกัน",
        BG +
          `<rect x="54" y="66" width="128" height="24" rx="3" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
          txt(118, 82, m1, "#312e81", 12, 700) +
          `<rect x="182" y="70" width="144" height="16" rx="3" fill="#dcfce7" stroke="#059669" stroke-width="2"/>` +
          txt(254, 82, m2, "#065f46", 11, 700) +
          `<line x1="36" y1="114" x2="344" y2="114" stroke="#475569" stroke-width="2"/>` +
          arrow(320, 114, 348, 114, "#475569", 1.8) +
          txt(356, 118, "x", "#475569", 12, 700) +
          `<circle cx="118" cy="78" r="3" fill="#4338ca"/>` +
          `<circle cx="254" cy="78" r="3" fill="#059669"/>` +
          `<polygon points="172,96 165,109 179,109" fill="#e11d48"/>` +
          txt(172, 134, "x_cm", "#e11d48", 12, 700)
      );
    }

    if (isThree) {
      const m1 = v.massList[0] ? `${v.massList[0]} kg` : "m₁";
      const m2 = v.massList[1] ? `${v.massList[1]} kg` : "m₂";
      const m3 = v.massList[2] ? `${v.massList[2]} kg` : "m₃";
      const x1 = v.xs[0] ? `x=${v.xs[0]} m` : "x₁";
      const x2 = v.xs[1] ? `x=${v.xs[1]} m` : "x₂";
      const x3 = v.xs[2] ? `x=${v.xs[2]} m` : "x₃";
      return wrapSvg(
        "แผนภาพศูนย์กลางมวลของวัตถุ 3 ก้อนบนแกน x",
        BG +
          `<line x1="34" y1="106" x2="340" y2="106" stroke="#475569" stroke-width="2.2"/>` +
          arrow(318, 106, 348, 106, "#475569", 2) +
          txt(356, 110, "x", "#475569", 12, 700) +
          `<circle cx="84" cy="84" r="13" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>` +
          `<line x1="84" y1="97" x2="84" y2="112" stroke="#64748b" stroke-width="1.4"/>` +
          txt(84, 62, m1, "#312e81", 12, 700) +
          txt(84, 128, x1, "#475569", 11, 600) +
          `<circle cx="186" cy="82" r="15" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>` +
          `<line x1="186" y1="97" x2="186" y2="112" stroke="#64748b" stroke-width="1.4"/>` +
          txt(186, 58, m2, "#312e81", 12, 700) +
          txt(186, 128, x2, "#475569", 11, 600) +
          `<circle cx="290" cy="82" r="15" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>` +
          `<line x1="290" y1="97" x2="290" y2="112" stroke="#64748b" stroke-width="1.4"/>` +
          txt(290, 58, m3, "#312e81", 12, 700) +
          txt(290, 128, x3, "#475569", 11, 600) +
          `<polygon points="212,106 205,119 219,119" fill="#e11d48"/>` +
          txt(212, 148, "CM (x_cm = ?)", "#e11d48", 12, 700)
      );
    }

    const m1 = v.massList[0] ? `${v.massList[0]} kg` : "m₁";
    const m2 = v.massList[1] ? `${v.massList[1]} kg` : "m₂";
    const x1 = v.xs[0] ? `x=${v.xs[0]} m` : "x₁";
    const x2 = v.xs[1] ? `x=${v.xs[1]} m` : "x₂";
    return wrapSvg(
      "แผนภาพศูนย์กลางมวลของวัตถุ 2 ก้อนบนแกน x",
      BG +
        `<line x1="38" y1="106" x2="338" y2="106" stroke="#475569" stroke-width="2.2"/>` +
        arrow(316, 106, 346, 106, "#475569", 2) +
        txt(355, 110, "x", "#475569", 12, 700) +
        `<circle cx="96" cy="82" r="14" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>` +
        `<line x1="96" y1="96" x2="96" y2="112" stroke="#64748b" stroke-width="1.4"/>` +
        txt(96, 58, m1, "#312e81", 12, 700) +
        txt(96, 128, x1, "#475569", 11, 600) +
        `<circle cx="272" cy="78" r="18" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>` +
        `<line x1="272" y1="96" x2="272" y2="112" stroke="#64748b" stroke-width="1.4"/>` +
        txt(272, 52, m2, "#312e81", 12, 700) +
        txt(272, 128, x2, "#475569", 11, 600) +
        `<polygon points="222,106 215,119 229,119" fill="#e11d48"/>` +
        txt(222, 148, "CM (x_cm = ?)", "#e11d48", 12, 700)
    );
  },

  com2d: (v) =>
    wrapSvg(
      "แผนภาพศูนย์กลางมวล 2 มิติบนระนาบ x-y",
      BG +
        arrow(58, 142, 58, 24, "#475569", 2) +
        arrow(58, 142, 330, 142, "#475569", 2) +
        txt(44, 30, "y", "#475569", 12, 700) +
        txt(342, 146, "x", "#475569", 12, 700) +
        `<circle cx="116" cy="112" r="11" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>` +
        txt(116, 94, v.massList[0] ? `${v.massList[0]} kg` : "m₁", "#4338ca", 11, 700) +
        `<circle cx="242" cy="116" r="12" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>` +
        txt(242, 97, v.massList[1] ? `${v.massList[1]} kg` : "m₂", "#4338ca", 11, 700) +
        `<circle cx="182" cy="52" r="13" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>` +
        txt(214, 54, v.massList[2] ? `${v.massList[2]} kg` : "m₃", "#4338ca", 11, 700) +
        `<line x1="180" y1="90" x2="180" y2="142" stroke="#e11d48" stroke-dasharray="4,3" stroke-width="1.4"/>` +
        `<line x1="58" y1="90" x2="180" y2="90" stroke="#e11d48" stroke-dasharray="4,3" stroke-width="1.4"/>` +
        `<circle cx="180" cy="90" r="5" fill="#e11d48"/>` +
        txt(206, 86, "CM (x, y)", "#e11d48", 11, 700)
    ),

  hangingVertical: (v) => {
    const m = v.massList[0] ? `${v.massList[0]} kg` : v.weights[0] ? `${v.weights[0]} N` : "m";
    return wrapSvg(
      "แผนภาพวัตถุแขวนด้วยเชือกในแนวดิ่ง",
      BG +
        `<line x1="100" y1="22" x2="280" y2="22" stroke="#334155" stroke-width="4"/>` +
        `<line x1="190" y1="22" x2="190" y2="82" stroke="#64748b" stroke-width="2.2"/>` +
        arrow(190, 80, 190, 34, "#4f46e5", 2.6) +
        pill(224, 52, "T = ?", "#eef2ff", "#6366f1", "#3730a3") +
        `<rect x="160" y="82" width="60" height="36" rx="6" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.2"/>` +
        txt(190, 105, m, "#312e81", 12, 700) +
        arrow(190, 118, 190, 156, "#e11d48", 2.4) +
        txt(214, 152, "mg", "#e11d48", 12, 700, "start")
    );
  },

  pullFromVerticalString: (v) => {
    const m = v.massList[0] ? `${v.massList[0]} kg` : "m";
    const theta = v.angles[0] ? `${v.angles[0]}°` : "θ";
    return wrapSvg(
      "แผนภาพสมดุลแรง 3 แรงจากเชือกเอียงและแรงดึงแนวระดับ",
      BG +
        `<line x1="90" y1="22" x2="290" y2="22" stroke="#334155" stroke-width="4"/>` +
        `<line x1="160" y1="22" x2="160" y2="112" stroke="#94a3b8" stroke-dasharray="4,3" stroke-width="1.6"/>` +
        `<line x1="160" y1="22" x2="218" y2="106" stroke="#64748b" stroke-width="2.2"/>` +
        arrow(218, 106, 174, 42, "#4f46e5", 2.4) +
        txt(206, 56, "T", "#4f46e5", 13, 700) +
        `<path d="M 160 56 A 34 34 0 0 0 179 50" fill="none" stroke="#d97706" stroke-width="1.8"/>` +
        txt(176, 70, theta, "#b45309", 11, 700) +
        arrow(218, 106, 294, 106, "#0284c7", 2.5) +
        pill(298, 90, "F = ?", "#e0f2fe", "#0284c7", "#0369a1") +
        `<circle cx="218" cy="106" r="14" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.2"/>` +
        txt(218, 110, m, "#312e81", 10.5, 700) +
        arrow(218, 120, 218, 160, "#e11d48", 2.3) +
        txt(232, 156, "mg", "#e11d48", 12, 700, "start")
    );
  },

  stringsSymmetric: (v) => {
    const theta = v.angles[0] ? `${v.angles[0]}°` : "θ";
    const w = v.weights[0] ? `${v.weights[0]} N` : v.massList[0] ? `${v.massList[0]} kg` : "W";
    return wrapSvg(
      "แผนภาพสมดุลเชือก 2 เส้นสมมาตร",
      BG +
        `<line x1="65" y1="22" x2="315" y2="22" stroke="#334155" stroke-width="4"/>` +
        `<line x1="95" y1="22" x2="190" y2="86" stroke="#64748b" stroke-width="2.2"/>` +
        `<line x1="285" y1="22" x2="190" y2="86" stroke="#64748b" stroke-width="2.2"/>` +
        `<line x1="190" y1="86" x2="190" y2="104" stroke="#64748b" stroke-width="2.2"/>` +
        arrow(190, 86, 128, 44, "#4f46e5", 2.5) +
        arrow(190, 86, 252, 44, "#4f46e5", 2.5) +
        `<path d="M 128 22 A 30 30 0 0 1 120 39" fill="none" stroke="#d97706" stroke-width="1.8"/>` +
        `<path d="M 252 22 A 30 30 0 0 0 260 39" fill="none" stroke="#d97706" stroke-width="1.8"/>` +
        txt(138, 41, theta, "#b45309", 11, 700) +
        txt(242, 41, theta, "#b45309", 11, 700) +
        txt(126, 68, "T", "#4f46e5", 13, 700) +
        txt(254, 68, "T", "#4f46e5", 13, 700) +
        `<rect x="158" y="104" width="64" height="28" rx="5" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(190, 122, w, "#312e81", 11.5, 700) +
        arrow(190, 132, 190, 164, "#e11d48", 2.2) +
        txt(206, 158, w, "#e11d48", 11.5, 700, "start")
    );
  },

  stringsAsymmetric: (v) => {
    const theta = v.angles[0] ? `${v.angles[0]}°` : "θ";
    const w = v.weights[0] ? `${v.weights[0]} N` : v.massList[0] ? `${v.massList[0]} kg` : "mg";
    return wrapSvg(
      "แผนภาพสมดุลแรง 3 แรงจากเชือกเอียงและแนวระดับ",
      BG +
        `<line x1="65" y1="22" x2="310" y2="22" stroke="#334155" stroke-width="4"/>` +
        `<line x1="304" y1="22" x2="304" y2="145" stroke="#334155" stroke-width="3.5"/>` +
        `<line x1="108" y1="22" x2="188" y2="86" stroke="#64748b" stroke-width="2.2"/>` +
        `<line x1="188" y1="86" x2="304" y2="86" stroke="#64748b" stroke-width="2.2"/>` +
        `<line x1="188" y1="86" x2="188" y2="110" stroke="#64748b" stroke-width="2.2"/>` +
        arrow(188, 86, 130, 40, "#4f46e5", 2.5) +
        arrow(188, 86, 260, 86, "#0284c7", 2.5) +
        txt(126, 66, "T₁", "#4f46e5", 13, 700) +
        txt(244, 76, "T₂", "#0284c7", 13, 700) +
        txt(144, 39, theta, "#b45309", 11, 700) +
        `<rect x="164" y="110" width="48" height="26" rx="5" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(188, 127, w, "#312e81", 11, 700) +
        arrow(188, 136, 188, 165, "#e11d48", 2.2)
    );
  },

  inclineEquilibrium: (v, withFriction = false) => {
    const theta = v.angles[0] ? `${v.angles[0]}°` : "θ";
    const m = v.massList[0] ? `${v.massList[0]} kg` : "m";
    const upForce = /เชือก/.test(v.promptPlain) ? "T" : "F";
    return wrapSvg(
      "แผนภาพสมดุลวัตถุบนพื้นเอียง",
      BG +
        `<polygon points="56,148 310,148 310,48" fill="#e2e8f0" stroke="#475569" stroke-width="2.2"/>` +
        `<path d="M 102 148 A 46 46 0 0 0 95 133" fill="none" stroke="#d97706" stroke-width="1.8"/>` +
        txt(116, 142, theta, "#b45309", 12, 700) +
        `<g transform="translate(190,94) rotate(-21.5)">` +
        `<rect x="-24" y="-26" width="48" height="26" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(0, -9, m, "#312e81", 11.5, 700) +
        arrow(24, -13, 82, -13, "#4f46e5", 2.4) +
        txt(68, -22, upForce, "#4f46e5", 12, 700) +
        arrow(0, -26, 0, -64, "#059669", 2) +
        txt(14, -54, "N", "#059669", 11, 700) +
        (withFriction
          ? arrow(-24, -3, -68, -3, "#d97706", 2) + txt(-54, -12, "f", "#b45309", 12, 700)
          : "") +
        `</g>` +
        arrow(190, 92, 190, 144, "#e11d48", 2.2) +
        txt(206, 138, "mg", "#e11d48", 11.5, 700, "start")
    );
  },

  doubleIncline: (v) => {
    const m1 = v.massList[0] ? `${v.massList[0]} kg` : "m₁";
    const m2 = v.massList[1] ? `${v.massList[1]} kg` : "m₂";
    const a1 = v.angles[0] ? `${v.angles[0]}°` : "θ₁";
    const a2 = v.angles[1] ? `${v.angles[1]}°` : "θ₂";
    return wrapSvg(
      "แผนภาพระบบมวล 2 ก้อนบนพื้นเอียงคู่",
      BG +
        `<polygon points="48,148 190,52 332,148" fill="#e2e8f0" stroke="#475569" stroke-width="2.2"/>` +
        `<circle cx="190" cy="46" r="10" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>` +
        `<line x1="120" y1="98" x2="184" y2="41" stroke="#64748b" stroke-width="2"/>` +
        `<line x1="196" y1="41" x2="260" y2="98" stroke="#64748b" stroke-width="2"/>` +
        `<g transform="translate(120,98) rotate(-34)">` +
        `<rect x="-20" y="-22" width="40" height="22" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(0, -7, m1, "#312e81", 11, 700) +
        `</g>` +
        `<g transform="translate(260,98) rotate(34)">` +
        `<rect x="-20" y="-22" width="40" height="22" rx="4" fill="#dcfce7" stroke="#059669" stroke-width="2"/>` +
        txt(0, -7, m2, "#065f46", 11, 700) +
        `</g>` +
        txt(92, 141, a1, "#b45309", 11, 700) +
        txt(288, 141, a2, "#b45309", 11, 700)
    );
  },

  tablePulley: (v) => {
    const m1 = v.massList[0] ? `${v.massList[0]} kg` : "m₁";
    const m2 = v.massList[1] ? `${v.massList[1]} kg` : "m₂";
    return wrapSvg(
      "แผนภาพมวลบนโต๊ะเชื่อมรอกและมวลแขวน",
      BG +
        `<rect x="44" y="84" width="204" height="16" fill="#cbd5e1" stroke="#475569" stroke-width="1.8"/>` +
        `<line x1="232" y1="100" x2="232" y2="156" stroke="#475569" stroke-width="3.5"/>` +
        `<circle cx="254" cy="78" r="11" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>` +
        `<line x1="138" y1="68" x2="254" y2="68" stroke="#64748b" stroke-width="2"/>` +
        `<line x1="265" y1="78" x2="265" y2="116" stroke="#64748b" stroke-width="2"/>` +
        `<rect x="88" y="52" width="50" height="32" rx="5" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(113, 72, m1, "#312e81", 11.5, 700) +
        arrow(88, 76, 48, 76, "#d97706", 2.2) +
        txt(64, 66, v.mu ? `μ=${v.mu}` : "f", "#b45309", 11, 700) +
        arrow(138, 68, 184, 68, "#4f46e5", 2.2) +
        txt(166, 58, "T", "#4f46e5", 11.5, 700) +
        `<rect x="246" y="116" width="38" height="30" rx="5" fill="#fee2e2" stroke="#e11d48" stroke-width="2"/>` +
        txt(265, 135, m2, "#9f1239", 11, 700)
    );
  },

  singleMoment: (v, angled = false) => {
    const f = v.forces[0] ? `${v.forces[0]} N` : "F";
    const d = v.radii[0] || v.lengths[0] || v.xs[0];
    const dLabel = d ? `${d} m` : "d";
    const theta = v.angles[0] ? `${v.angles[0]}°` : "θ";
    return wrapSvg(
      "แผนภาพโมเมนต์ของแรงรอบจุดหมุน",
      BG +
        `<line x1="72" y1="42" x2="72" y2="128" stroke="#334155" stroke-width="5" stroke-linecap="round"/>` +
        `<rect x="72" y="84" width="218" height="14" rx="4" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>` +
        `<circle cx="72" cy="91" r="7" fill="#e11d48"/>` +
        txt(52, 95, "O", "#e11d48", 12, 700) +
        (angled
          ? arrow(272, 84, 318, 34, "#4f46e5", 2.6) +
            `<line x1="272" y1="91" x2="328" y2="91" stroke="#94a3b8" stroke-dasharray="3,2" stroke-width="1.4"/>` +
            `<path d="M 298 91 A 26 26 0 0 0 291 71" fill="none" stroke="#d97706" stroke-width="1.8"/>` +
            txt(312, 78, theta, "#b45309", 11, 700) +
            pill(260, 34, f, "#eef2ff", "#6366f1", "#3730a3")
          : arrow(266, 36, 266, 82, "#4f46e5", 2.6) +
            `<rect x="254" y="72" width="12" height="12" fill="none" stroke="#475569" stroke-width="1.4"/>` +
            pill(266, 24, f, "#eef2ff", "#6366f1", "#3730a3")) +
        `<line x1="72" y1="118" x2="268" y2="118" stroke="#0284c7" stroke-dasharray="3,3" stroke-width="1.6"/>` +
        txt(170, 136, `d = ${dLabel}`, "#0284c7", 12, 700) +
        txt(170, 158, "M = F · d sin θ", "#475569", 11, 600)
    );
  },

  seesawBeam: (v) => {
    const f1 = v.weights[0] || v.forces[0];
    const f2 = v.weights[1] || v.forces[1];
    return wrapSvg(
      "แผนภาพสมดุลต่อการหมุนของคาน",
      BG +
        `<line x1="56" y1="88" x2="324" y2="88" stroke="#334155" stroke-width="7" stroke-linecap="round"/>` +
        `<polygon points="190,92 176,126 204,126" fill="#e11d48"/>` +
        `<line x1="42" y1="126" x2="338" y2="126" stroke="#94a3b8" stroke-width="1.8"/>` +
        arrow(102, 38, 102, 83, "#4f46e5", 2.5) +
        txt(102, 28, f1 ? `${f1} N` : "F₁", "#4f46e5", 12, 700) +
        arrow(278, 38, 278, 83, "#059669", 2.5) +
        txt(278, 28, f2 ? `${f2} N` : "F₂", "#059669", 12, 700) +
        txt(146, 146, v.lengths[0] ? `${v.lengths[0]} m` : "d₁", "#475569", 11.5, 600) +
        txt(234, 146, v.lengths[1] ? `${v.lengths[1]} m` : "d₂", "#475569", 11.5, 600) +
        txt(190, 162, "ΣM ทวน = ΣM ตาม", "#64748b", 11, 600)
    );
  },

  beamTwoSupports: (v) => {
    const l = v.lengths[0] ? `L=${v.lengths[0]} m` : "L";
    const w = v.weights[0] ? `${v.weights[0]} N` : v.massList[0] ? `${v.massList[0]} kg` : "W";
    return wrapSvg(
      "แผนภาพคานวางบนเสารองรับ 2 จุด",
      BG +
        `<rect x="48" y="78" width="284" height="12" rx="3" fill="#94a3b8" stroke="#334155" stroke-width="2"/>` +
        `<polygon points="88,90 76,124 100,124" fill="#4f46e5"/>` +
        `<polygon points="292,90 280,124 304,124" fill="#4f46e5"/>` +
        `<line x1="36" y1="124" x2="344" y2="124" stroke="#64748b" stroke-width="1.8"/>` +
        arrow(88, 140, 88, 94, "#4f46e5", 2.2) +
        txt(88, 156, "N₁", "#4f46e5", 12, 700) +
        arrow(292, 140, 292, 94, "#4f46e5", 2.2) +
        txt(292, 156, "N₂", "#4f46e5", 12, 700) +
        arrow(190, 90, 190, 134, "#e11d48", 2.4) +
        txt(206, 128, w, "#e11d48", 11.5, 700, "start") +
        arrow(140, 36, 140, 76, "#d97706", 2.2) +
        txt(140, 26, v.weights[1] ? `${v.weights[1]} N` : "F", "#b45309", 11.5, 700) +
        txt(242, 66, l, "#475569", 11, 600)
    );
  },

  hingedBeamCable: (v) => {
    const theta = /3-4-5/.test(v.promptPlain) ? "3-4-5" : v.angles[0] ? `${v.angles[0]}°` : "θ";
    const w = v.weights[0] ? `${v.weights[0]} N` : v.massList[0] ? `${v.massList[0]} kg` : "W";
    return wrapSvg(
      "แผนภาพคานติดบานพับยึดด้วยสายเคเบิล",
      BG +
        `<line x1="66" y1="20" x2="66" y2="152" stroke="#334155" stroke-width="6"/>` +
        `<line x1="66" y1="112" x2="296" y2="112" stroke="#475569" stroke-width="8" stroke-linecap="round"/>` +
        `<circle cx="70" cy="112" r="6" fill="#e11d48"/>` +
        `<line x1="66" y1="34" x2="274" y2="112" stroke="#4f46e5" stroke-width="2.2"/>` +
        arrow(274, 112, 192, 81, "#4f46e5", 2.6) +
        txt(174, 68, "T", "#4f46e5", 13, 700) +
        txt(234, 105, theta, "#b45309", 11, 700) +
        arrow(180, 112, 180, 156, "#e11d48", 2.2) +
        txt(194, 152, w, "#e11d48", 11.5, 700, "start") +
        `<rect x="282" y="112" width="28" height="24" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="1.8"/>` +
        txt(296, 128, "W", "#312e81", 11, 700)
    );
  },

  forceCouple: (v) => {
    const f = v.forces[0] ? `${v.forces[0]} N` : "F";
    const d = v.lengths[0] || v.radii[0];
    return wrapSvg(
      "แผนภาพโมเมนต์ของแรงคู่ควบ",
      BG +
        `<rect x="82" y="80" width="216" height="14" rx="4" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>` +
        `<circle cx="190" cy="87" r="5" fill="#e11d48"/>` +
        arrow(96, 80, 96, 30, "#4f46e5", 2.5) +
        pill(134, 38, f, "#eef2ff", "#6366f1", "#3730a3") +
        arrow(284, 94, 284, 144, "#4f46e5", 2.5) +
        pill(246, 136, f, "#eef2ff", "#6366f1", "#3730a3") +
        `<line x1="96" y1="108" x2="284" y2="108" stroke="#0284c7" stroke-dasharray="4,3" stroke-width="1.6"/>` +
        txt(190, 124, d ? `d = ${d} m` : "d", "#0284c7", 12, 700)
    );
  },

  toppleSlideBlock: (v) => {
    const onIncline = /พื้นเอียง/.test(v.promptPlain);
    if (onIncline) {
      return wrapSvg(
        "แผนภาพเสถียรภาพการล้มบนพื้นเอียง",
        BG +
          `<polygon points="56,148 310,148 310,56" fill="#e2e8f0" stroke="#475569" stroke-width="2.2"/>` +
          txt(118, 142, v.angles[0] ? `${v.angles[0]}°` : "θ", "#b45309", 12, 700) +
          `<g transform="translate(194,97) rotate(-20)">` +
          `<rect x="-18" y="-56" width="36" height="56" rx="3" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
          `</g>` +
          arrow(194, 72, 194, 132, "#e11d48", 2.4) +
          txt(210, 126, "mg", "#e11d48", 11.5, 700, "start") +
          txt(256, 56, v.mu ? `μ = ${v.mu}` : "ล้ม vs ไถล", "#475569", 11.5, 700)
      );
    }
    return wrapSvg(
      "แผนภาพเสถียรภาพการล้มและการไถลของวัตถุ",
      BG +
        `<line x1="48" y1="142" x2="332" y2="142" stroke="#334155" stroke-width="3.2"/>` +
        `<rect x="156" y="42" width="64" height="100" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.2"/>` +
        arrow(92, 60, 152, 60, "#4f46e5", 2.6) +
        txt(116, 50, v.forces[0] ? `${v.forces[0]} N` : "F", "#4f46e5", 12, 700) +
        arrow(188, 92, 188, 160, "#e11d48", 2.2) +
        txt(206, 159, v.weights[0] ? `${v.weights[0]} N` : "mg", "#e11d48", 11, 700, "start") +
        arrow(220, 136, 164, 136, "#d97706", 2.2) +
        txt(238, 132, v.mu ? `μ=${v.mu}` : "f", "#b45309", 11.5, 700, "start") +
        `<circle cx="220" cy="142" r="4" fill="#e11d48"/>` +
        `<line x1="256" y1="60" x2="256" y2="142" stroke="#64748b" stroke-dasharray="3,2" stroke-width="1.4"/>` +
        txt(270, 104, v.heights[0] ? `h=${v.heights[0]}` : "h", "#64748b", 11, 700)
    );
  },

  ladderWall: (v) => {
    const hasPerson = /คน/.test(v.promptPlain);
    const theta = v.angles[0] ? `${v.angles[0]}°` : "θ";
    return wrapSvg(
      "แผนภาพบันไดพิงผนังลื่นบนพื้นฝืด",
      BG +
        `<line x1="92" y1="18" x2="92" y2="144" stroke="#334155" stroke-width="4.5"/>` +
        `<line x1="92" y1="144" x2="316" y2="144" stroke="#334155" stroke-width="4.5"/>` +
        `<line x1="92" y1="34" x2="258" y2="144" stroke="#b45309" stroke-width="6" stroke-linecap="round"/>` +
        arrow(92, 34, 142, 34, "#059669", 2.2) +
        txt(150, 38, "N₁", "#059669", 11.5, 700, "start") +
        arrow(258, 144, 258, 102, "#059669", 2.2) +
        txt(270, 110, "N₂", "#059669", 11.5, 700, "start") +
        arrow(258, 144, 202, 144, "#d97706", 2.2) +
        txt(218, 160, "f", "#b45309", 12, 700) +
        arrow(175, 89, 175, 130, "#e11d48", 2.2) +
        txt(186, 122, "mg", "#e11d48", 11, 700, "start") +
        (hasPerson ? `<circle cx="148" cy="64" r="6" fill="#4f46e5"/>` + arrow(148, 70, 148, 112, "#4f46e5", 2) : "") +
        txt(224, 136, theta, "#475569", 11.5, 700)
    );
  },

  overhangPlank: (v) =>
    wrapSvg(
      "แผนภาพแผ่นไม้ยื่นพ้นขอบโต๊ะ",
      BG +
        `<rect x="44" y="96" width="160" height="52" fill="#cbd5e1" stroke="#475569" stroke-width="2.2"/>` +
        `<rect x="78" y="82" width="212" height="14" rx="3" fill="#fde68a" stroke="#b45309" stroke-width="2"/>` +
        `<circle cx="204" cy="96" r="5" fill="#e11d48"/>` +
        arrow(182, 96, 182, 134, "#e11d48", 2.2) +
        txt(166, 126, v.weights[0] ? `${v.weights[0]} N` : "W", "#e11d48", 11, 700) +
        arrow(284, 96, 284, 134, "#4f46e5", 2.2) +
        txt(296, 126, v.weights[1] ? `${v.weights[1]} N` : "w", "#4f46e5", 11, 700, "start") +
        `<line x1="204" y1="68" x2="290" y2="68" stroke="#0284c7" stroke-dasharray="4,2" stroke-width="1.6"/>` +
        txt(247, 60, "x = ?", "#0284c7", 12, 700)
    ),

  wheelCurb: (v) =>
    wrapSvg(
      "แผนภาพแรงผลักล้อขึ้นขอบขั้นบันได",
      BG +
        `<line x1="42" y1="142" x2="216" y2="142" stroke="#334155" stroke-width="3.2"/>` +
        `<rect x="216" y="112" width="122" height="30" fill="#cbd5e1" stroke="#334155" stroke-width="2.2"/>` +
        `<circle cx="172" cy="98" r="44" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.6"/>` +
        `<circle cx="172" cy="98" r="4" fill="#312e81"/>` +
        arrow(172, 98, 256, 98, "#4f46e5", 2.5) +
        txt(268, 102, "F = ?", "#4f46e5", 12, 700, "start") +
        arrow(172, 98, 172, 140, "#e11d48", 2.2) +
        txt(154, 130, v.weights[0] ? `${v.weights[0]} N` : "mg", "#e11d48", 11, 700) +
        txt(194, 86, v.radii[0] ? `R=${v.radii[0]}` : "R", "#312e81", 11, 700) +
        txt(232, 131, v.heights[0] ? `h=${v.heights[0]}` : "h", "#475569", 11, 700)
    ),

  // ---------------- CHAPTER 5: WORK & ENERGY ----------------
  workZeroPerp: (v) => {
    const m = v.massList[0] ? `${v.massList[0]} kg` : "m";
    const s = v.lengths[0] ? `s = ${v.lengths[0]} m` : "s";
    return wrapSvg(
      "แผนภาพงานเป็นศูนย์เมื่อแรงตั้งฉากกับการกระจัด",
      BG +
        `<line x1="42" y1="128" x2="338" y2="128" stroke="#334155" stroke-width="3.2"/>` +
        `<rect x="92" y="88" width="56" height="40" rx="5" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(120, 112, m, "#312e81", 12, 700) +
        arrow(120, 88, 120, 36, "#4f46e5", 2.5) +
        txt(136, 48, "F (90°)", "#4f46e5", 12, 700, "start") +
        arrow(148, 108, 256, 108, "#0284c7", 2.4) +
        txt(206, 98, `${s}, v คงที่`, "#0284c7", 11.5, 700) +
        `<rect x="120" y="96" width="12" height="12" fill="none" stroke="#475569" stroke-width="1.5"/>` +
        pill(264, 52, "F ⊥ s → W = 0", "#fef3c7", "#d97706", "#92400e")
    );
  },

  workPullAngled: (v, withFriction = false) => {
    const theta = v.angles[0] ? `${v.angles[0]}°` : "θ";
    const f = v.forces[0] ? `${v.forces[0]} N` : "F";
    const s = v.lengths[0] ? `s = ${v.lengths[0]} m` : "s";
    return wrapSvg(
      "แผนภาพงานจากแรงทำมุมกับแนวการเคลื่อนที่",
      BG +
        `<line x1="40" y1="132" x2="340" y2="132" stroke="#334155" stroke-width="3.2"/>` +
        `<rect x="86" y="92" width="58" height="40" rx="5" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(115, 116, v.massList[0] ? `${v.massList[0]} kg` : "m", "#312e81", 12, 700) +
        `<line x1="144" y1="102" x2="218" y2="102" stroke="#94a3b8" stroke-dasharray="3,2" stroke-width="1.4"/>` +
        arrow(144, 102, 214, 58, "#4f46e5", 2.6) +
        `<path d="M 180 102 A 36 36 0 0 0 174 83" fill="none" stroke="#d97706" stroke-width="1.8"/>` +
        txt(192, 95, theta, "#b45309", 11.5, 700) +
        pill(232, 48, f, "#eef2ff", "#6366f1", "#3730a3") +
        (withFriction
          ? arrow(86, 122, 46, 122, "#e11d48", 2.2) + txt(60, 112, "f", "#e11d48", 12, 700)
          : "") +
        arrow(115, 148, 286, 148, "#0284c7", 2) +
        txt(200, 163, s, "#0284c7", 12, 700)
    );
  },

  workHorizontal: (v, isFriction = false) => {
    const m = v.massList[0] ? `${v.massList[0]} kg` : "m";
    const f = v.forces[0] ? `${v.forces[0]} N` : "F";
    const s = v.lengths[0] ? `s = ${v.lengths[0]} m` : "s";
    return wrapSvg(
      "แผนภาพงานและการเคลื่อนที่ในแนวระดับ",
      BG +
        `<line x1="40" y1="126" x2="340" y2="126" stroke="#334155" stroke-width="3.2"/>` +
        `<rect x="88" y="84" width="60" height="42" rx="5" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(118, 109, m, "#312e81", 12, 700) +
        arrow(148, 104, 224, 104, "#4f46e5", 2.6) +
        txt(186, 92, isFriction ? "v" : f, "#4f46e5", 12, 700) +
        (isFriction
          ? arrow(88, 116, 44, 116, "#e11d48", 2.3) + txt(62, 104, "f", "#e11d48", 12, 700)
          : "") +
        arrow(118, 144, 276, 144, "#0284c7", 2) +
        txt(196, 160, s, "#0284c7", 12, 700)
    );
  },

  workIncline: (v) => {
    const theta = v.angles[0] ? `${v.angles[0]}°` : "θ";
    const m = v.massList[0] ? `${v.massList[0]} kg` : "m";
    return wrapSvg(
      "แผนภาพงานและพลังงานบนพื้นเอียง",
      BG +
        `<polygon points="56,148 310,148 310,50" fill="#e2e8f0" stroke="#475569" stroke-width="2.2"/>` +
        txt(116, 142, theta, "#b45309", 12, 700) +
        `<g transform="translate(186,96) rotate(-21.5)">` +
        `<rect x="-24" y="-26" width="48" height="26" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(0, -9, m, "#312e81", 11.5, 700) +
        arrow(24, -13, 82, -13, "#4f46e5", 2.4) +
        txt(68, -22, "F / s", "#4f46e5", 11.5, 700) +
        `</g>` +
        `<line x1="324" y1="50" x2="324" y2="148" stroke="#0284c7" stroke-dasharray="3,2" stroke-width="1.5"/>` +
        txt(342, 102, v.heights[0] ? `h=${v.heights[0]}` : "h", "#0284c7", 11, 700)
    );
  },

  verticalLift: (v) => {
    const m = v.massList[0] ? `${v.massList[0]} kg` : "m";
    const h = v.heights[0] || v.lengths[0];
    const hLabel = h ? `h = ${h} m` : "h";
    const isFreeFall = /ปล่อย|ตก|โยน|ยิงลูกบอลขึ้น/.test(v.promptPlain);
    return wrapSvg(
      isFreeFall ? "แผนภาพการอนุรักษ์พลังงานกลในแนวดิ่ง" : "แผนภาพการยกวัตถุในแนวดิ่ง",
      BG +
        `<line x1="88" y1="146" x2="292" y2="146" stroke="#64748b" stroke-width="2.2"/>` +
        `<circle cx="190" cy="48" r="16" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.2"/>` +
        txt(190, 52, m, "#312e81", 11, 700) +
        (isFreeFall
          ? arrow(190, 66, 190, 118, "#0284c7", 2.2) + txt(218, 96, "v = ?", "#0284c7", 12, 700, "start")
          : arrow(190, 32, 190, 12, "#4f46e5", 2.4) + txt(208, 24, "F / T", "#4f46e5", 11, 700, "start")) +
        `<line x1="126" y1="48" x2="126" y2="146" stroke="#e11d48" stroke-dasharray="3,2" stroke-width="1.6"/>` +
        txt(96, 100, hLabel, "#e11d48", 12, 700)
    );
  },

  springBlock: (v) => {
    const k = v.springK ? `k=${v.springK}` : "k";
    const m = v.massList[0] ? `${v.massList[0]} kg` : "m";
    if (/สปริงดีดวัตถุขึ้นพื้นเอียง/.test(v.topicLabel || v.promptPlain)) {
      return wrapSvg(
        "แผนภาพสปริงดีดวัตถุขึ้นพื้นเอียงลื่น",
        BG +
          `<polygon points="56,148 310,148 310,50" fill="#e2e8f0" stroke="#475569" stroke-width="2.2"/>` +
          txt(116, 142, v.angles[0] ? `${v.angles[0]}°` : "θ", "#b45309", 11.5, 700) +
          `<g transform="translate(132,118) rotate(-21.5)">` +
          `<polyline points="-44,-10 -34,-10 -28,-18 -20,-2 -12,-18 -4,-2 4,-10 12,-10" fill="none" stroke="#0284c7" stroke-width="2.2"/>` +
          `<rect x="12" y="-22" width="36" height="22" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
          txt(30, -7, m, "#312e81", 10.5, 700) +
          arrow(52, -12, 92, -12, "#4f46e5", 2.2) +
          `</g>` +
          txt(94, 96, k, "#0284c7", 11, 700) +
          txt(332, 98, "h = ?", "#e11d48", 11.5, 700)
      );
    }
    if (/แนวดิ่ง/.test(v.promptPlain)) {
      return wrapSvg(
        "แผนภาพมวลตกกระแทกสปริงในแนวดิ่ง",
        BG +
          `<line x1="104" y1="152" x2="276" y2="152" stroke="#334155" stroke-width="3.2"/>` +
          `<polyline points="190,152 174,142 206,132 174,122 206,112 174,102 190,94" fill="none" stroke="#0284c7" stroke-width="2.4"/>` +
          `<line x1="168" y1="94" x2="212" y2="94" stroke="#475569" stroke-width="3"/>` +
          `<rect x="168" y="26" width="44" height="28" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
          txt(190, 44, m, "#312e81", 11.5, 700) +
          arrow(190, 56, 190, 86, "#e11d48", 2.2) +
          txt(234, 74, v.heights[0] ? `h=${v.heights[0]} m` : "h", "#475569", 11.5, 700) +
          txt(238, 126, `${k}, x`, "#0284c7", 11.5, 700)
      );
    }
    return wrapSvg(
      "แผนภาพพลังงานศักย์ยืดหยุ่นของสปริง",
      BG +
        `<line x1="50" y1="34" x2="50" y2="136" stroke="#334155" stroke-width="4.5"/>` +
        `<line x1="50" y1="136" x2="334" y2="136" stroke="#334155" stroke-width="3.2"/>` +
        `<polyline points="50,112 72,112 82,96 96,128 110,96 124,128 138,96 152,128 162,112 186,112" fill="none" stroke="#0284c7" stroke-width="2.4"/>` +
        `<rect x="186" y="88" width="54" height="48" rx="5" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(213, 117, m, "#312e81", 12, 700) +
        txt(116, 82, k, "#0284c7", 12, 700) +
        arrow(240, 112, 304, 112, "#4f46e5", 2.4) +
        txt(272, 102, "x, v", "#4f46e5", 12, 700)
    );
  },

  curvedRampTrack: (v) =>
    wrapSvg(
      "แผนภาพรางโค้งลื่นและพื้นราบอนุรักษ์พลังงานกล",
      BG +
        `<path d="M 54 34 Q 98 138 186 138 L 332 138" fill="none" stroke="#334155" stroke-width="3.5"/>` +
        `<circle cx="64" cy="44" r="11" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.2"/>` +
        txt(64, 24, v.massList[0] ? `${v.massList[0]} kg` : "m", "#312e81", 11.5, 700) +
        `<line x1="36" y1="44" x2="36" y2="138" stroke="#0284c7" stroke-dasharray="3,2" stroke-width="1.6"/>` +
        txt(24, 94, v.heights[0] ? `${v.heights[0]}m` : "h", "#0284c7", 11.5, 700) +
        `<circle cx="206" cy="127" r="11" fill="#dcfce7" stroke="#059669" stroke-width="2.2"/>` +
        arrow(218, 127, 274, 127, "#4f46e5", 2.4) +
        txt(248, 117, "v", "#4f46e5", 12, 700) +
        arrow(270, 152, 320, 152, "#d97706", 1.8) +
        txt(295, 164, v.mu ? `μ=${v.mu}` : "s, f", "#b45309", 11, 700)
    ),

  pendulumSwing: (v) =>
    wrapSvg(
      "แผนภาพลูกตุ้มแกว่งอนุรักษ์พลังงานกล",
      BG +
        `<line x1="114" y1="22" x2="266" y2="22" stroke="#334155" stroke-width="4"/>` +
        `<line x1="190" y1="22" x2="190" y2="134" stroke="#94a3b8" stroke-dasharray="4,3" stroke-width="1.6"/>` +
        `<line x1="190" y1="22" x2="296" y2="38" stroke="#64748b" stroke-width="2.2"/>` +
        `<path d="M 190 134 A 112 112 0 0 0 296 38" fill="none" stroke="#cbd5e1" stroke-dasharray="4,3" stroke-width="1.8"/>` +
        `<circle cx="296" cy="38" r="11" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(316, 42, "m", "#312e81", 12, 700, "start") +
        `<circle cx="190" cy="134" r="11" fill="#dcfce7" stroke="#059669" stroke-width="2"/>` +
        arrow(178, 134, 130, 134, "#4f46e5", 2.4) +
        txt(148, 124, "v = ?", "#4f46e5", 12, 700) +
        txt(246, 19, v.lengths[0] ? `L=${v.lengths[0]} m` : "L", "#475569", 11, 700)
    ),

  bulletThroughBlock: (v) => {
    const u = v.speeds[0] ? `${v.speeds[0]} m/s` : "u";
    const vOut = v.speeds[1] ? `${v.speeds[1]} m/s` : "v";
    return wrapSvg(
      "แผนภาพกระสุนพุ่งทะลุผ่านแผ่นไม้",
      BG +
        `<rect x="166" y="34" width="48" height="108" rx="4" fill="#fde68a" stroke="#b45309" stroke-width="2.2"/>` +
        txt(190, 24, "แผ่นไม้ / แท่งไม้", "#92400e", 11.5, 700) +
        `<circle cx="66" cy="88" r="6" fill="#4f46e5"/>` +
        arrow(74, 88, 158, 88, "#4f46e5", 2.4) +
        pill(112, 68, u, "#eef2ff", "#6366f1", "#3730a3") +
        `<circle cx="226" cy="88" r="6" fill="#e11d48"/>` +
        arrow(234, 88, 320, 88, "#e11d48", 2.4) +
        pill(282, 68, vOut, "#fff1f2", "#f43f5e", "#9f1239")
    );
  },

  // ---------------- CHAPTER 6: MOMENTUM & COLLISIONS ----------------
  collision1D: (v, stickTogether = false) => {
    const m1 = v.massList[0] ? `${v.massList[0]} kg` : "m₁";
    const m2 = v.massList[1] ? `${v.massList[1]} kg` : "m₂";
    const isRest = /อยู่นิ่ง|หยุดนิ่ง/.test(v.promptPlain);
    const isOpposite = /สวนทาง|เข้าหากัน/.test(v.promptPlain);
    const u1 = v.speeds[0] ? `${v.speeds[0]} m/s` : "u₁";
    const u2 = isRest ? "u₂=0" : v.speeds[1] ? `${v.speeds[1]} m/s` : "u₂";

    return wrapSvg(
      stickTogether ? "แผนภาพการชนแล้วเคลื่อนที่ติดกัน" : "แผนภาพการชนใน 1 มิติ",
      BG +
        `<line x1="36" y1="132" x2="344" y2="132" stroke="#334155" stroke-width="3.2"/>` +
        `<circle cx="84" cy="110" r="18" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.2"/>` +
        txt(84, 114, m1, "#312e81", 10.5, 700) +
        arrow(104, 110, 152, 110, "#4f46e5", 2.5) +
        txt(128, 98, u1, "#4f46e5", 11.5, 700) +
        (isRest
          ? `<circle cx="240" cy="108" r="20" fill="#dcfce7" stroke="#059669" stroke-width="2.2"/>` +
            txt(240, 112, m2, "#065f46", 10.5, 700) +
            txt(240, 80, "หยุดนิ่ง (u₂=0)", "#059669", 11, 700)
          : isOpposite
            ? `<circle cx="284" cy="108" r="20" fill="#dcfce7" stroke="#059669" stroke-width="2.2"/>` +
              txt(284, 112, m2, "#065f46", 10.5, 700) +
              arrow(262, 110, 212, 110, "#e11d48", 2.5) +
              txt(238, 98, u2, "#e11d48", 11.5, 700)
            : `<circle cx="212" cy="108" r="20" fill="#dcfce7" stroke="#059669" stroke-width="2.2"/>` +
              txt(212, 112, m2, "#065f46", 10.5, 700) +
              arrow(234, 110, 282, 110, "#059669", 2.4) +
              txt(258, 98, u2, "#059669", 11.5, 700)) +
        pill(190, 38, stickTogether ? "หลังชน: ติดกันไป (m₁+m₂) v" : "หลังชน: แยกกัน (v₁, v₂)", "#ffffff", "#cbd5e1", "#e11d48") +
        arrow(132, 54, 248, 54, "#e11d48", 2)
    );
  },

  recoilExplosion: (v) => {
    const m1 = v.massList[0] ? `${v.massList[0]} kg` : "m₁";
    const m2 = v.massList[1] ? `${v.massList[1]} kg` : "m₂";
    return wrapSvg(
      "แผนภาพการดีดตัวแยกจากกันและอนุรักษ์โมเมนตัม",
      BG +
        `<line x1="36" y1="132" x2="344" y2="132" stroke="#334155" stroke-width="3.2"/>` +
        `<rect x="110" y="96" width="52" height="34" rx="5" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.2"/>` +
        txt(136, 117, m1, "#312e81", 11, 700) +
        arrow(110, 113, 52, 113, "#e11d48", 2.5) +
        txt(78, 101, "v₁", "#e11d48", 12, 700) +
        `<rect x="218" y="96" width="52" height="34" rx="5" fill="#dcfce7" stroke="#059669" stroke-width="2.2"/>` +
        txt(244, 117, m2, "#065f46", 11, 700) +
        arrow(270, 113, 328, 113, "#4f46e5", 2.5) +
        txt(302, 101, "v₂", "#4f46e5", 12, 700) +
        pill(190, 42, "Σp ก่อน = Σp หลัง = 0", "#ffffff", "#cbd5e1", "#475569")
    );
  },

  ballisticPendulum: (v) => {
    const m1 = v.massList[0] ? `${v.massList[0]} kg` : "m";
    const m2 = v.massList[1] ? `${v.massList[1]} kg` : "M";
    return wrapSvg(
      "แผนภาพลูกตุ้มขีปนาวุธและการแกว่งขึ้นสูง h",
      BG +
        `<line x1="140" y1="18" x2="298" y2="18" stroke="#334155" stroke-width="4"/>` +
        `<line x1="208" y1="18" x2="208" y2="108" stroke="#64748b" stroke-width="2.2"/>` +
        `<rect x="184" y="108" width="48" height="30" rx="4" fill="#fde68a" stroke="#b45309" stroke-width="2.2"/>` +
        txt(208, 127, m2, "#78350f", 11.5, 700) +
        `<circle cx="72" cy="123" r="6.5" fill="#4f46e5"/>` +
        arrow(82, 123, 158, 123, "#4f46e5", 2.5) +
        txt(116, 110, `${m1}, u`, "#4f46e5", 11.5, 700) +
        `<line x1="208" y1="18" x2="282" y2="82" stroke="#94a3b8" stroke-dasharray="4,2" stroke-width="1.8"/>` +
        `<rect x="266" y="80" width="38" height="24" rx="4" fill="#fef3c7" stroke="#d97706" stroke-dasharray="3,2" stroke-width="1.8" transform="rotate(-38 285 92)"/>` +
        `<line x1="308" y1="94" x2="308" y2="123" stroke="#e11d48" stroke-dasharray="3,2" stroke-width="1.6"/>` +
        txt(324, 112, v.heights[0] ? `h=${v.heights[0]}` : "h", "#e11d48", 12, 700)
    );
  },

  collisionRoughFloor: (v) => {
    const hasRamp = /รางโค้ง/.test(v.promptPlain);
    const hasSpring = /สปริง/.test(v.promptPlain);
    if (hasRamp && hasSpring) {
      return wrapSvg(
        "แผนภาพรางโค้งลื่น ชนติดกัน แล้วอัดสปริง",
        BG +
          `<path d="M 46 32 Q 74 134 142 134 L 326 134" fill="none" stroke="#334155" stroke-width="3.2"/>` +
          `<circle cx="54" cy="42" r="9" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
          txt(30, 86, v.heights[0] ? `${v.heights[0]}m` : "h", "#0284c7", 11, 700) +
          `<rect x="164" y="112" width="34" height="22" rx="3" fill="#dcfce7" stroke="#059669" stroke-width="2"/>` +
          txt(181, 127, "B", "#065f46", 11, 700) +
          arrow(124, 122, 160, 122, "#4f46e5", 2.2) +
          `<polyline points="244,124 256,124 264,114 274,132 284,114 294,132 304,124 322,124" fill="none" stroke="#0284c7" stroke-width="2.2"/>` +
          `<line x1="322" y1="100" x2="322" y2="134" stroke="#334155" stroke-width="4"/>` +
          txt(284, 102, v.springK ? `k=${v.springK}` : "k, x", "#0284c7", 11, 700)
      );
    }
    const m1 = v.massList[0] ? `${v.massList[0]} kg` : "m₁";
    const m2 = v.massList[1] ? `${v.massList[1]} kg` : "m₂";
    return wrapSvg(
      "แผนภาพการชนแล้วไถลบนพื้นฝืด",
      BG +
        `<line x1="36" y1="128" x2="344" y2="128" stroke="#334155" stroke-width="3.2"/>` +
        `<rect x="58" y="96" width="38" height="32" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        txt(77, 116, m1, "#312e81", 10.5, 700) +
        arrow(98, 112, 142, 112, "#4f46e5", 2.4) +
        txt(120, 100, "u", "#4f46e5", 11.5, 700) +
        `<rect x="148" y="96" width="42" height="32" rx="4" fill="#dcfce7" stroke="#059669" stroke-width="2"/>` +
        txt(169, 116, m2, "#065f46", 10.5, 700) +
        arrow(194, 112, 272, 112, "#e11d48", 2.2) +
        txt(234, 100, "ไถลบนพื้นฝืด", "#d97706", 11, 700) +
        `<rect x="276" y="96" width="54" height="32" rx="4" fill="none" stroke="#94a3b8" stroke-dasharray="3,2" stroke-width="1.8"/>` +
        txt(303, 116, "หยุด (v=0)", "#64748b", 10, 600) +
        txt(234, 152, v.mu ? `μ = ${v.mu}, s = ?` : "f, s = ?", "#b45309", 11.5, 700)
    );
  },

  collision2D: (v) => {
    const isPerp = /ตั้งฉาก|มุมฉาก|ทิศตะวันออก.*เหนือ/.test(v.promptPlain);
    if (isPerp) {
      return wrapSvg(
        "แผนภาพการชนใน 2 มิติตั้งฉากกัน (มุมฉาก)",
        BG +
          arrow(86, 128, 178, 128, "#4f46e5", 2.5) +
          txt(130, 146, "p₁ (ทิศ X)", "#4f46e5", 11.5, 700) +
          arrow(182, 128, 182, 42, "#059669", 2.5) +
          txt(222, 92, "p₂ (ทิศ Y)", "#059669", 11.5, 700) +
          `<rect x="170" y="116" width="12" height="12" fill="none" stroke="#475569" stroke-width="1.5"/>` +
          arrow(86, 128, 180, 44, "#e11d48", 2.5) +
          txt(116, 72, "p รวม", "#e11d48", 12, 700)
      );
    }
    return wrapSvg(
      "แผนภาพการชนใน 2 มิติ",
      BG +
        `<line x1="46" y1="88" x2="334" y2="88" stroke="#94a3b8" stroke-dasharray="4,3" stroke-width="1.5"/>` +
        `<circle cx="88" cy="88" r="12" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        arrow(102, 88, 156, 88, "#4f46e5", 2.4) +
        txt(128, 76, "u₁", "#4f46e5", 12, 700) +
        `<circle cx="176" cy="88" r="12" fill="#cbd5e1" stroke="#475569" stroke-dasharray="3,2" stroke-width="1.8"/>` +
        arrow(186, 82, 276, 38, "#059669", 2.4) +
        txt(292, 42, "v₁", "#059669", 12, 700) +
        arrow(186, 94, 276, 138, "#e11d48", 2.4) +
        txt(292, 142, "v₂", "#e11d48", 12, 700) +
        txt(224, 76, "θ₁", "#059669", 11, 700) +
        txt(224, 108, "θ₂", "#e11d48", 11, 700)
    );
  },

  wallRebound: (v) => {
    const isFloorDrop = /ตกกระทบพื้น/.test(v.promptPlain);
    if (isFloorDrop) {
      return wrapSvg(
        "แผนภาพวัตถุตกกระทบพื้นแล้วสะท้อนกลับ",
        BG +
          `<line x1="56" y1="142" x2="324" y2="142" stroke="#334155" stroke-width="3.5"/>` +
          `<circle cx="152" cy="48" r="12" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
          arrow(152, 62, 152, 134, "#4f46e5", 2.5) +
          txt(122, 98, v.speeds[0] ? `u=${v.speeds[0]}` : "u (ลง)", "#4f46e5", 11.5, 700) +
          `<circle cx="228" cy="64" r="12" fill="#fee2e2" stroke="#e11d48" stroke-width="2"/>` +
          arrow(228, 138, 228, 78, "#e11d48", 2.5) +
          txt(264, 108, v.speeds[1] ? `v=${v.speeds[1]}` : "v (ขึ้น)", "#e11d48", 11.5, 700)
      );
    }
    const isAngled = v.angles.length > 0;
    return wrapSvg(
      "แผนภาพการชนกำแพงและสะท้อนกลับ",
      BG +
        `<rect x="282" y="24" width="20" height="126" fill="#cbd5e1" stroke="#334155" stroke-width="2.2"/>` +
        `<line x1="126" y1="88" x2="282" y2="88" stroke="#94a3b8" stroke-dasharray="4,3" stroke-width="1.4"/>` +
        `<circle cx="136" cy="56" r="12" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        arrow(150, 60, 278, 86, "#4f46e5", 2.5) +
        txt(206, 56, v.speeds[0] ? `u=${v.speeds[0]} m/s` : "u", "#4f46e5", 11.5, 700) +
        arrow(278, 90, 150, 122, "#e11d48", 2.5) +
        txt(206, 128, v.speeds[1] ? `v=${v.speeds[1]} m/s` : "v", "#e11d48", 11.5, 700) +
        (isAngled ? txt(250, 82, `${v.angles[0]}°`, "#b45309", 10.5, 700) : "")
    );
  },

  // ---------------- CHAPTER 7: PROJECTILE & CIRCULAR ----------------
  projectileHorizontal: (v) => {
    const showImpactVec = /กระทบพื้น|อัตราเร็วลัพธ์|ความเร็วขณะกระทบพื้น/.test(
      `${v.topicLabel || ""} ${v.promptPlain}`
    );
    const ux = v.speeds[0] ? `uₓ=${v.speeds[0]} m/s` : "uₓ";
    const h = v.heights[0] ? `h=${v.heights[0]} m` : "h";

    return wrapSvg(
      showImpactVec
        ? "แผนภาพองค์ประกอบความเร็วขณะกระทบพื้น"
        : "แผนภาพการเคลื่อนที่แบบโพรเจกไทล์แนวระดับ",
      BG +
        `<rect x="34" y="48" width="68" height="100" fill="#cbd5e1" stroke="#475569" stroke-width="2.2"/>` +
        `<line x1="102" y1="148" x2="346" y2="148" stroke="#334155" stroke-width="3.2"/>` +
        `<circle cx="102" cy="40" r="7" fill="#4f46e5"/>` +
        arrow(110, 40, 182, 40, "#4f46e5", 2.5) +
        txt(148, 30, ux, "#4f46e5", 11.5, 700) +
        `<path d="M 102 40 Q 226 42 292 146" fill="none" stroke="#0284c7" stroke-dasharray="5,3" stroke-width="2.2"/>` +
        txt(68, 102, h, "#e11d48", 12, 700) +
        (showImpactVec
          ? arrow(292, 114, 338, 114, "#4f46e5", 2) +
            txt(348, 118, "vₓ", "#4f46e5", 11, 700, "start") +
            arrow(292, 114, 292, 152, "#e11d48", 2) +
            txt(274, 138, "vᵧ", "#e11d48", 11, 700) +
            arrow(292, 114, 334, 148, "#059669", 2.5) +
            txt(340, 144, "v", "#059669", 12, 700, "start")
          : arrow(196, 160, 292, 160, "#059669", 1.8) +
            arrow(196, 160, 102, 160, "#059669", 1.8) +
            txt(196, 171, "sₓ", "#059669", 12, 700))
    );
  },

  projectileFromBuilding: (v) => {
    const u = v.speeds[0] ? `${v.speeds[0]} m/s` : "u";
    const theta = v.angles[0] ? `${v.angles[0]}°` : "θ";
    const h = v.heights[0] ? `${v.heights[0]} m` : "h";
    return wrapSvg(
      "แผนภาพโพรเจกไทล์ยิงทำมุมจากยอดตึก",
      BG +
        `<rect x="34" y="84" width="66" height="66" fill="#cbd5e1" stroke="#475569" stroke-width="2.2"/>` +
        `<line x1="100" y1="150" x2="346" y2="150" stroke="#334155" stroke-width="3.2"/>` +
        `<line x1="100" y1="84" x2="176" y2="84" stroke="#94a3b8" stroke-dasharray="3,2" stroke-width="1.3"/>` +
        `<path d="M 100 84 Q 196 14 298 150" fill="none" stroke="#0284c7" stroke-dasharray="5,3" stroke-width="2.2"/>` +
        arrow(100, 84, 154, 42, "#4f46e5", 2.5) +
        txt(116, 52, u, "#4f46e5", 11.5, 700) +
        txt(144, 78, theta, "#b45309", 11, 700) +
        txt(66, 120, h, "#e11d48", 12, 700) +
        `<line x1="200" y1="49" x2="200" y2="150" stroke="#e11d48" stroke-dasharray="3,2" stroke-width="1.4"/>` +
        txt(222, 108, "H", "#e11d48", 11.5, 700)
    );
  },

  projectileAngled: (v) => {
    const isComplement = /คู่เติมเต็ม/.test(v.promptPlain);
    if (isComplement) {
      return wrapSvg(
        "แผนภาพมุมคู่เติมเต็ม 30° และ 60° ตกระยะ R เท่ากัน",
        BG +
          `<line x1="36" y1="144" x2="344" y2="144" stroke="#334155" stroke-width="3.2"/>` +
          `<path d="M 60 144 Q 190 12 320 144" fill="none" stroke="#4f46e5" stroke-dasharray="4,3" stroke-width="2.2"/>` +
          `<path d="M 60 144 Q 190 76 320 144" fill="none" stroke="#0284c7" stroke-dasharray="4,3" stroke-width="2.2"/>` +
          txt(190, 42, "60°", "#4f46e5", 12, 700) +
          txt(190, 102, "30°", "#0284c7", 12, 700) +
          txt(190, 162, "ตกไกลเท่ากัน (R₃₀ = R₆₀)", "#059669", 11.5, 700)
      );
    }
    const u = v.speeds[0] ? `${v.speeds[0]} m/s` : "u";
    const theta = v.angles[0] ? `${v.angles[0]}°` : "θ";
    return wrapSvg(
      "แผนภาพการเคลื่อนที่แบบโพรเจกไทล์ยิงทำมุมจากพื้น",
      BG +
        `<line x1="36" y1="142" x2="344" y2="142" stroke="#334155" stroke-width="3.2"/>` +
        `<path d="M 64 142 Q 190 14 316 142" fill="none" stroke="#0284c7" stroke-dasharray="5,3" stroke-width="2.4"/>` +
        arrow(64, 142, 122, 86, "#4f46e5", 2.6) +
        txt(82, 100, u, "#4f46e5", 11.5, 700) +
        txt(116, 134, theta, "#b45309", 11.5, 700) +
        `<line x1="190" y1="78" x2="190" y2="142" stroke="#e11d48" stroke-dasharray="3,2" stroke-width="1.6"/>` +
        txt(214, 114, "Hₘₐₓ", "#e11d48", 11.5, 700) +
        txt(190, 162, "R", "#059669", 12.5, 700)
    );
  },

  projectileWall: (v) => {
    const u = v.speeds[0] ? `${v.speeds[0]} m/s` : "u";
    const theta = v.angles[0] ? `${v.angles[0]}°` : "θ";
    return wrapSvg(
      "แผนภาพโพรเจกไทล์ยิงข้ามสิ่งกีดขวาง",
      BG +
        `<line x1="36" y1="144" x2="344" y2="144" stroke="#334155" stroke-width="3.2"/>` +
        `<rect x="210" y="88" width="20" height="56" fill="#94a3b8" stroke="#334155" stroke-width="2"/>` +
        `<path d="M 60 144 Q 178 14 300 144" fill="none" stroke="#0284c7" stroke-dasharray="5,3" stroke-width="2.4"/>` +
        arrow(60, 144, 112, 92, "#4f46e5", 2.4) +
        txt(74, 108, `${u}, ${theta}`, "#4f46e5", 11, 700) +
        txt(244, 118, v.heights[0] ? `h=${v.heights[0]}m` : "h", "#475569", 11, 700) +
        txt(140, 162, v.lengths[0] ? `x=${v.lengths[0]}m` : "x", "#059669", 11, 700)
    );
  },

  circularHorizontal: (v) => {
    const r = v.radii[0] ? `r=${v.radii[0]} m` : "r";
    const isTurntable = /จานหมุน|เหรียญ/.test(v.promptPlain);
    if (isTurntable) {
      return wrapSvg(
        "แผนภาพเหรียญบนจานหมุนด้วยความเร็วเชิงมุม ω",
        BG +
          `<ellipse cx="190" cy="96" rx="112" ry="38" fill="#e2e8f0" stroke="#475569" stroke-width="2.2"/>` +
          `<line x1="190" y1="30" x2="190" y2="148" stroke="#334155" stroke-dasharray="4,3" stroke-width="1.8"/>` +
          `<line x1="190" y1="96" x2="262" y2="96" stroke="#64748b" stroke-width="2"/>` +
          `<circle cx="262" cy="96" r="9" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>` +
          arrow(262, 96, 214, 96, "#e11d48", 2.2) +
          txt(226, 86, "f_s = Fc", "#e11d48", 11, 700) +
          txt(232, 114, r, "#475569", 11, 700) +
          pill(190, 26, "ω (จานหมุน)", "#eef2ff", "#6366f1", "#3730a3")
      );
    }
    return wrapSvg(
      "แผนภาพการเคลื่อนที่แบบวงกลมในแนวระดับ",
      BG +
        `<ellipse cx="190" cy="94" rx="104" ry="36" fill="none" stroke="#0284c7" stroke-dasharray="5,3" stroke-width="2.2"/>` +
        `<circle cx="190" cy="94" r="5" fill="#334155"/>` +
        `<line x1="190" y1="94" x2="294" y2="94" stroke="#64748b" stroke-width="2"/>` +
        txt(242, 85, r, "#475569", 11.5, 700) +
        `<circle cx="294" cy="94" r="10" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.2"/>` +
        arrow(294, 94, 234, 94, "#e11d48", 2.4) +
        txt(246, 114, "Fc, ac", "#e11d48", 11.5, 700) +
        arrow(294, 94, 294, 42, "#4f46e5", 2.4) +
        txt(310, 56, v.speeds[0] ? `v=${v.speeds[0]}` : "v", "#4f46e5", 11.5, 700, "start")
    );
  },

  bankedCurve: (v) => {
    const theta = v.angles[0] ? `${v.angles[0]}°` : "θ";
    const r = v.radii[0] ? `R=${v.radii[0]} m` : "R";
    return wrapSvg(
      "แผนภาพถนนโค้งยกเอียง",
      BG +
        `<line x1="48" y1="144" x2="332" y2="144" stroke="#94a3b8" stroke-dasharray="4,2" stroke-width="1.5"/>` +
        `<polygon points="62,144 312,144 312,68" fill="#e2e8f0" stroke="#475569" stroke-width="2.2"/>` +
        txt(128, 138, theta, "#b45309", 12, 700) +
        `<g transform="translate(212,99) rotate(-17)">` +
        `<rect x="-24" y="-22" width="48" height="22" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        arrow(0, -22, 0, -64, "#059669", 2.2) +
        txt(16, -56, "N", "#059669", 11.5, 700) +
        `</g>` +
        arrow(212, 99, 212, 152, "#e11d48", 2.2) +
        txt(226, 154, "mg", "#e11d48", 11.5, 700, "start") +
        arrow(212, 88, 146, 88, "#4f46e5", 2.4) +
        txt(154, 78, `Fc (${r})`, "#4f46e5", 11, 700)
    );
  },

  conicalPendulum: (v) => {
    const theta = v.angles[0] ? `${v.angles[0]}°` : "θ";
    const r = v.radii[0] ? `r=${v.radii[0]} m` : "r";
    return wrapSvg(
      "แผนภาพลูกตุ้มกรวย (Conical Pendulum)",
      BG +
        `<circle cx="190" cy="24" r="4.5" fill="#334155"/>` +
        `<line x1="190" y1="24" x2="190" y2="118" stroke="#94a3b8" stroke-dasharray="4,3" stroke-width="1.6"/>` +
        `<ellipse cx="190" cy="118" rx="68" ry="22" fill="none" stroke="#0284c7" stroke-dasharray="4,3" stroke-width="2"/>` +
        `<line x1="190" y1="24" x2="258" y2="118" stroke="#64748b" stroke-width="2.2"/>` +
        arrow(258, 118, 222, 68, "#4f46e5", 2.5) +
        txt(248, 70, "T", "#4f46e5", 12.5, 700, "start") +
        `<circle cx="258" cy="118" r="10" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>` +
        arrow(258, 128, 258, 162, "#e11d48", 2.2) +
        txt(272, 156, "mg", "#e11d48", 11.5, 700, "start") +
        txt(206, 58, theta, "#b45309", 11.5, 700) +
        txt(224, 112, r, "#475569", 11, 700)
    );
  },

  verticalCircle: (v) => {
    const r = v.radii[0] ? `R=${v.radii[0]} m` : "R";
    const isBottom = /จุดต่ำสุด/.test(`${v.topicLabel || ""} ${v.promptPlain}`);
    const isTop = /จุดสูงสุด|ตีลังกา/.test(`${v.topicLabel || ""} ${v.promptPlain}`);
    return wrapSvg(
      "แผนภาพการเคลื่อนที่เป็นวงกลมในแนวดิ่ง",
      BG +
        `<circle cx="190" cy="88" r="56" fill="none" stroke="#0284c7" stroke-dasharray="5,3" stroke-width="2.2"/>` +
        `<circle cx="190" cy="88" r="4" fill="#334155"/>` +
        `<line x1="190" y1="88" x2="140" y2="62" stroke="#94a3b8" stroke-width="1.5"/>` +
        txt(154, 86, r, "#475569", 11, 700) +
        // Top mass
        `<circle cx="190" cy="32" r="${isTop ? 10 : 7}" fill="${isTop ? "#fee2e2" : "#e0e7ff"}" stroke="${isTop ? "#e11d48" : "#4338ca"}" stroke-width="2"/>` +
        arrow(190, 42, 190, 70, "#e11d48", 2.2) +
        txt(210, 56, isTop ? "จุดสูงสุด: v_min" : "T+mg", "#e11d48", 11, 700, "start") +
        // Bottom mass
        `<circle cx="190" cy="144" r="${isBottom ? 10 : 7}" fill="${isBottom ? "#dcfce7" : "#e0e7ff"}" stroke="${isBottom ? "#059669" : "#4338ca"}" stroke-width="2"/>` +
        arrow(190, 134, 190, 102, "#4f46e5", 2.4) +
        txt(210, 124, isBottom ? `จุดต่ำสุด: T = ?` : "T", "#4f46e5", 11, 700, "start")
    );
  },

  satelliteOrbit: (v) => {
    const isKeplerRatio = /A.*B|4r|เคปเลอร์/.test(`${v.topicLabel || ""} ${v.promptPlain}`);
    if (isKeplerRatio) {
      return wrapSvg(
        "แผนภาพวงโคจรดาวเทียม 2 วง (กฎเคปเลอร์ T² ∝ r³)",
        BG +
          `<circle cx="190" cy="88" r="18" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>` +
          txt(190, 92, "โลก", "#1e3a8a", 10.5, 700) +
          `<circle cx="190" cy="88" r="38" fill="none" stroke="#4f46e5" stroke-dasharray="4,3" stroke-width="1.8"/>` +
          `<circle cx="190" cy="88" r="70" fill="none" stroke="#e11d48" stroke-dasharray="4,3" stroke-width="1.8"/>` +
          `<circle cx="228" cy="88" r="5" fill="#4f46e5"/>` +
          txt(244, 82, "A (r)", "#4f46e5", 11, 700, "start") +
          `<circle cx="260" cy="88" r="5.5" fill="#e11d48"/>` +
          txt(272, 96, "B (4r)", "#e11d48", 11, 700, "start")
      );
    }
    return wrapSvg(
      "แผนภาพดาวเทียมโคจรรอบดาวเคราะห์",
      BG +
        `<circle cx="190" cy="88" r="28" fill="#bfdbfe" stroke="#2563eb" stroke-width="2.2"/>` +
        txt(190, 92, "M", "#1e3a8a", 13, 700) +
        `<ellipse cx="190" cy="88" rx="108" ry="52" fill="none" stroke="#475569" stroke-dasharray="5,3" stroke-width="2"/>` +
        `<circle cx="298" cy="88" r="8" fill="#fde68a" stroke="#b45309" stroke-width="2"/>` +
        arrow(298, 88, 298, 42, "#4f46e5", 2.4) +
        txt(312, 52, "v", "#4f46e5", 12, 700, "start") +
        arrow(288, 88, 246, 88, "#e11d48", 2.2) +
        txt(266, 78, "Fg", "#e11d48", 11.5, 700)
    );
  },

  beltPulleys: (v) =>
    wrapSvg(
      "แผนภาพระบบมู่เล่ย์เชื่อมต่อด้วยสายพาน",
      BG +
        `<circle cx="114" cy="88" r="42" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.5"/>` +
        `<circle cx="272" cy="88" r="25" fill="#dcfce7" stroke="#059669" stroke-width="2.5"/>` +
        `<line x1="114" y1="46" x2="272" y2="63" stroke="#334155" stroke-width="2.4"/>` +
        `<line x1="114" y1="130" x2="272" y2="113" stroke="#334155" stroke-width="2.4"/>` +
        txt(114, 92, v.radii[0] ? `r₁=${v.radii[0]}` : "r₁, ω₁", "#312e81", 11, 700) +
        txt(272, 92, v.radii[1] ? `r₂=${v.radii[1]}` : "r₂, ω₂", "#065f46", 11, 700) +
        pill(193, 28, "v₁ = v₂ (ω₁r₁ = ω₂r₂)", "#ffffff", "#cbd5e1", "#334155")
    ),
};

export function getPhysicsProblemDiagram(chapterCode, problem) {
  const v = extractPhysicsValues(problem.promptHtml || "", problem.givenHtml || problem.givenRaw || "");
  const t = problem.topicLabel || "";
  const combined = `${t} ${v.promptPlain}`;

  if (chapterCode === "บทที่ 4") {
    if (/ศูนย์กลางมวล.*2 มิติ/.test(t)) return DIAGRAMS.com2d(v);
    if (/ศูนย์กลางมวล|ท่อนวัตถุต่อกัน/.test(t)) return DIAGRAMS.com1d(v);
    if (/สมดุลแรง 3 แรง/.test(t)) {
      return /เพดาน.*เชือกอีกเส้นในแนวระดับ/.test(v.promptPlain)
        ? DIAGRAMS.stringsAsymmetric(v)
        : DIAGRAMS.pullFromVerticalString(v);
    }
    if (/ทฤษฎีของลามี|เชือกตั้งฉาก|เชือกเอียง \+ เชือกแนวระดับ/.test(t))
      return DIAGRAMS.stringsAsymmetric(v);
    if (/เชือก 2 เส้นสมมาตร|แขวนอยู่ด้วยเชือก 2 เส้น/.test(combined))
      return DIAGRAMS.stringsSymmetric(v);
    if (/ต่อการเลื่อนที่ \(แนวดิ่ง\)|สายเคเบิลเส้นเดียว/.test(combined))
      return DIAGRAMS.hangingVertical(v);
    if (/พื้นเอียงคู่/.test(t)) return DIAGRAMS.doubleIncline(v);
    if (/ระบบรอกและแรงเสียดทาน/.test(t)) return DIAGRAMS.tablePulley(v);
    if (/พื้นเอียงฝืด/.test(t)) return DIAGRAMS.inclineEquilibrium(v, true);
    if (/พื้นเอียงลื่น|บนพื้นเอียง/.test(t) && !/เสถียรภาพ/.test(t))
      return DIAGRAMS.inclineEquilibrium(v, false);
    if (/คานบนเสารับ 2 ต้น/.test(t)) return DIAGRAMS.beamTwoSupports(v);
    if (/คานติดบานพับ|คานปั้นจั่น|ลวดสลิง/.test(t)) return DIAGRAMS.hingedBeamCable(v);
    if (/แรงคู่ควบ/.test(t)) return DIAGRAMS.forceCouple(v);
    if (/โมเมนต์ของแรง/.test(t)) return DIAGRAMS.singleMoment(v, /ทำมุม/.test(t));
    if (/คาน|จุดหมุนของคาน/.test(t)) return DIAGRAMS.seesawBeam(v);
    if (/บันไดพิงผนัง/.test(t)) return DIAGRAMS.ladderWall(v);
    if (/แผ่นไม้ยื่นขอบโต๊ะ/.test(t)) return DIAGRAMS.overhangPlank(v);
    if (/ขอบฟุตบาท|กลิ้งล้อ/.test(t)) return DIAGRAMS.wheelCurb(v);
    if (/เสถียรภาพ|ไถลก่อน|ล้มก่อน|ลูกบาศก์/.test(t)) return DIAGRAMS.toppleSlideBlock(v);
    return undefined;
  }

  if (chapterCode === "บทที่ 5") {
    if (/งานเป็นศูนย์|แรงตั้งฉาก/.test(t)) return DIAGRAMS.workZeroPerp(v);
    if (/ทะลุแผ่นไม้/.test(t)) return DIAGRAMS.bulletThroughBlock(v);
    if (/สปริง|ยืดหยุ่น/.test(t)) return DIAGRAMS.springBlock(v);
    if (/ลูกตุ้ม/.test(t)) return DIAGRAMS.pendulumSwing(v);
    if (/รางโค้ง|รถไฟเหาะ/.test(t)) return DIAGRAMS.curvedRampTrack(v);
    if (/พื้นเอียง/.test(combined)) return DIAGRAMS.workIncline(v);
    if (/ยกวัตถุ|ยกลิฟต์|โน้มถ่วง|สูบน้ำ|ตกอิสระ|ปั้นจั่น|ประสิทธิภาพและกำลังไฟฟ้า|อนุรักษ์พลังงานกล/.test(combined))
      return DIAGRAMS.verticalLift(v);
    if (/งานทำมุม|แรงทำมุม/.test(t)) return DIAGRAMS.workPullAngled(v, /แรงเสียดทาน/.test(combined));
    if (/งาน \(Work\)|แรงเสียดทาน|งานลัพธ์|งานเป็นลบ|ทฤษฎีบทงาน|หางาน|หาระยะทางจากงาน|หาขนาดของแรงจากงาน|กำลัง \(P = Fv\)/.test(t))
      return DIAGRAMS.workHorizontal(v, /แรงเสียดทาน|เป็นลบ|แรงต้าน/.test(combined));
    return undefined;
  }

  if (chapterCode === "บทที่ 6") {
    if (/ทะลุผ่าน/.test(t)) return DIAGRAMS.bulletThroughBlock(v);
    if (/ลูกตุ้มขีปนาวุธ/.test(t)) return DIAGRAMS.ballisticPendulum(v);
    if (/2 มิติ/.test(t)) return DIAGRAMS.collision2D(v);
    if (/กำแพง|สะท้อนกลับ|ตีสวนกลับ/.test(combined)) return DIAGRAMS.wallRebound(v);
    if (/ดีดตัว|ปืนใหญ่|นักสเก็ต|ระเบิด|รถเข็น/.test(t)) return DIAGRAMS.recoilExplosion(v);
    if (/พื้นฝืด|ไถล \+ ชน \+ สปริง/.test(t)) return DIAGRAMS.collisionRoughFloor(v);
    if (/ชนติดกัน|ฝัง|พลังงานจลน์ที่สูญเสียในการชน|ร้อยละพลังงานจลน์|ชนแล้วแยกจากกัน|การชน/.test(combined))
      return DIAGRAMS.collision1D(v, /ติดกัน|ฝัง|สูญเสียพลังงานจลน์ในการชน|ร้อยละพลังงานจลน์/.test(combined));
    return undefined;
  }

  if (chapterCode === "บทที่ 7") {
    if (/ข้ามกำแพง|เข้าเป้า/.test(t)) return DIAGRAMS.projectileWall(v);
    if (/จากยอดตึก/.test(t)) return DIAGRAMS.projectileFromBuilding(v);
    if (/โพรเจกไทล์แนวระดับ|จากหน้าผา|เครื่องบินทิ้งสัมภาระ|ความเร็วขณะกระทบพื้น/.test(combined))
      return DIAGRAMS.projectileHorizontal(v);
    if (/โพรเจกไทล์|ความสูงสูงสุด|พิสัยไกลสุด|ระยะตกแนวราบ|เวลาทั้งหมด|ความเร็วที่จุดสูงสุด|ยิงทำมุม|มุมคู่เติมเต็ม|หาความสูง ณ เวลา/.test(combined) || /ยิงลูกบอล.*ทำมุม/.test(v.promptPlain))
      return DIAGRAMS.projectileAngled(v);
    if (/ลูกตุ้มกรวย/.test(t)) return DIAGRAMS.conicalPendulum(v);
    if (/วงกลมแนวดิ่ง|รางตีลังกา|ลูกตุ้มแกว่ง/.test(t)) return DIAGRAMS.verticalCircle(v);
    if (/ดาวเทียม|เคปเลอร์/.test(t)) return DIAGRAMS.satelliteOrbit(v);
    if (/มู่เล่ย์|สายพาน/.test(t)) return DIAGRAMS.beltPulleys(v);
    if (/โค้งยกเอียง|ยกโค้ง/.test(t)) return DIAGRAMS.bankedCurve(v);
    if (/ความเร่งสู่ศูนย์กลาง|แรงสู่ศูนย์กลาง|เชือกขาด|โค้งราบ|จานหมุน/.test(t))
      return DIAGRAMS.circularHorizontal(v);
    return undefined;
  }

  return undefined;
}
