import fs from "node:fs";
import path from "node:path";

/**
 * Builds the complete PDF generation manifest dynamically from extracted lesson bundles
 * so adding new chapters or problem sets never requires duplicate route lists.
 */
export function buildPdfManifest(
  extractedDir = path.join(process.cwd(), "src", "data", "extracted")
) {
  const files = fs
    .readdirSync(extractedDir)
    .filter((file) => file.endsWith(".json"))
    .sort((a, b) => {
      const aRank = a.startsWith("physics-") ? 0 : 1;
      const bRank = b.startsWith("physics-") ? 0 : 1;
      return aRank - bRank || a.localeCompare(b);
    });

  const summaryPdfs = [];
  const exerciseSetPdfs = [];
  const combinedSetPdfs = [];

  for (const file of files) {
    const bundle = JSON.parse(
      fs.readFileSync(path.join(extractedDir, file), "utf8")
    );
    const { subjectId, trackSlug, lessonSlug, problemSets = [] } = bundle;

    summaryPdfs.push({
      route: `/learn/${subjectId}/${trackSlug}/${lessonSlug}`,
      outRel: `${subjectId}/${lessonSlug}.pdf`,
    });

    for (const setItem of problemSets) {
      exerciseSetPdfs.push({
        route: `/print-exercises/${subjectId}/${trackSlug}/${lessonSlug}/${setItem.id}`,
        outRel: `${subjectId}/${lessonSlug}-${setItem.id}.pdf`,
      });
      combinedSetPdfs.push({
        route: `/print-combined/${subjectId}/${trackSlug}/${lessonSlug}/${setItem.id}`,
        outRel: `${subjectId}/${lessonSlug}-combined-${setItem.id}.pdf`,
      });
    }
  }

  return {
    summaryPdfs,
    exerciseSetPdfs,
    combinedSetPdfs,
    allPdfs: [...summaryPdfs, ...exerciseSetPdfs, ...combinedSetPdfs],
  };
}
