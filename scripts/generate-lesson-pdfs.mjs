import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { buildPdfManifest } from "./lib/pdf-manifest.mjs";

const BASE_URL = process.env.PDF_BASE_URL || "http://localhost:3000";
const SHEETS_ROOT = path.join(process.cwd(), "public", "sheets");

function findBrowserExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error(
    "Chrome or Edge executable not found. Set CHROME_PATH environment variable."
  );
}

async function ensureServerReachable() {
  const res = await fetch(BASE_URL);
  if (!res.ok) {
    throw new Error(`Server at ${BASE_URL} returned HTTP ${res.status}`);
  }
}

async function main() {
  const exercisesOnly = process.argv.includes("--exercises-only");
  const combinedOnly = process.argv.includes("--combined-only");

  const { allPdfs, exerciseSetPdfs, combinedSetPdfs } = buildPdfManifest();

  let targets = allPdfs;
  let modeLabel = `all ${allPdfs.length} PDFs (summaries + exercises + combined)`;
  if (exercisesOnly) {
    targets = exerciseSetPdfs;
    modeLabel = `exercises only (${exerciseSetPdfs.length} PDFs)`;
  } else if (combinedOnly) {
    targets = combinedSetPdfs;
    modeLabel = `combined only (${combinedSetPdfs.length} PDFs)`;
  }

  const browserPath = findBrowserExecutable();
  await ensureServerReachable();

  const tempProfile = fs.mkdtempSync(
    path.join(os.tmpdir(), "scitutor-pdf-profile-")
  );

  try {
    console.log("Using browser:", browserPath);
    console.log(`Generating ${targets.length} PDFs (${modeLabel})...`);

    for (const item of targets) {
      const outPath = path.join(SHEETS_ROOT, item.outRel);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });

      const targetUrl = `${BASE_URL}${item.route}`;
      execFileSync(
        browserPath,
        [
          "--headless=new",
          "--disable-gpu",
          "--no-sandbox",
          `--user-data-dir=${tempProfile}`,
          "--no-pdf-header-footer",
          "--virtual-time-budget=8000",
          `--print-to-pdf=${outPath}`,
          targetUrl,
        ],
        { stdio: "pipe", timeout: 60000 }
      );

      if (!fs.existsSync(outPath)) {
        throw new Error(`Failed to generate PDF: ${outPath}`);
      }
      const stats = fs.statSync(outPath);
      if (stats.size < 10 * 1024) {
        throw new Error(
          `Generated PDF is unexpectedly small (${stats.size} bytes): ${outPath}`
        );
      }

      console.log(` - ${item.outRel}: ${(stats.size / 1024).toFixed(1)} KB`);
    }

    console.log(`Generated ${targets.length} PDFs successfully.`);
  } finally {
    fs.rmSync(tempProfile, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
