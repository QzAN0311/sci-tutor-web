export type SubjectId = "physics" | "chemistry";
export type GradeLevel = "ม.4" | "ม.5" | "ม.6";
export type SimulationKey =
  | "force-equilibrium-lab"
  | "torque-balance-lab"
  | "roller-coaster-energy-lab"
  | "collision-lab"
  | "projectile-lab"
  | "circular-motion-lab"
  | "mole-converter-lab"
  | "dilution-lab"
  | "colligative-lab"
  | "titration-curve-lab";

export interface LessonItem {
  slug: string;
  trackSlug: string;
  subjectId: SubjectId;
  title: string;
  summary: string;
  gradeLevel: GradeLevel;
  tags: string[];
  hasMdxContent: boolean;
  hasExtractedContent?: boolean;
  problemCount?: number;
  hasSimulation?: boolean;
  simulationKey?: SimulationKey;
  simulationKeys?: SimulationKey[];
  sheetPdfPath?: string;
}

export interface Track {
  slug: string;
  subjectId: SubjectId;
  title: string;
  englishTitle: string;
  gradeRange: string;
  description: string;
  order: number;
}

export interface SubjectInfo {
  id: SubjectId;
  title: string;
  englishTitle: string;
  description: string;
  totalTracks: number;
  totalChaptersPlanned: number;
}

export const SUBJECTS: Record<SubjectId, SubjectInfo> = {
  physics: {
    id: "physics",
    title: "ฟิสิกส์",
    englishTitle: "Physics",
    description:
      "ครอบคลุม 5 หมวดสาระหลักตามหลักสูตร สสวท. และแนวข้อสอบฟิสิกส์ประยุกต์ A-Level",
    totalTracks: 5,
    totalChaptersPlanned: 20,
  },
  chemistry: {
    id: "chemistry",
    title: "เคมี",
    englishTitle: "Chemistry",
    description:
      "ครอบคลุม 5 หมวดสาระหลัก เน้นความเข้าใจโครงสร้างสาร สมการเคมี การคำนวณ และแนวข้อสอบ A-Level",
    totalTracks: 5,
    totalChaptersPlanned: 13,
  },
};

