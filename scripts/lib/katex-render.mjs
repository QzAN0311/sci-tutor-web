import katex from "katex";
import "katex/contrib/mhchem";

let katexErrorCount = 0;

export function getKatexErrorCount() {
  return katexErrorCount;
}

export function resetKatexErrorCount() {
  katexErrorCount = 0;
}

export function safeKatex(expr, displayMode = false) {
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

export function renderKatexSegments(input) {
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

export function cleanupStrayLatexOutsideKatex(html) {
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
