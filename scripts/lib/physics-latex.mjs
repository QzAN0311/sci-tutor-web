import { cleanupStrayLatexOutsideKatex, safeKatex } from "./katex-render.mjs";

export function stripDivByClass(html, className) {
  let out = html;
  const re = new RegExp(
    `<div[^>]*class="[^"]*\\b${className}\\b[^"]*"[^>]*>`,
    "gi"
  );
  while (true) {
    re.lastIndex = 0;
    const match = re.exec(out);
    if (!match) break;

    let depth = 1;
    const tagRe = /<\/?div\b[^>]*>/gi;
    tagRe.lastIndex = match.index + match[0].length;
    let end = out.length;

    while (depth > 0) {
      const tagMatch = tagRe.exec(out);
      if (!tagMatch) break;
      if (tagMatch[0].startsWith("</")) {
        depth -= 1;
      } else {
        depth += 1;
      }
      if (depth === 0) {
        end = tagMatch.index + tagMatch[0].length;
        break;
      }
    }

    out = out.slice(0, match.index) + out.slice(end);
  }
  return out;
}

export function replaceRadicCalls(str) {
  let out = str;
  const pairs = [
    ["&radic;(", "(", ")"],
    ["√(", "(", ")"],
    ["&radic;[", "[", "]"],
    ["√[", "[", "]"],
  ];
  for (const [marker, openCh, closeCh] of pairs) {
    while (true) {
      const idx = out.indexOf(marker);
      if (idx === -1) break;
      let depth = 1;
      let pos = idx + marker.length;
      while (pos < out.length && depth > 0) {
        if (out[pos] === openCh) depth += 1;
        else if (out[pos] === closeCh) depth -= 1;
        pos += 1;
      }
      if (depth === 0) {
        const inner = out.slice(idx + marker.length, pos - 1);
        out = out.slice(0, idx) + `\\sqrt{${inner}}` + out.slice(pos);
      } else {
        break;
      }
    }
  }
  // Bare square roots without brackets, e.g. &radic;625 or √2
  out = out.replace(/(&radic;|√)(\d+(?:\.\d+)?|[a-zA-Z]+)/g, "\\sqrt{$2}");
  return out;
}

export function normalizeEntitiesAndHtmlToLatexTokens(raw) {
  if (!raw || typeof raw !== "string") return "";
  let s = raw.trim();
  s = replaceRadicCalls(s);

  const entityMap = {
    "&nbsp;": " ",
    "&times;": " \\times ",
    "&middot;": " \\cdot ",
    "&minus;": " - ",
    "&rArr;": " \\Rightarrow ",
    "&Sigma;": "\\Sigma ",
    "&Delta;": "\\Delta ",
    "&theta;": "\\theta ",
    "&alpha;": "\\alpha ",
    "&omega;": "\\omega ",
    "&mu;": "\\mu ",
    "&ell;": "\\ell ",
    "&prop;": " \\propto ",
    "&lt;": " < ",
    "&gt;": " > ",
    "&frac12;": "\\frac{1}{2}",
  };
  for (const [ent, rep] of Object.entries(entityMap)) {
    s = s.split(ent).join(rep);
  }

  // Convert HTML <sub> and <sup> (wrapping any Thai inside braces immediately)
  const wrapThaiInBraces = (inner) =>
    inner
      .trim()
      .replace(/([\u0E00-\u0E7F]+(?:\s+[\u0E00-\u0E7F]+)*)/g, "\\text{$1}");
  s = s.replace(/<sub>(.*?)<\/sub>/gi, (_, inner) => `_{${wrapThaiInBraces(inner)}}`);
  s = s.replace(/<sup>(.*?)<\/sup>/gi, (_, inner) => `^{${wrapThaiInBraces(inner)}}`);

  // Convert Unicode symbols
  s = s
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/°/g, "^\\circ ")
    .replace(/≈/g, " \\approx ")
    .replace(/≤/g, " \\le ")
    .replace(/≥/g, " \\ge ")
    .replace(/≠/g, " \\neq ")
    .replace(/±/g, " \\pm ")
    .replace(/×/g, " \\times ")
    .replace(/·/g, " \\cdot ")
    .replace(/⇒/g, " \\Rightarrow ")
    .replace(/Δ/g, "\\Delta ")
    .replace(/Σ/g, "\\Sigma ")
    .replace(/θ/g, "\\theta ")
    .replace(/ω/g, "\\omega ")
    .replace(/μ/g, "\\mu ")
    .replace(/α/g, "\\alpha ")
    .replace(/π/g, "\\pi ")
    .replace(/∝/g, " \\propto ");

  // Subscript Unicode digits/letters commonly seen in diagrams/labels
  s = s
    .replace(/₀/g, "_0")
    .replace(/₁/g, "_1")
    .replace(/₂/g, "_2")
    .replace(/ₓ/g, "_x")
    .replace(/ᵧ/g, "_y");

  return s.replace(/\s+/g, " ").trim();
}

