import fs from "node:fs";
import path from "node:path";
import { extractChemistry } from "./lib/extract-chemistry.mjs";
import { extractPhysics } from "./lib/extract-physics.mjs";
import {
  getKatexErrorCount,
  resetKatexErrorCount,
} from "./lib/katex-render.mjs";

const CHEM_ROOT =
  process.env.CHEM_ROOT ||
  "C:/Users/nipoo/Documents/GitHub/ChemistryByQzAN.github.io";
const PHYS_ROOT =
  process.env.PHYS_ROOT ||
  "C:/Users/nipoo/Documents/GitHub/PhysicsByQzAN.github.io";
const OUT_DIR =
  process.env.OUT_DIR || path.join(process.cwd(), "src", "data", "extracted");

fs.mkdirSync(OUT_DIR, { recursive: true });
resetKatexErrorCount();

const chemSummary = extractChemistry({ chemRoot: CHEM_ROOT, outDir: OUT_DIR });
const physSummary = extractPhysics({ physRoot: PHYS_ROOT, outDir: OUT_DIR });

console.log("=== EXTRACTION SUMMARY ===");
for (const line of [...chemSummary, ...physSummary]) {
  console.log(" -", line);
}

const katexErrors = getKatexErrorCount();
console.log("KaTeX errors:", katexErrors);
if (katexErrors > 0) {
  process.exitCode = 1;
}