export const TRACKS: Track[] = [
  // Physics (5 tracks)
  {
    slug: "mechanics",
    subjectId: "physics",
    title: "กลศาสตร์",
    englishTitle: "Mechanics",
    gradeRange: "ม.4",
    description:
      "การเคลื่อนที่แนวตรง สมดุลกล งาน พลังงาน โมเมนตัม และโพรเจกไทล์",
    order: 1,
  },
  {
    slug: "waves-optics",
    subjectId: "physics",
    title: "คลื่นและแสง",
    englishTitle: "Waves & Optics",
    gradeRange: "ม.5",
    description:
      "การเคลื่อนที่แบบฮาร์มอนิกอย่างง่าย คลื่นกล เสียง แสงเชิงคลื่น และแสงเชิงรังสี",
    order: 2,
  },
  {
    slug: "electricity-magnetism",
    subjectId: "physics",
    title: "ไฟฟ้าและแม่เหล็ก",
    englishTitle: "Electricity & Magnetism",
    gradeRange: "ม.5–ม.6",
    description:
      "ไฟฟ้าสถิต ไฟฟ้ากระแสตรง กฎของเคอร์ชอฟฟ์ แม่เหล็กไฟฟ้า และไฟฟ้ากระแสสลับ",
    order: 3,
  },
  {
    slug: "thermal-fluids",
    subjectId: "physics",
    title: "อุณหพลศาสตร์และของไหล",
    englishTitle: "Thermal & Fluids",
    gradeRange: "ม.6",
    description:
      "ความร้อน ทฤษฎีจลน์ของแก๊ส อุณหพลศาสตร์ ของแข็ง และพลศาสตร์ของไหล",
    order: 4,
  },
  {
    slug: "modern-physics",
    subjectId: "physics",
    title: "ฟิสิกส์แผนใหม่",
    englishTitle: "Modern Physics",
    gradeRange: "ม.6",
    description:
      "คลื่นแม่เหล็กไฟฟ้า ฟิสิกส์อะตอม ปรากฏการณ์โฟโตอิเล็กทริก และฟิสิกส์นิวเคลียร์",
    order: 5,
  },
  // Chemistry (5 tracks)
  {
    slug: "fundamentals-structure",
    subjectId: "chemistry",
    title: "พื้นฐานเคมีและโครงสร้างสาร",
    englishTitle: "Fundamentals & Structure",
    gradeRange: "ม.4",
    description:
      "ทักษะปฏิบัติการเคมี แบบจำลองอะตอม ตารางธาตุ และพันธะเคมี",
    order: 1,
  },
  {
    slug: "stoichiometry-gases",
    subjectId: "chemistry",
    title: "ปริมาณสัมพันธ์และสถานะสาร",
    englishTitle: "Stoichiometry & Gases",
    gradeRange: "ม.4–ม.5",
    description: "โมล สูตรเคมี สารละลาย ปริมาณสัมพันธ์ และกฎของแก๊ส",
    order: 2,
  },
  {
    slug: "kinetics-equilibrium",
    subjectId: "chemistry",
    title: "อัตรา สมดุล และกรด-เบส",
    englishTitle: "Kinetics, Equilibrium & Acid-Base",
    gradeRange: "ม.5",
    description:
      "อัตราการเกิดปฏิกิริยา ค่าคงที่สมดุล หลักเลอชาเตอลิเอ การคำนวณ pH และการไทเทรต",
    order: 3,
  },
  {
    slug: "electrochemistry",
    subjectId: "chemistry",
    title: "เคมีไฟฟ้า",
    englishTitle: "Electrochemistry",
    gradeRange: "ม.5",
    description:
      "เลขออกซิเดชัน ปฏิกิริยารีดอกซ์ เซลล์กัลวานิก และเซลล์อิเล็กโทรลิติก",
    order: 4,
  },
  {
    slug: "organic-polymers",
    subjectId: "chemistry",
    title: "เคมีอินทรีย์และพอลิเมอร์",
    englishTitle: "Organic & Polymers",
    gradeRange: "ม.6",
    description:
      "หมู่ฟังก์ชัน การเรียกชื่อ IUPAC ไอโซเมอร์ ปฏิกิริยาอินทรีย์ และพอลิเมอร์",
    order: 5,
  },
];