export function finalizePureMathLatex(expr) {
  let s = expr.trim();

  // Wrap trig/log function names in LaTeX commands
  s = s.replace(/(^|[^\\])\b(sin|cos|tan|log)\b/g, "$1\\$2");

  // Wrap multi-letter units right after numbers or equals/parens cleanly in \text{...}
  s = s.replace(
    /(\d|\))\s+(m\/s\^2|m\/s|rad\/s\^2|rad\/s|rev\/s|kg\s*\\cdot\s*m\/s|kg\s*\\cdot\s*m|N\s*\\cdot\s*m|N\/m|J\/s|Hz|kJ|kW|kg|cm|km|m|N|J|W|s)(?=($|[\s),;]))/g,
    (_, prev, unit) => {
      const cleanUnit = unit
        .replace(/m\/s\^2/, "\\text{m/s}^2")
        .replace(/rad\/s\^2/, "\\text{rad/s}^2")
        .replace(/kg\s*\\cdot\s*m\/s/, "\\text{kg}\\cdot\\text{m/s}")
        .replace(/kg\s*\\cdot\s*m/, "\\text{kg}\\cdot\\text{m}")
        .replace(/N\s*\\cdot\s*m/, "\\text{N}\\cdot\\text{m}");
      if (cleanUnit.startsWith("\\text")) {
        return `${prev}\\,${cleanUnit}`;
      }
      return `${prev}\\,\\text{${cleanUnit}}`;
    }
  );

  // Wrap any stray Thai text fragments inside pure math in \text{...} (skip already wrapped \text{...})
  s = s.replace(
    /\\text\{[^}]*\}|([\u0E00-\u0E7F]+(?:\s+[\u0E00-\u0E7F]+)*)/g,
    (match, thai) => (thai ? `\\text{${thai}}` : match)
  );

  // Fix spacing before ^\circ
  s = s.replace(/\s*\^\\circ/g, "^\\circ");
  return s.trim();
}

export function renderPhysicsMathExpr(raw, displayMode = false) {
  const tokenized = normalizeEntitiesAndHtmlToLatexTokens(raw);
  const latex = finalizePureMathLatex(tokenized);
  return safeKatex(latex, displayMode);
}

/**
 * Renders mixed Thai prose and inline/equation math cleanly using KaTeX.
 */
export function renderPhysicsMixedText(raw, { displayEquations = false } = {}) {
  if (!raw || typeof raw !== "string") return "";

  const normalized = normalizeEntitiesAndHtmlToLatexTokens(raw);

  // Check if string has a leading Thai explanation before ": " followed by math
  const colonIdx = normalized.indexOf(":");
  if (colonIdx !== -1) {
    const left = normalized.slice(0, colonIdx).trim();
    const right = normalized.slice(colonIdx + 1).trim();
    if (/[\u0E00-\u0E7F]/.test(left) && right && /[=\\^_{}\d]/.test(right)) {
      const renderedLeft = renderPhysicsMixedText(left, {
        displayEquations: false,
      });
      const renderedRight = renderTrailingThaiWithMath(right, displayEquations);
      return `<span class="font-medium text-slate-800">${renderedLeft}:</span> ${renderedRight}`;
    }
  }

  return renderTrailingThaiWithMath(normalized, displayEquations);
}

