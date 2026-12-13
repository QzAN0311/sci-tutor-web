import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import katex from "katex";
import "katex/contrib/mhchem";

const CHEM_ROOT = "C:/Users/nipoo/Documents/GitHub/ChemistryByQzAN.github.io";
const PHYS_ROOT = "C:/Users/nipoo/Documents/GitHub/PhysicsByQzAN.github.io";
const OUT_DIR = path.join(process.cwd(), "src", "data", "extracted");

let katexErrorCount = 0;

function safeKatex(expr, displayMode = false) {
  try {
    const rendered = katex.renderToString(expr.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
    });
    if (rendered.includes("katex-error")) {
      katexErrorCount += 1;
      console.error("[KaTeX Error]", expr);
    }
    return rendered;
  } catch (err) {
    katexErrorCount += 1;
    console.error("[KaTeX Throw]", expr, err?.message);
    return expr;
  }
}

function renderKatexSegments(input) {
  if (!input || typeof input !== "string") return "";

  const ESCAPED_DOLLAR_TOKEN = "__SCI_ESCAPED_DOLLAR__";
  let text = input.replace(/\\\$/g, ESCAPED_DOLLAR_TOKEN);

  // Render display math $$...$$ first
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) =>
    safeKatex(expr, true)
  );

  // Render inline math $...$
  text = text.replace(/\$([^$\n]+?)\$/g, (_, expr) => safeKatex(expr, false));

  return text.replaceAll(ESCAPED_DOLLAR_TOKEN, "$");
}

