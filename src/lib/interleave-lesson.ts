import type {
  ExtractedLessonBundle,
  ExtractedProblem,
  ExtractedSection,
} from "@/types/lesson-content";

export interface InterleavedSection {
  section: ExtractedSection;
  problems: ExtractedProblem[];
}

function classifyPhysicsSectionId(
  lessonSlug: string,
  problem: ExtractedProblem,
  availableIds: string[]
): string {
  const text = `${problem.topicLabel ?? ""} ${problem.promptHtml}`.toLowerCase();
  const fallback = availableIds[availableIds.length - 1] ?? "";

  if (lessonSlug === "mechanical-equilibrium") {
    if (/ศูนย์กลางมวล|ศูนย์ถ่วง|c\.m\.|c\.g\./i.test(text)) return "4.2";
    if (/เสถียรภาพ|เริ่มล้ม|ไถลก่อน|บันไดพิง|แผ่นไม้ยื่น/i.test(text)) {
      return "4.5";
    }
    if (/โมเมนต์|คาน|แรงคู่ควบ|บานพับ|จุดหมุน|เสารับ|สมดุลต่อการหมุน/i.test(text)) {
      return "4.4";
    }
    if (/สมดุลต่อการเลื่อนที่|เชือก|ลามี|พื้นเอียง|รอก|แรง 3 แรง/i.test(text)) {
      return "4.3";
    }
    return availableIds.includes("4.1") ? "4.1" : fallback;
  }

  if (lessonSlug === "work-and-energy") {
    if (/ทฤษฎีบทงาน|งาน.*พลังงานจลน์/i.test(text)) return "5.5";
    if (/อนุรักษ์พลังงาน/i.test(text)) return "5.4";
    if (/พลังงานจลน์|พลังงานศักย์|สปริง/i.test(text)) return "5.3";
    if (/กำลัง|p = w\/t|เครื่องสูบน้ำ/i.test(text)) return "5.2";
    if (/งาน|กราฟ f-s|work/i.test(text)) return "5.1";
    return fallback;
  }

  if (lessonSlug === "momentum-and-collisions") {
    if (/ชน|ดีดตัว|ปืนใหญ่|นักสเก็ต|ทะลุ|ลูกตุ้มขีปนาวุธ/i.test(text)) {
      return text.includes("อนุรักษ์") && !text.includes("ชน")
        ? "6.4"
        : "6.5";
    }
    if (/อนุรักษ์โมเมนตัม/i.test(text)) return "6.4";
    if (/แรงดล|การดล|กราฟ f-t|สายน้ำ/i.test(text)) return "6.3";
    if (/เปลี่ยนโมเมนตัม|เปลี่ยนความเร็ว/i.test(text)) return "6.2";
    if (/โมเมนตัม/i.test(text)) return "6.1";
    return fallback;
  }

  if (lessonSlug === "projectile-motion") {
    if (/แนวดิ่ง|ดาวเทียม|เคปเลอร์|จุดสูงสุด.*วงกลม|จุดต่ำสุด/i.test(text)) {
      return "7.4";
    }
    if (/ถนนโค้ง|ลูกตุ้มกรวย|conical/i.test(text)) return "7.3";
    if (/วงกลม|ความถี่|เชิงมุม|สู่ศูนย์กลาง|เชือกขาด/i.test(text)) return "7.2";
    if (/โพรเจกไทล์|พิสัย|แนวระดับ|ข้ามกำแพง|ยอดตึก|ทิ้งสัมภาระ|มุมคู่เติมเต็ม|จุดสูงสุด/i.test(text)) {
      return "7.1";
    }
    return fallback;
  }

  return fallback;
}

export function interleaveLessonContent(
  bundle: ExtractedLessonBundle,
  setId: string
): InterleavedSection[] {
  const problemSet =
    bundle.problemSets.find((s) => s.id === setId) ?? bundle.problemSets[0];

  if (!problemSet) {
    return bundle.sections.map((section) => ({ section, problems: [] }));
  }

  // Chemistry sets are already grouped by sectionId matching bundle.sections.id
  if (bundle.subjectId === "chemistry") {
    const groupMap = new Map<string, ExtractedProblem[]>();
    for (const group of problemSet.groups) {
      if (!group.sectionId) continue;
      const existing = groupMap.get(group.sectionId) ?? [];
      groupMap.set(group.sectionId, [...existing, ...group.problems]);
    }

    return bundle.sections.map((section) => ({
      section,
      problems: groupMap.get(section.id) ?? [],
    }));
  }

  // Physics sets: classify each problem into its matching topic section
  const availableIds = bundle.sections.map((s) => s.id);
  const buckets = new Map<string, ExtractedProblem[]>();
  for (const id of availableIds) {
    buckets.set(id, []);
  }

  for (const group of problemSet.groups) {
    for (const problem of group.problems) {
      const targetId = classifyPhysicsSectionId(
        bundle.lessonSlug,
        problem,
        availableIds
      );
      const list = buckets.get(targetId);
      if (list) {
        list.push(problem);
      } else if (availableIds.length > 0) {
        buckets.get(availableIds[availableIds.length - 1])?.push(problem);
      }
    }
  }

  return bundle.sections.map((section) => ({
    section,
    problems: buckets.get(section.id) ?? [],
  }));
}