export const LESSONS: LessonItem[] = [
  // Physics
  {
    slug: "linear-motion",
    trackSlug: "mechanics",
    subjectId: "physics",
    title: "การเคลื่อนที่แนวตรงและกราฟ",
    summary: "วิเคราะห์กราฟ s-t, v-t, a-t สมการ SUVAT และการตกอิสระ",
    gradeLevel: "ม.4",
    tags: ["#ม4เทอม1", "#พื้นฐานแน่น", "#ALevel", "#ชีทสรุปPDF"],
    hasMdxContent: false,
  },
  {
    slug: "mechanical-equilibrium",
    trackSlug: "mechanics",
    subjectId: "physics",
    title: "บทที่ 4 สมดุลกล",
    summary:
      "สภาพสมดุล ศูนย์กลางมวล/ศูนย์ถ่วง สมดุลต่อการเลื่อนที่ โมเมนต์ สมดุลต่อการหมุน และเสถียรภาพ",
    gradeLevel: "ม.4",
    tags: [
      "#ม4เทอม2",
      "#พื้นฐานแน่น",
      "#ALevel",
      "#มีSimulation",
      "#เน้นคำนวณ",
      "#ชีทสรุปPDF",
    ],
    hasMdxContent: false,
    hasExtractedContent: true,
    problemCount: 60,
    hasSimulation: true,
    simulationKey: "force-equilibrium-lab",
    simulationKeys: ["force-equilibrium-lab", "torque-balance-lab"],
    sheetPdfPath: "physics/mechanical-equilibrium.pdf",
  },
  {
    slug: "work-and-energy",
    trackSlug: "mechanics",
    subjectId: "physics",
    title: "บทที่ 5 งานและกฎอนุรักษ์พลังงานกล",
    summary:
      "งานของแรงคงตัวและไม่คงตัว กำลัง พลังงานจลน์ พลังงานศักย์ และทฤษฎีบทงาน–พลังงานกล",
    gradeLevel: "ม.4",
    tags: ["#ม4เทอม2", "#ALevel", "#มีSimulation", "#เน้นคำนวณ", "#ชีทสรุปPDF"],
    hasMdxContent: false,
    hasExtractedContent: true,
    problemCount: 60,
    hasSimulation: true,
    simulationKey: "roller-coaster-energy-lab",
    simulationKeys: ["roller-coaster-energy-lab"],
    sheetPdfPath: "physics/work-and-energy.pdf",
  },
  {
    slug: "momentum-and-collisions",
    trackSlug: "mechanics",
    subjectId: "physics",
    title: "บทที่ 6 โมเมนตัมและการชน",
    summary:
      "โมเมนตัม การดล กราฟ F-t กฎอนุรักษ์โมเมนตัม และการชนแบบยืดหยุ่น/ไม่ยืดหยุ่น",
    gradeLevel: "ม.4",
    tags: ["#ม4เทอม2", "#ALevel", "#มีSimulation", "#เน้นคำนวณ", "#ชีทสรุปPDF"],
    hasMdxContent: false,
    hasExtractedContent: true,
    problemCount: 60,
    hasSimulation: true,
    simulationKey: "collision-lab",
    simulationKeys: ["collision-lab"],
    sheetPdfPath: "physics/momentum-and-collisions.pdf",
  },
  {
    slug: "projectile-motion",
    trackSlug: "mechanics",
    subjectId: "physics",
    title: "บทที่ 7 การเคลื่อนที่แนวโค้ง (โพรเจกไทล์และวงกลม)",
    summary:
      "การเคลื่อนที่แบบโพรเจกไทล์ การเคลื่อนที่แบบวงกลม แรงสู่ศูนย์กลาง ทางโค้ง และวงกลมแนวดิ่ง",
    gradeLevel: "ม.4",
    tags: ["#ม4เทอม2", "#ALevel", "#มีSimulation", "#เน้นคำนวณ", "#ชีทสรุปPDF"],
    hasMdxContent: true,
    hasExtractedContent: true,
    problemCount: 60,
    hasSimulation: true,
    simulationKey: "projectile-lab",
    simulationKeys: ["projectile-lab", "circular-motion-lab"],
    sheetPdfPath: "physics/projectile-motion.pdf",
  },
  {
    slug: "simple-harmonic-motion",
    trackSlug: "waves-optics",
    subjectId: "physics",
    title: "การเคลื่อนที่แบบฮาร์มอนิกอย่างง่าย (SHM)",
    summary: "ลูกตุ้มอย่างง่าย มวลติดปลายสปริง คาบ ความถี่ และเฟส",
    gradeLevel: "ม.5",
    tags: ["#ม5เทอม1", "#ALevel", "#เน้นคำนวณ"],
    hasMdxContent: false,
  },
  {
    slug: "wave-optics-interference",
    trackSlug: "waves-optics",
    subjectId: "physics",
    title: "แสงเชิงคลื่น: สลิตคู่ สลิตเดี่ยว และเกรตติง",
    summary: "การแทรกสอดและเลี้ยวเบนของแสง การหาตำแหน่งแถบสว่าง–แถบมืด",
    gradeLevel: "ม.5",
    tags: ["#ม5เทอม1", "#ALevel", "#ชีทสรุปPDF"],
    hasMdxContent: false,
  },
  {
    slug: "dc-circuits",
    trackSlug: "electricity-magnetism",
    subjectId: "physics",
    title: "ไฟฟ้ากระแสตรงและกฎของเคอร์ชอฟฟ์",
    summary: "การต่อตัวต้านทาน กฎของโอห์ม กฎของเคอร์ชอฟฟ์ มิเตอร์ และกำลังไฟฟ้า",
    gradeLevel: "ม.5",
    tags: ["#ม5เทอม2", "#ALevel", "#เน้นคำนวณ"],
    hasMdxContent: false,
  },
  {
    slug: "ideal-gas-thermodynamics",
    trackSlug: "thermal-fluids",
    subjectId: "physics",
    title: "ความร้อน แก๊สอุดมคติ และอุณหพลศาสตร์",
    summary: "ทฤษฎีจลน์ของแก๊ส พลังงานภายใน และกฎข้อที่ 1 ของอุณหพลศาสตร์",
    gradeLevel: "ม.6",
    tags: ["#ม6เทอม1", "#ALevel", "#เน้นคำนวณ"],
    hasMdxContent: false,
  },
  {
    slug: "photoelectric-atomic",
    trackSlug: "modern-physics",
    subjectId: "physics",
    title: "ฟิสิกส์อะตอมและปรากฏการณ์โฟโตอิเล็กทริก",
    summary: "แบบจำลองอะตอมของโบร์ ฟังก์ชันงาน ศักย์หยุดยั้ง และความยาวคลื่นเดอบรอยล์",
    gradeLevel: "ม.6",
    tags: ["#ม6เทอม2", "#ALevel", "#ชีทสรุปPDF"],
    hasMdxContent: false,
  },

  // Chemistry
  {
    slug: "atomic-structure-periodic",
    trackSlug: "fundamentals-structure",
    subjectId: "chemistry",
    title: "อะตอม การจัดเรียงอิเล็กตรอน และตารางธาตุ",
    summary: "จัดเรียงอิเล็กตรอนในระดับพลังงานย่อย และแนวโน้ม IE, EN, ขนาดอะตอม",
    gradeLevel: "ม.4",
    tags: ["#ม4เทอม1", "#พื้นฐานแน่น", "#ALevel"],
    hasMdxContent: false,
  },
  {
    slug: "chemical-bonding-vsepr",
    trackSlug: "fundamentals-structure",
    subjectId: "chemistry",
    title: "พันธะเคมีและรูปร่างโมเลกุล (VSEPR)",
    summary: "พันธะไอออนิก โครงสร้างลิวอิส รูปร่างโมเลกุลโคเวเลนต์ และสภาพขั้ว",
    gradeLevel: "ม.4",
    tags: ["#ม4เทอม1", "#พื้นฐานแน่น", "#ALevel", "#ชีทสรุปPDF"],
    hasMdxContent: false,
  },
  {
    slug: "mole-and-chemical-formulas",
    trackSlug: "stoichiometry-gases",
    subjectId: "chemistry",
    title: "บทที่ 4 โมลและสูตรเคมี",
    summary:
      "มวลอะตอม มวลโมเลกุล โมล ปริมาตรแก๊สที่ STP กฎสัดส่วนคงที่ สูตรเอมพิริคัล และแฟกเตอร์เปลี่ยนหน่วย",
    gradeLevel: "ม.4",
    tags: [
      "#ม4เทอม2",
      "#พื้นฐานแน่น",
      "#ALevel",
      "#มีSimulation",
      "#เน้นคำนวณ",
      "#ชีทสรุปPDF",
    ],
    hasMdxContent: false,
    hasExtractedContent: true,
    problemCount: 91,
    hasSimulation: true,
    simulationKey: "mole-converter-lab",
    simulationKeys: ["mole-converter-lab"],
    sheetPdfPath: "chemistry/mole-and-chemical-formulas.pdf",
  },
  {
    slug: "solutions",
    trackSlug: "stoichiometry-gases",
    subjectId: "chemistry",
    title: "บทที่ 5 สารละลาย",
    summary:
      "หน่วยร้อยละ ppm/ppb โมลาริตี โมแลลิตี เศษส่วนโมล การเจือจาง ผสมสารละลาย และสมบัติคอลลิเกทีฟ",
    gradeLevel: "ม.4",
    tags: ["#ม4เทอม2", "#ALevel", "#มีSimulation", "#เน้นคำนวณ", "#ชีทสรุปPDF"],
    hasMdxContent: false,
    hasExtractedContent: true,
    problemCount: 79,
    hasSimulation: true,
    simulationKey: "dilution-lab",
    simulationKeys: ["dilution-lab", "colligative-lab"],
    sheetPdfPath: "chemistry/solutions.pdf",
  },
  {
    slug: "gas-laws",
    trackSlug: "stoichiometry-gases",
    subjectId: "chemistry",
    title: "แก๊สและสมบัติของแก๊ส",
    summary: "กฎแก๊สอุดมคติ กฎความดันย่อยของดอลตัน และการแพร่ของแก๊ส (เกรแฮม)",
    gradeLevel: "ม.5",
    tags: ["#ม5เทอม1", "#ALevel", "#เน้นคำนวณ"],
    hasMdxContent: false,
  },
  {
    slug: "acid-base-titration",
    trackSlug: "kinetics-equilibrium",
    subjectId: "chemistry",
    title: "กรด-เบส บัฟเฟอร์ และการไทเทรต",
    summary: "ทฤษฎีกรด-เบส การคำนวณ pH สารละลายบัฟเฟอร์ และกราฟจุดสมมูล",
    gradeLevel: "ม.5",
    tags: ["#ม5เทอม2", "#ALevel", "#มีSimulation", "#เน้นคำนวณ", "#ชีทสรุปPDF"],
    hasMdxContent: true,
    hasSimulation: true,
    simulationKey: "titration-curve-lab",
    simulationKeys: ["titration-curve-lab"],
    sheetPdfPath: "chemistry/acid-base-titration.pdf",
  },
  {
    slug: "galvanic-redox",
    trackSlug: "electrochemistry",
    subjectId: "chemistry",
    title: "ปฏิกิริยารีดอกซ์และเซลล์กัลวานิก",
    summary: "การดุลสมการรีดอกซ์ ค่าศักย์ไฟฟ้ามาตรฐาน E° และแผนภาพเซลล์ไฟฟ้าเคมี",
    gradeLevel: "ม.5",
    tags: ["#ม5เทอม2", "#ALevel", "#เน้นคำนวณ"],
    hasMdxContent: false,
  },
  {
    slug: "organic-functional-groups",
    trackSlug: "organic-polymers",
    subjectId: "chemistry",
    title: "หมู่ฟังก์ชันและการเรียกชื่อสารอินทรีย์ (IUPAC)",
    summary: "การจำแนกหมู่ฟังก์ชัน ไอโซเมอร์โครงสร้าง และปฏิกิริยาพื้นฐานของสารอินทรีย์",
    gradeLevel: "ม.6",
    tags: ["#ม6เทอม1", "#ALevel", "#ชีทสรุปPDF"],
    hasMdxContent: false,
  },
];

export const FILTER_TAGS = [
  "#ALevel",
  "#มีSimulation",
  "#ชีทสรุปPDF",
  "#เน้นคำนวณ",
  "#พื้นฐานแน่น",
] as const;

export function isLessonReady(lesson: LessonItem): boolean {
  return Boolean(lesson.hasMdxContent || lesson.hasExtractedContent);
}

export function getTrack(subjectId: SubjectId, trackSlug: string): Track | undefined {
  return TRACKS.find(
    (t) => t.subjectId === subjectId && t.slug === trackSlug
  );
}

export function getLesson(
  subjectId: SubjectId,
  trackSlug: string,
  lessonSlug: string
): LessonItem | undefined {
  return LESSONS.find(
    (l) =>
      l.subjectId === subjectId &&
      l.trackSlug === trackSlug &&
      l.slug === lessonSlug
  );
}
