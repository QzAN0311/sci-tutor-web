import fs from "node:fs";
import path from "node:path";
import { buildPdfManifest } from "./lib/pdf-manifest.mjs";

const ROOT = process.cwd();
const EXTRACTED_DIR = path.join(ROOT, "src", "data", "extracted");
const SHEETS_DIR = path.join(ROOT, "public", "sheets");
const CURRICULUM_PATH = path.join(ROOT, "src", "data", "curriculum.ts");
const REGISTRY_PATH = path.join(
  ROOT,
  "src",
  "components",
  "simulations",
  "SimulationRegistry.tsx"
);

const RAW_LATEX_RE =
  /\\(cdot|times|frac|sqrt|theta|alpha|beta|mu|omega|pi|Delta|Sigma|text|ce)\b/;
const STEP_PREFIX_RE = /^(?:ขั้น(?:ตอน)?ที่|Step)\s*\d+/i;

const errors = [];

function findRawLatexOutsideKatex(html) {
  if (!html || typeof html !== "string") return null;
  let i = 0;
  while (i < html.length) {
    const katexIdx = html.indexOf('<span class="katex', i);
    const plainChunk = katexIdx === -1 ? html.slice(i) : html.slice(i, katexIdx);
    const match = plainChunk.match(RAW_LATEX_RE);
    if (match) {
      return match[0];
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
    i = pos;
  }
  return null;
}

function collectProblemHtmlFields(problem) {
  const fields = [
    problem.promptHtml,
    problem.givenHtml,
    problem.formulaHtml,
    problem.finalAnswer,
    problem.solutionHtml,
    ...(problem.stepsHtml || []),
    ...(problem.choicesHtml || []),
  ];
  for (const sub of problem.subQuestions || []) {
    fields.push(sub.labelHtml, sub.solutionHtml);
  }
  if (problem.tableData) {
    fields.push(...(problem.tableData.headersHtml || []));
    for (const row of problem.tableData.rows || []) {
      for (const cell of row) {
        fields.push(cell.html);
      }
    }
  }
  return fields.filter(Boolean);
}

// 1. Verify extracted JSON bundles
const bundleFiles = fs
  .readdirSync(EXTRACTED_DIR)
  .filter((f) => f.endsWith(".json"))
  .sort();

let totalProblems = 0;

for (const file of bundleFiles) {
  const bundle = JSON.parse(
    fs.readFileSync(path.join(EXTRACTED_DIR, file), "utf8")
  );
  const isPhysics = bundle.subjectId === "physics";

  for (const setItem of bundle.problemSets || []) {
    for (const group of setItem.groups || []) {
      (group.problems || []).forEach((problem, idx) => {
        totalProblems += 1;
        const loc = `${file} ${setItem.id} #${problem.num ?? "?"}`;

        if (String(problem.num) !== String(idx + 1)) {
          errors.push(`${loc}: non-sequential num (expected ${idx + 1})`);
        }
        if (!problem.promptHtml || !String(problem.promptHtml).trim()) {
          errors.push(`${loc}: empty promptHtml`);
        }

        for (const html of collectProblemHtmlFields(problem)) {
          if (html.includes("katex-error")) {
            errors.push(`${loc}: contains katex-error`);
          }
          const stray = findRawLatexOutsideKatex(html);
          if (stray) {
            errors.push(`${loc}: raw LaTeX outside KaTeX (${stray})`);
          }
        }

        if (isPhysics) {
          if (problem.extraSvg) {
            errors.push(`${loc}: Physics problem must not include extraSvg`);
          }
          const plainPrompt = String(problem.promptHtml || "").replace(
            /<[^>]+>/g,
            " "
          );
          if (/ดังรูป|ตามรูป|จากรูป|กราฟด้านล่าง/.test(plainPrompt)) {
            errors.push(`${loc}: Physics prompt still references a figure`);
          }
          for (const st of problem.stepsHtml || []) {
            const plainStep = st.replace(/<[^>]+>/g, " ").trim();
            if (STEP_PREFIX_RE.test(plainStep)) {
              errors.push(`${loc}: step still has prefix "${plainStep.slice(0, 30)}"`);
            }
          }
        }
      });
    }
  }
}

// 2. Verify PDF manifest & files on disk
const { allPdfs } = buildPdfManifest(EXTRACTED_DIR);
for (const item of allPdfs) {
  const pdfPath = path.join(SHEETS_DIR, item.outRel);
  if (!fs.existsSync(pdfPath)) {
    errors.push(`Missing PDF on disk: public/sheets/${item.outRel}`);
    continue;
  }
  const size = fs.statSync(pdfPath).size;
  if (size <= 10 * 1024) {
    errors.push(
      `PDF unexpectedly small (${size} bytes): public/sheets/${item.outRel}`
    );
  }
}

// 3. Cross-check curriculum.ts against public/sheets and SimulationRegistry.tsx
const curriculumSrc = fs.readFileSync(CURRICULUM_PATH, "utf8");
const registrySrc = fs.readFileSync(REGISTRY_PATH, "utf8");

for (const match of curriculumSrc.matchAll(/sheetPdfPath:\s*"([^"]+)"/g)) {
  const relPath = match[1];
  const fullPath = path.join(SHEETS_DIR, relPath);
  if (!fs.existsSync(fullPath)) {
    errors.push(`curriculum.ts references missing sheetPdfPath: ${relPath}`);
  }
}

const registeredKeys = new Set(
  [...registrySrc.matchAll(/case\s+"([^"]+)":/g)].map((m) => m[1])
);

for (const match of curriculumSrc.matchAll(/simulationKey:\s*"([^"]+)"/g)) {
  if (!registeredKeys.has(match[1])) {
    errors.push(`Unregistered simulationKey in curriculum.ts: ${match[1]}`);
  }
}
for (const match of curriculumSrc.matchAll(/simulationKeys:\s*\[([^\]]+)\]/g)) {
  for (const keyMatch of match[1].matchAll(/"([^"]+)"/g)) {
    if (!registeredKeys.has(keyMatch[1])) {
      errors.push(`Unregistered simulationKey in curriculum.ts: ${keyMatch[1]}`);
    }
  }
}

if (errors.length > 0) {
  console.error("Content integrity check FAILED:");
  for (const err of errors) {
    console.error(" -", err);
  }
  process.exit(1);
}

console.log(
  `Content integrity OK: ${bundleFiles.length} bundles, ${totalProblems} problems, ${allPdfs.length} PDFs, ${registeredKeys.size} registered labs.`
);