function stripDivByClass(html, className) {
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

// ---------- Physics HTML/Entity -> LaTeX Converter ----------

function replaceRadicCalls(str) {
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

function normalizeEntitiesAndHtmlToLatexTokens(raw) {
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

function finalizePureMathLatex(expr) {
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

function renderPhysicsMathExpr(raw, displayMode = false) {
  const tokenized = normalizeEntitiesAndHtmlToLatexTokens(raw);
  const latex = finalizePureMathLatex(tokenized);
  return safeKatex(latex, displayMode);
}

/**
 * Renders mixed Thai prose and inline/equation math cleanly using KaTeX.
 */
function renderPhysicsMixedText(raw, { displayEquations = false } = {}) {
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

function renderPhysicsGiven(raw) {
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

function renderPhysicsFormula(raw) {
  if (!raw || typeof raw !== "string") return "";
  const normalized = normalizeEntitiesAndHtmlToLatexTokens(raw);
  if (!/[\u0E00-\u0E7F]/.test(normalized)) {
    return renderPhysicsMathExpr(raw, true);
  }
  return renderPhysicsMixedText(raw, { displayEquations: true });
}

function cleanupStrayLatexOutsideKatex(html) {
  if (!html || typeof html !== "string") return "";
  let out = "";
  let i = 0;
  while (i < html.length) {
    const katexIdx = html.indexOf('<span class="katex', i);
    const plainChunk = katexIdx === -1 ? html.slice(i) : html.slice(i, katexIdx);
    if (plainChunk) {
      out += plainChunk
        .replace(/\\cdot\b/g, "·")
        .replace(/\\times\b/g, "×")
        .replace(/\\theta\b/g, "θ")
        .replace(/\\omega\b/g, "ω")
        .replace(/\\mu\b/g, "μ")
        .replace(/\\alpha\b/g, "α")
        .replace(/\\pi\b/g, "π")
        .replace(/\\Delta\b/g, "Δ")
        .replace(/\\Sigma\b/g, "Σ");
    }
    if (katexIdx === -1) break;

    let depth = 0;
    let pos = katexIdx;
    while (pos < html.length) {
      const nextOpen = html.indexOf("<span", pos);
      const nextClose = html.indexOf("</span>", pos);
      if (nextClose === -1) {
        pos = html.length;
        break;
      }
      if (nextOpen !== -1 && nextOpen < nextClose) {
        depth += 1;
        pos = nextOpen + 5;
      } else {
        depth -= 1;
        pos = nextClose + 7;
        if (depth <= 0) break;
      }
    }
    out += html.slice(katexIdx, pos);
    i = pos;
  }
  return out;
}

function renderPhysicsFinalAnswer(raw) {
  if (!raw || typeof raw !== "string") return "";
  return cleanupStrayLatexOutsideKatex(
    renderPhysicsMixedText(raw, { displayEquations: false })
  );
}

// ---------- Chemistry Extraction ----------

function extractChemistry() {
  const ctx = { window: {} };
  const files = [
    "ch4_notes.js",
    "ch4_original_set.js",
    "ch4_new_set.js",
    "ch5_notes.js",
    "ch5_practice_set.js",
    "ch5_exam_set.js",
  ];
  for (const file of files) {
    const code = fs.readFileSync(path.join(CHEM_ROOT, "data", file), "utf8");
    vm.runInNewContext(code, ctx);
  }

  const chapterConfigs = [
    {
      key: "ch4",
      outFile: "chemistry-ch4.json",
      trackSlug: "stoichiometry-gases",
      lessonSlug: "mole-and-chemical-formulas",
      chapterCode: "บทที่ 4",
      title: "โมลและสูตรเคมี",
      subtitle:
        "มวลอะตอม มวลโมเลกุล โมล ปริมาตรแก๊ส STP ร้อยละโดยมวล สูตรเอมพิริคัล และแฟกเตอร์เปลี่ยนหน่วย",
      gradeLevel: "ม.4",
      setOrder: ["original", "new"],
    },
    {
      key: "ch5",
      outFile: "chemistry-ch5.json",
      trackSlug: "stoichiometry-gases",
      lessonSlug: "solutions",
      chapterCode: "บทที่ 5",
      title: "สารละลาย",
      subtitle:
        "ความเข้มข้นร้อยละ ppm/ppb โมลาริตี โมแลลิตี เศษส่วนโมล การเจือจาง ผสมสารละลาย และสมบัติคอลลิเกทีฟ",
      gradeLevel: "ม.4",
      setOrder: ["practice", "exam"],
    },
  ];

  const summary = [];

  for (const cfg of chapterConfigs) {
    const rawChapter = ctx.window.CHEM_CHAPTERS[cfg.key];
    const sections = (rawChapter.sections || []).map((sec) => ({
      id: sec.id,
      code: sec.code,
      shortTitle: sec.shortTitle,
      title: sec.title,
      subtitle: sec.subtitle || "",
      notesHtml: renderKatexSegments(sec.notesHtml || ""),
    }));

    let totalProblems = 0;
    const problemSets = cfg.setOrder
      .filter((setKey) => rawChapter.sets && rawChapter.sets[setKey])
      .map((setKey) => {
        const rawSet = rawChapter.sets[setKey];
        const groups = Object.entries(rawSet.sections || {}).map(
          ([sectionId, secData]) => {
            const problems = (secData.problems || []).map((prob, idx) => {
              totalProblems += 1;
              const problemType = prob.type || "calc";

              let tableData;
              if (
                Array.isArray(prob.headers) &&
                Array.isArray(prob.rows) &&
                prob.rows.length > 0
              ) {
                tableData = {
                  headersHtml: prob.headers.map((h) => renderKatexSegments(h)),
                  rows: prob.rows.map((row) =>
                    row.map((cell) => ({
                      html: renderKatexSegments(cell.text || ""),
                      given: Boolean(cell.given),
                    }))
                  ),
                };
              }

              let choicesHtml;
              if (Array.isArray(prob.choices) && prob.choices.length > 0) {
                choicesHtml = prob.choices.map((c) => renderKatexSegments(c));
              }

              let subQuestions;
              if (Array.isArray(prob.items) && prob.items.length > 0) {
                subQuestions = prob.items.map((item) => ({
                  labelHtml: renderKatexSegments(item.label || ""),
                  solutionHtml: item.answer
                    ? renderKatexSegments(item.answer)
                    : undefined,
                }));
              } else if (
                Array.isArray(prob.subItems) &&
                prob.subItems.length > 0
              ) {
                subQuestions = prob.subItems.map((sub) => ({
                  labelHtml: renderKatexSegments(sub.label || ""),
                  solutionHtml: sub.solution
                    ? renderKatexSegments(sub.solution)
                    : undefined,
                }));
              }

              return {
                id: `${cfg.key}-${setKey}-${sectionId}-${prob.num || idx + 1}`,
                num: String(prob.num ?? idx + 1),
                badge: prob.badge || undefined,
                topicLabel: secData.exerciseHeading || undefined,
                problemType,
                promptHtml: renderKatexSegments(prob.prompt || ""),
                tableData,
                choicesHtml,
                subQuestions,
                solutionHtml: prob.solution
                  ? renderKatexSegments(prob.solution)
                  : undefined,
              };
            });
            return {
              sectionId,
              heading: secData.exerciseHeading || sectionId,
              problems,
            };
          }
        );

        return {
          id: rawSet.id || setKey,
          label: rawSet.label || setKey,
          badge: rawSet.badge || undefined,
          groups,
        };
      });

    const bundle = {
      subjectId: "chemistry",
      trackSlug: cfg.trackSlug,
      lessonSlug: cfg.lessonSlug,
      chapterCode: cfg.chapterCode,
      title: cfg.title,
      subtitle: cfg.subtitle,
      gradeLevel: cfg.gradeLevel,
      noteFormat: "html",
      sections,
      problemSets,
      totalProblems,
    };

    fs.writeFileSync(
      path.join(OUT_DIR, cfg.outFile),
      JSON.stringify(bundle, null, 2),
      "utf8"
    );
    summary.push(
      `${cfg.outFile}: ${sections.length} sections, ${totalProblems} problems`
    );
  }

  return summary;
}

// ---------- Physics Extraction ----------

function extractPhysics() {
  const html = fs.readFileSync(path.join(PHYS_ROOT, "index.html"), "utf8");
  const physCtx = { window: {} };
  for (const relPath of [
    "exercises-data.js",
    "data/exercises-set2.js",
    "data/exercises-set3.js",
  ]) {
    const code = fs
      .readFileSync(path.join(PHYS_ROOT, relPath), "utf8")
      .replace(/\bconst\s+(EXERCISES_\w+)\s*=/g, "var $1 =");
    vm.runInNewContext(code, physCtx);
  }

  const chapterConfigs = [
    {
      key: "ch4",
      nextMarker: 'id="chapter-ch6"',
      outFile: "physics-ch4.json",
      lessonSlug: "mechanical-equilibrium",
      chapterCode: "บทที่ 4",
      title: "สมดุลกล",
      subtitle:
        "สภาพสมดุล ศูนย์กลางมวล/ศูนย์ถ่วง สมดุลต่อการเลื่อนที่ โมเมนต์ สมดุลต่อการหมุน และเสถียรภาพ",
      gradeLevel: "ม.4",
      sets: [
        { id: "set1", label: "ชุดที่ 1 (พื้นฐาน สสวท.)", varName: "EXERCISES_CH4" },
        { id: "set2", label: "ชุดที่ 2 (ฝึกทักษะเพิ่มเติม)", varName: "EXERCISES_CH4_SET2" },
        { id: "set3", label: "ชุดที่ 3 (ประยุกต์และติวสอบ)", varName: "EXERCISES_CH4_SET3" },
      ],
    },
    {
      key: "ch5",
      nextMarker: 'id="chapter-ch7"',
      outFile: "physics-ch5.json",
      lessonSlug: "work-and-energy",
      chapterCode: "บทที่ 5",
      title: "งานและกฎอนุรักษ์พลังงานกล",
      subtitle:
        "งานของแรงคงตัวและไม่คงตัว กำลัง พลังงานจลน์ พลังงานศักย์โน้มถ่วง/ยืดหยุ่น และทฤษฎีบทงาน–พลังงานจลน์",
      gradeLevel: "ม.4",
      sets: [
        { id: "set1", label: "ชุดที่ 1 (พื้นฐาน สสวท.)", varName: "EXERCISES_CH5" },
        { id: "set2", label: "ชุดที่ 2 (ฝึกทักษะเพิ่มเติม)", varName: "EXERCISES_CH5_SET2" },
        { id: "set3", label: "ชุดที่ 3 (ประยุกต์และติวสอบ)", varName: "EXERCISES_CH5_SET3" },
      ],
    },
    {
      key: "ch6",
      nextMarker: 'id="chapter-ch5"',
      outFile: "physics-ch6.json",
      lessonSlug: "momentum-and-collisions",
      chapterCode: "บทที่ 6",
      title: "โมเมนตัมและการชน",
      subtitle:
        "โมเมนตัม แรงและการดล กราฟ F-t กฎการอนุรักษ์โมเมนตัม และการชนแบบยืดหยุ่น/ไม่ยืดหยุ่น",
      gradeLevel: "ม.4",
      sets: [
        { id: "set1", label: "ชุดที่ 1 (พื้นฐาน สสวท.)", varName: "EXERCISES_CH6" },
        { id: "set2", label: "ชุดที่ 2 (ฝึกทักษะเพิ่มเติม)", varName: "EXERCISES_CH6_SET2" },
        { id: "set3", label: "ชุดที่ 3 (ประยุกต์และติวสอบ)", varName: "EXERCISES_CH6_SET3" },
      ],
    },
    {
      key: "ch7",
      nextMarker: "<!-- Toast",
      outFile: "physics-ch7.json",
      lessonSlug: "projectile-motion",
      chapterCode: "บทที่ 7",
      title: "การเคลื่อนที่แนวโค้ง (โพรเจกไทล์และวงกลม)",
      subtitle:
        "การเคลื่อนที่แบบโพรเจกไทล์ การเคลื่อนที่แบบวงกลม แรงสู่ศูนย์กลาง ทางโค้งลาดเอียง และวงกลมแนวดิ่ง",
      gradeLevel: "ม.4",
      sets: [
        { id: "set1", label: "ชุดที่ 1 (พื้นฐาน สสวท.)", varName: "EXERCISES_CH7" },
        { id: "set2", label: "ชุดที่ 2 (ฝึกทักษะเพิ่มเติม)", varName: "EXERCISES_CH7_SET2" },
        { id: "set3", label: "ชุดที่ 3 (ประยุกต์และติวสอบ)", varName: "EXERCISES_CH7_SET3" },
      ],
    },
  ];

  const summary = [];

  for (const cfg of chapterConfigs) {
    const startIdx = html.indexOf(`id="chapter-${cfg.key}"`);
    const endIdx = html.indexOf(cfg.nextMarker, startIdx);
    const chBlock = html.slice(startIdx, endIdx);
    const exMarker = `data-topic-id="${cfg.key.replace("ch", "")}.ex"`;
    const exIdx = chBlock.indexOf(exMarker);
    const notesBlock = exIdx !== -1 ? chBlock.slice(0, exIdx) : chBlock;

    const sectionMatches = [
      ...notesBlock.matchAll(
        /<section[^>]*id="([^"]+)"[^>]*data-topic-id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/gi
      ),
    ];

    const sections = sectionMatches.map((match) => {
      const topicId = match[2];
      const inner = match[3];
      const h2Match = inner.match(/<h2>([\s\S]*?)<\/h2>/i);
      const subMatch = inner.match(
        /<span[^>]*class="topic-subtitle"[^>]*>([\s\S]*?)<\/span>/i
      );
      const notesCardStart = inner.indexOf('<div class="notes-card">');
      let notesHtml = "";
      if (notesCardStart !== -1) {
        const rawNotes = inner.slice(
          notesCardStart + '<div class="notes-card">'.length
        );
        const trimmed = rawNotes.replace(/<\/div>\s*$/i, "").trim();
        notesHtml = stripDivByClass(
          stripDivByClass(trimmed, "sim-panel"),
          "callout-actions"
        ).trim();
      }

      const fullTitle = h2Match
        ? h2Match[1].replace(/<[^>]+>/g, "").trim()
        : topicId;

      return {
        id: topicId,
        code: topicId,
        shortTitle: fullTitle.replace(/\s*\([^)]*\)\s*$/, "").trim(),
        title: fullTitle,
        subtitle: subMatch ? subMatch[1].trim() : "",
        notesHtml,
      };
    });

    let totalProblems = 0;
    const problemSets = cfg.sets.map((setCfg) => {
      const arr = physCtx[setCfg.varName] || [];
      const problems = arr.map((item, idx) => {
        totalProblems += 1;
        const cleanedQuestion = (item.question || "")
          .replace(/\(ดังรูป\s*/g, "(")
          .replace(/\s*\(ดังรูป\)/g, "")
          .replace(/ดังรูป/g, "");
        return {
          id: `${cfg.key}-${setCfg.id}-${item.id ?? idx + 1}`,
          num: String(item.id ?? idx + 1),
          badge: item.topicLabel || undefined,
          topicLabel: item.topicLabel || undefined,
          problemType: "calc",
          promptHtml: cleanupStrayLatexOutsideKatex(
            renderPhysicsMixedText(cleanedQuestion, {
              displayEquations: false,
            })
          ),
          expectedAnswer:
            typeof item.answer === "number" ? item.answer : undefined,
          unit: item.unit || undefined,
          givenHtml: item.given
            ? cleanupStrayLatexOutsideKatex(renderPhysicsGiven(item.given))
            : undefined,
          formulaHtml: item.formula
            ? cleanupStrayLatexOutsideKatex(renderPhysicsFormula(item.formula))
            : undefined,
          stepsHtml: Array.isArray(item.steps)
            ? item.steps.map((st) =>
                cleanupStrayLatexOutsideKatex(
                  renderPhysicsMixedText(
                    String(st || "")
                      .replace(/^\s*(?:ขั้น(?:ตอน)?ที่\s*\d+|Step\s*\d+)\s*(?:[:：\-]\s*)?/i, "")
                      .replace(/^\s*[:：]\s*/, "")
                      .trim(),
                    { displayEquations: false }
                  )
                )
              )
            : undefined,
          finalAnswer: item.finalAnswer
            ? renderPhysicsFinalAnswer(item.finalAnswer)
            : undefined,
          extraSvg: undefined,
        };
      });

      return {
        id: setCfg.id,
        label: setCfg.label,
        badge: `${problems.length} ข้อ พร้อมเฉลยทีละขั้นตอน`,
        groups: [
          {
            sectionId: cfg.key,
            heading: `${cfg.chapterCode} ${cfg.title} — ${setCfg.label}`,
            problems,
          },
        ],
      };
    });

    const bundle = {
      subjectId: "physics",
      trackSlug: "mechanics",
      lessonSlug: cfg.lessonSlug,
      chapterCode: cfg.chapterCode,
      title: cfg.title,
      subtitle: cfg.subtitle,
      gradeLevel: cfg.gradeLevel,
      noteFormat: "html",
      sections,
      problemSets,
      totalProblems,
    };

    fs.writeFileSync(
      path.join(OUT_DIR, cfg.outFile),
      JSON.stringify(bundle, null, 2),
      "utf8"
    );
    summary.push(
      `${cfg.outFile}: ${sections.length} sections, ${totalProblems} problems`
    );
  }

  return summary;
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const chemSummary = extractChemistry();
const physSummary = extractPhysics();

console.log("=== EXTRACTION SUMMARY ===");
for (const line of [...chemSummary, ...physSummary]) {
  console.log(" -", line);
}
console.log("KaTeX errors:", katexErrorCount);
if (katexErrorCount > 0) {
  process.exitCode = 1;
}
