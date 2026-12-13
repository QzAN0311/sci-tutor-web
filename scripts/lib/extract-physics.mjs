import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { cleanupStrayLatexOutsideKatex } from "./katex-render.mjs";
import {
  renderPhysicsFinalAnswer,
  renderPhysicsFormula,
  renderPhysicsGiven,
  renderPhysicsMixedText,
  stripDivByClass,
} from "./physics-latex.mjs";

export function extractPhysics({ physRoot, outDir }) {
  const html = fs.readFileSync(path.join(physRoot, "index.html"), "utf8");
  const physCtx = { window: {} };
  for (const relPath of [
    "exercises-data.js",
    "data/exercises-set2.js",
    "data/exercises-set3.js",
  ]) {
    const code = fs
      .readFileSync(path.join(physRoot, relPath), "utf8")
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
      path.join(outDir, cfg.outFile),
      JSON.stringify(bundle, null, 2),
      "utf8"
    );
    summary.push(
      `${cfg.outFile}: ${sections.length} sections, ${totalProblems} problems`
    );
  }

  return summary;
}