function maskBracedTex(str) {
  const masked = [];
  let out = "";
  let i = 0;
  while (i < str.length) {
    if (
      (str[i] === "_" || str[i] === "^") &&
      str[i + 1] === "{"
    ) {
      let depth = 1;
      let j = i + 2;
      while (j < str.length && depth > 0) {
        if (str[j] === "{") depth += 1;
        else if (str[j] === "}") depth -= 1;
        j += 1;
      }
      const token = `__BRACED_${masked.length}__`;
      masked.push(str.slice(i, j));
      out += token;
      i = j;
    } else if (str.startsWith("\\sqrt{", i) || str.startsWith("\\frac{", i)) {
      const cmdEnd = str.indexOf("{", i);
      let j = cmdEnd;
      // Read 1 or 2 brace groups (frac has 2)
      const groups = str.startsWith("\\frac{", i) ? 2 : 1;
      for (let g = 0; g < groups; g++) {
        if (str[j] !== "{") break;
        let depth = 1;
        j += 1;
        while (j < str.length && depth > 0) {
          if (str[j] === "{") depth += 1;
          else if (str[j] === "}") depth -= 1;
          j += 1;
        }
      }
      const token = `__BRACED_${masked.length}__`;
      masked.push(str.slice(i, j));
      out += token;
      i = j;
    } else {
      out += str[i];
      i += 1;
    }
  }
  return { text: out, masked };
}

function unmaskBracedTex(str, masked) {
  return str.replace(/__BRACED_(\d+)__/g, (_, idx) => masked[Number(idx)] ?? "");
}

function renderTrailingThaiWithMath(str, displayEquations = false) {
  // Mask _{...}, ^{...}, \frac{...}{...}, \sqrt{...} so Thai inside subscripts doesn't split math spans
  const { text: maskedStr, masked } = maskBracedTex(str);

  // Split parenthetical Thai notes at the end e.g. "(อยู่ใกล้ก้อนที่มีมวลมากกว่า)"
  const trailingNoteMatch = maskedStr.match(
    /^(.*?)(\([^()]*[\u0E00-\u0E7F][^()]*\))\s*$/
  );
  if (trailingNoteMatch && !/[=\\^_{}]|__BRACED_/.test(trailingNoteMatch[2])) {
    const mainPart = unmaskBracedTex(trailingNoteMatch[1].trim(), masked);
    const notePart = unmaskBracedTex(trailingNoteMatch[2].trim(), masked);
    if (mainPart) {
      return `${renderTrailingThaiWithMath(mainPart, displayEquations)} <span class="text-slate-600">${notePart}</span>`;
    }
  }

  // If no Thai outside braced subscripts/superscripts, render entire expression as KaTeX
  if (!/[\u0E00-\u0E7F]/.test(maskedStr)) {
    if (/[=\\^_{}\d]|__BRACED_|^[a-zA-Z]$/.test(maskedStr)) {
      return safeKatex(finalizePureMathLatex(str), displayEquations);
    }
    return str;
  }

  const katexTokens = [];
  const storeKatex = (expr, isDisplay = false) => {
    const restored = unmaskBracedTex(expr, masked);
    const html = safeKatex(finalizePureMathLatex(restored), isDisplay);
    const token = `__KATEX_${katexTokens.length}__`;
    katexTokens.push(html);
    return token;
  };

  // Handle standalone Thai connectors between equations (" และ ", " หรือ ", " เมื่อ ", " โดย ")
  if (
    /\s+(และ|หรือ|เมื่อ|โดย)\s+/.test(maskedStr) &&
    /[=\\^_{}]|__BRACED_/.test(maskedStr) &&
    !/^[\u0E00-\u0E7F]/.test(maskedStr.trim())
  ) {
    const parts = str.split(/(\s+(?:และ|หรือ|เมื่อ|โดย)\s+)/);
    return parts
      .map((part) => {
        if (/^\s+(และ|หรือ|เมื่อ|โดย)\s+$/.test(part)) {
          return `<span class="mx-1 text-slate-600">${part.trim()}</span>`;
        }
        return renderTrailingThaiWithMath(part, displayEquations);
      })
      .join(" ");
  }

  let out = maskedStr;

  // 1) Parenthetical math inside Thai text e.g. "(u_{y} = 0)" or "(\Sigma F_{y} = 0)"
  out = out.replace(/\(([^()]*)\)/g, (full, inner) => {
    if (!/[\u0E00-\u0E7F]/.test(inner) && /[=\\^_{}\d]|__BRACED_/.test(inner)) {
      return `(${storeKatex(inner, false)})`;
    }
    return full;
  });

  // 2) Leading Thai phrase + full equation tail e.g. "จะได้ x_{cm} = 19 / 5 = 3.8 m"
  const leadingThaiEq = out.match(
    /^([\u0E00-\u0E7F\s,()]+?)\s+([a-zA-Z\\][a-zA-Z0-9_{}^\\().\s+\-*/]*\s*(?:=|\\Rightarrow|\\approx|\\le|\\ge|\\propto)\s*[\s\S]+)$/
  );
  if (
    leadingThaiEq &&
    !/[\u0E00-\u0E7F]/.test(leadingThaiEq[2]) &&
    !leadingThaiEq[2].includes("__KATEX_")
  ) {
    const thaiPrefix = unmaskBracedTex(leadingThaiEq[1].trim(), masked);
    const katexTok = storeKatex(leadingThaiEq[2].trim(), displayEquations);
    return `${thaiPrefix} ${katexTok.replace(/__KATEX_(\d+)__/g, (_, i) => katexTokens[Number(i)])}`;
  }

  // 3) Inline math expressions embedded in Thai text containing '=', '\Rightarrow', '\approx', '\propto', etc.
  out = out.replace(
    /(?:^|\s)((?:\\(?:Sigma|Delta|theta|alpha|omega|mu|ell|frac|sqrt|times|cdot|Rightarrow)\b|[a-zA-Z0-9]|__BRACED_\d+__)(?:[a-zA-Z0-9_{}^\\()+\-*/.\s]*?(?:=|\\Rightarrow|\\approx|\\propto|\\le|\\ge|\^|__BRACED_\d+__)[^\u0E00-\u0E7F,;()]*)(?:\s*(?:m\/s\^2|m\/s|rad\/s|kg|cm|km|m|N|J|W|s|Hz))?)(?=$|[\s,;()])/g,
    (full, expr) => {
      if (expr.includes("__KATEX_")) return full;
      const leadingSpace = full.startsWith(" ") ? " " : "";
      return `${leadingSpace}${storeKatex(expr, false)}`;
    }
  );

  // 4) Remaining standalone subscripted/superscripted tokens or Greek/math symbols
  out = out.replace(
    /(?<![a-zA-Z0-9"=_])((?:[a-zA-Z0-9\\]+)?__BRACED_\d+__(?:\/[a-zA-Z0-9^]+)?|[a-zA-Z0-9\\]+(?:\^\d+|\^\\circ)(?:\/[a-zA-Z0-9^]+)?|\\(?:Sigma|Delta|theta|alpha|omega|mu|ell|pi)\b)(?![a-zA-Z0-9"=])/g,
    (tok) => {
      if (tok.includes("__KATEX_")) return tok;
      return storeKatex(tok, false);
    }
  );

  out = unmaskBracedTex(out, masked);
  return out.replace(/__KATEX_(\d+)__/g, (_, idx) => katexTokens[Number(idx)] ?? "");
}

