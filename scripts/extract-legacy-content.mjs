import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import katex from "katex";
import "katex/contrib/mhchem";

const CHEM_ROOT = "C:/Users/nipoo/Documents/GitHub/ChemistryByQzAN.github.io";
const PHYS_ROOT = "C:/Users/nipoo/Documents/GitHub/PhysicsByQzAN.github.io";
const OUT_DIR = path.join(process.cwd(), "src", "data", "extracted");

let katexErrorCount = 0;

function renderKatexSegments(input) {
  if (!input || typeof input !== "string") return "";

  const ESCAPED_DOLLAR_TOKEN = "__SCI_ESCAPED_DOLLAR__";
  let text = input.replace(/\\\$/g, ESCAPED_DOLLAR_TOKEN);

  // Render display math $$...$$ first
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => {
    try {
      const rendered = katex.renderToString(expr.trim(), {
        displayMode: true,
        throwOnError: false,
        strict: false,
      });
      if (rendered.includes("katex-error")) {
        katexErrorCount += 1;
      }
      return rendered;
    } catch {
      katexErrorCount += 1;
      return expr;
    }
  });

  // Render inline math $...$ (single line / non-greedy)
  text = text.replace(/\$([^$\n]+?)\$/g, (_, expr) => {
    try {
      const rendered = katex.renderToString(expr.trim(), {
        displayMode: false,
        throwOnError: false,
        strict: false,
      });
      if (rendered.includes("katex-error")) {
        katexErrorCount += 1;
      }
      return rendered;
    } catch {
      katexErrorCount += 1;
      return expr;
    }
  });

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
              return {
                id: `${cfg.key}-${setKey}-${sectionId}-${prob.num || idx + 1}`,
                num: String(prob.num ?? idx + 1),
                badge: prob.badge || undefined,
                topicLabel: secData.exerciseHeading || undefined,
                promptHtml: renderKatexSegments(prob.prompt || ""),
                solutionHtml: renderKatexSegments(prob.solution || ""),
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
        // Strip trailing closing </div> of notes-card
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
        return {
          id: `${cfg.key}-${setCfg.id}-${item.id ?? idx + 1}`,
          num: String(item.id ?? idx + 1),
          badge: item.topicLabel || undefined,
          topicLabel: item.topicLabel || undefined,
          promptHtml: item.question || "",
          expectedAnswer:
            typeof item.answer === "number" ? item.answer : undefined,
          unit: item.unit || undefined,
          givenHtml: item.given || undefined,
          formulaHtml: item.formula || undefined,
          stepsHtml: Array.isArray(item.steps) ? item.steps : undefined,
          finalAnswer: item.finalAnswer || undefined,
          extraSvg: item.extraSvg ? item.extraSvg.trim() : undefined,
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
