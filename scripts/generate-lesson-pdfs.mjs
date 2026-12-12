import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const BASE_URL = process.env.PDF_BASE_URL || "http://localhost:3000";
const SHEETS_ROOT = path.join(process.cwd(), "public", "sheets");

const LESSON_SUMMARY_PDFS = [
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

const EXERCISE_SET_PDFS = [
  // Physics Ch.4-7 (3 sets each = 12 PDFs)
  ...["set1", "set2", "set3"].flatMap((setId) => [
    {
      route: `/print-exercises/physics/mechanics/mechanical-equilibrium/${setId}`,
      outRel: `physics/mechanical-equilibrium-${setId}.pdf`,
    },
    {
      route: `/print-exercises/physics/mechanics/work-and-energy/${setId}`,
      outRel: `physics/work-and-energy-${setId}.pdf`,
    },
    {
      route: `/print-exercises/physics/mechanics/momentum-and-collisions/${setId}`,
      outRel: `physics/momentum-and-collisions-${setId}.pdf`,
    },
    {
      route: `/print-exercises/physics/mechanics/projectile-motion/${setId}`,
      outRel: `physics/projectile-motion-${setId}.pdf`,
    },
  ]),
  // Chemistry Ch.4 (original, new) & Ch.5 (practice, exam) = 4 PDFs
  {
    route:
      "/print-exercises/chemistry/stoichiometry-gases/mole-and-chemical-formulas/original",
    outRel: "chemistry/mole-and-chemical-formulas-original.pdf",
  },
  {
    route:
      "/print-exercises/chemistry/stoichiometry-gases/mole-and-chemical-formulas/new",
    outRel: "chemistry/mole-and-chemical-formulas-new.pdf",
  },
  {
    route: "/print-exercises/chemistry/stoichiometry-gases/solutions/practice",
    outRel: "chemistry/solutions-practice.pdf",
  },
  {
    route: "/print-exercises/chemistry/stoichiometry-gases/solutions/exam",
    outRel: "chemistry/solutions-exam.pdf",
  },
];

const COMBINED_SET_PDFS = [
  // Physics Ch.4-7 combined (notes + interleaved exercises) = 12 PDFs
  ...["set1", "set2", "set3"].flatMap((setId) => [
    {
      route: `/print-combined/physics/mechanics/mechanical-equilibrium/${setId}`,
      outRel: `physics/mechanical-equilibrium-combined-${setId}.pdf`,
    },
    {
      route: `/print-combined/physics/mechanics/work-and-energy/${setId}`,
      outRel: `physics/work-and-energy-combined-${setId}.pdf`,
    },
    {
      route: `/print-combined/physics/mechanics/momentum-and-collisions/${setId}`,
      outRel: `physics/momentum-and-collisions-combined-${setId}.pdf`,
    },
    {
      route: `/print-combined/physics/mechanics/projectile-motion/${setId}`,
      outRel: `physics/projectile-motion-combined-${setId}.pdf`,
    },
  ]),
  // Chemistry Ch.4 & Ch.5 combined = 4 PDFs
  {
    route:
      "/print-combined/chemistry/stoichiometry-gases/mole-and-chemical-formulas/original",
    outRel: "chemistry/mole-and-chemical-formulas-combined-original.pdf",
  },
  {
    route:
      "/print-combined/chemistry/stoichiometry-gases/mole-and-chemical-formulas/new",
    outRel: "chemistry/mole-and-chemical-formulas-combined-new.pdf",
  },
  {
    route: "/print-combined/chemistry/stoichiometry-gases/solutions/practice",
    outRel: "chemistry/solutions-combined-practice.pdf",
  },
  {
    route: "/print-combined/chemistry/stoichiometry-gases/solutions/exam",
    outRel: "chemistry/solutions-combined-exam.pdf",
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
  const exercisesOnly = process.argv.includes("--exercises-only");
  const combinedOnly = process.argv.includes("--combined-only");

  let targets = [
    ...LESSON_SUMMARY_PDFS,
    ...EXERCISE_SET_PDFS,
    ...COMBINED_SET_PDFS,
  ];
  let modeLabel = "all 39 PDFs (summaries + exercises + combined)";
  if (exercisesOnly) {
    targets = EXERCISE_SET_PDFS;
    modeLabel = "exercises only";
  } else if (combinedOnly) {
    targets = COMBINED_SET_PDFS;
    modeLabel = "combined only";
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