export function renderPhysicsGiven(raw) {
  if (!raw || typeof raw !== "string") return "";
  // Pre-normalize <sub>/<sup> so commas inside subscripts (e.g. F<sub>c,max</sub>) aren't split
  const preNormalized = normalizeEntitiesAndHtmlToLatexTokens(raw);
  // Split by comma outside parentheses and braces
  const items = [];
  let current = "";
  let parenDepth = 0;
  let braceDepth = 0;
  for (const ch of preNormalized) {
    if (ch === "(") parenDepth += 1;
    else if (ch === ")") parenDepth = Math.max(0, parenDepth - 1);
    else if (ch === "{") braceDepth += 1;
    else if (ch === "}") braceDepth = Math.max(0, braceDepth - 1);
    if (ch === "," && parenDepth === 0 && braceDepth === 0) {
      if (current.trim()) items.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) items.push(current.trim());

  return items
    .map((item) => renderTrailingThaiWithMath(item, false))
    .join(", ");
}

export function renderPhysicsFormula(raw) {
  if (!raw || typeof raw !== "string") return "";
  const normalized = normalizeEntitiesAndHtmlToLatexTokens(raw);
  if (!/[\u0E00-\u0E7F]/.test(normalized)) {
    return renderPhysicsMathExpr(raw, true);
  }
  return renderPhysicsMixedText(raw, { displayEquations: true });
}

export function renderPhysicsFinalAnswer(raw) {
  if (!raw || typeof raw !== "string") return "";
  return cleanupStrayLatexOutsideKatex(
    renderPhysicsMixedText(raw, { displayEquations: false })
  );
}
