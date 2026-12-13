import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { renderKatexSegments } from "./katex-render.mjs";

export function extractChemistry({ chemRoot, outDir }) {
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
    const code = fs.readFileSync(path.join(chemRoot, "data", file), "utf8");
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
