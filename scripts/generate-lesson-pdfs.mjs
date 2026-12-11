import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const BASE_URL = process.env.PDF_BASE_URL || "http://localhost:3000";
const SHEETS_ROOT = path.join(process.cwd(), "public", "sheets");

const LESSONS_TO_RENDER = [
  {
    route: "/learn/physics/mechanics/mechanical-equilibrium",
    outRel: "physics/mechanical-equilibrium.pdf",
  },
  {
    route: "/learn/physics/mechanics/work-and-energy",
    outRel: "physics/work-and-energy.pdf",
  },
  {
    route: "/learn/physics/mechanics/momentum-and-collisions",
    outRel: "physics/momentum-and-collisions.pdf",
  },
  {
    route: "/learn/physics/mechanics/projectile-motion",
    outRel: "physics/projectile-motion.pdf",
  },
  {
    route: "/learn/chemistry/stoichiometry-gases/mole-and-chemical-formulas",
    outRel: "chemistry/mole-and-chemical-formulas.pdf",
  },
  {
    route: "/learn/chemistry/stoichiometry-gases/solutions",
    outRel: "chemistry/solutions.pdf",
  },
  {
    route: "/learn/chemistry/kinetics-equilibrium/acid-base-titration",
    outRel: "chemistry/acid-base-titration.pdf",
  },
];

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
  const browserPath = findBrowserExecutable();
  await ensureServerReachable();

  const tempProfile = fs.mkdtempSync(
    path.join(os.tmpdir(), "scitutor-pdf-profile-")
  );

  try {
    console.log("Using browser:", browserPath);
    for (const item of LESSONS_TO_RENDER) {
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

      console.log(
        ` - ${item.outRel}: ${(stats.size / 1024).toFixed(1)} KB`
      );
    }
    console.log(`Generated ${LESSONS_TO_RENDER.length} PDFs successfully.`);
  } finally {
    fs.rmSync(tempProfile, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
