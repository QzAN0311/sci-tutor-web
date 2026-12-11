-- Phase 2: Idempotent Curriculum Seed Data

-- 1. Subjects
INSERT INTO public.subjects (slug, title, description)
VALUES
  ('physics', 'ฟิสิกส์', 'ครอบคลุม 5 หมวดสาระหลักตามหลักสูตร สสวท. และแนวข้อสอบฟิสิกส์ประยุกต์ A-Level'),
  ('chemistry', 'เคมี', 'ครอบคลุม 5 หมวดสาระหลัก เน้นความเข้าใจโครงสร้างสาร สมการเคมี การคำนวณ และแนวข้อสอบ A-Level')
ON CONFLICT (slug) DO NOTHING;

-- 2. Tracks (5 Physics + 5 Chemistry)
INSERT INTO public.tracks (subject_id, slug, title, order_index)
SELECT s.id, v.slug, v.title, v.order_index
FROM public.subjects s
JOIN (
  VALUES
    ('physics', 'mechanics', 'กลศาสตร์', 1),
    ('physics', 'waves-optics', 'คลื่นและแสง', 2),
    ('physics', 'electricity-magnetism', 'ไฟฟ้าและแม่เหล็ก', 3),
    ('physics', 'thermal-fluids', 'อุณหพลศาสตร์และของไหล', 4),
    ('physics', 'modern-physics', 'ฟิสิกส์แผนใหม่', 5),
    ('chemistry', 'fundamentals-structure', 'พื้นฐานเคมีและโครงสร้างสาร', 1),
    ('chemistry', 'stoichiometry-gases', 'ปริมาณสัมพันธ์และสถานะสาร', 2),
    ('chemistry', 'kinetics-equilibrium', 'อัตรา สมดุล และกรด-เบส', 3),
    ('chemistry', 'electrochemistry', 'เคมีไฟฟ้า', 4),
    ('chemistry', 'organic-polymers', 'เคมีอินทรีย์และพอลิเมอร์', 5)
) AS v(subject_slug, slug, title, order_index)
  ON s.slug = v.subject_slug
ON CONFLICT (subject_id, slug) DO NOTHING;

-- 3. Tags
INSERT INTO public.tags (slug, label, category)
VALUES
  ('a-level', '#ALevel', 'exam'),
  ('has-sim', '#มีSimulation', 'media'),
  ('pdf-sheet', '#ชีทสรุปPDF', 'media'),
  ('calculation', '#เน้นคำนวณ', 'exam'),
  ('fundamentals', '#พื้นฐานแน่น', 'exam'),
  ('m4-t1', '#ม4เทอม1', 'grade'),
  ('m4-t2', '#ม4เทอม2', 'grade'),
  ('m5-t1', '#ม5เทอม1', 'grade'),
  ('m5-t2', '#ม5เทอม2', 'grade'),
  ('m6-t1', '#ม6เทอม1', 'grade'),
  ('m6-t2', '#ม6เทอม2', 'grade')
ON CONFLICT (slug) DO NOTHING;

-- 4. Lessons (matching src/data/curriculum.ts)
INSERT INTO public.lessons (track_id, slug, title, grade_level, order_index, mdx_slug, simulation_key, is_free_preview)
SELECT t.id, v.slug, v.title, v.grade_level, v.order_index, v.mdx_slug, v.simulation_key, v.is_free_preview
FROM public.tracks t
JOIN public.subjects s ON s.id = t.subject_id
JOIN (
  VALUES
    ('physics', 'mechanics', 'linear-motion', 'การเคลื่อนที่แนวตรงและกราฟ', 'ม.4', 1, 'physics/mechanics/linear-motion', 'linear-motion-lab', false),
    ('physics', 'mechanics', 'projectile-motion', 'การเคลื่อนที่แบบโพรเจกไทล์', 'ม.4', 2, 'physics/mechanics/projectile-motion', 'projectile-lab', true),
    ('physics', 'mechanics', 'work-and-energy', 'งานและกฎอนุรักษ์พลังงานกล', 'ม.4', 3, 'physics/mechanics/work-and-energy', 'work-energy-lab', false),
    ('physics', 'waves-optics', 'simple-harmonic-motion', 'การเคลื่อนที่แบบฮาร์มอนิกอย่างง่าย (SHM)', 'ม.5', 1, 'physics/waves-optics/simple-harmonic-motion', 'shm-lab', false),
    ('physics', 'waves-optics', 'wave-optics-interference', 'แสงเชิงคลื่น: สลิตคู่ สลิตเดี่ยว และเกรตติง', 'ม.5', 2, 'physics/waves-optics/wave-optics-interference', NULL, false),
    ('physics', 'electricity-magnetism', 'dc-circuits', 'ไฟฟ้ากระแสตรงและกฎของเคอร์ชอฟฟ์', 'ม.5', 1, 'physics/electricity-magnetism/dc-circuits', 'circuit-builder', false),
    ('physics', 'thermal-fluids', 'ideal-gas-thermodynamics', 'ความร้อน แก๊สอุดมคติ และอุณหพลศาสตร์', 'ม.6', 1, 'physics/thermal-fluids/ideal-gas-thermodynamics', NULL, false),
    ('physics', 'modern-physics', 'photoelectric-atomic', 'ฟิสิกส์อะตอมและปรากฏการณ์โฟโตอิเล็กทริก', 'ม.6', 1, 'physics/modern-physics/photoelectric-atomic', 'photoelectric-lab', false),
    ('chemistry', 'fundamentals-structure', 'atomic-structure-periodic', 'อะตอม การจัดเรียงอิเล็กตรอน และตารางธาตุ', 'ม.4', 1, 'chemistry/fundamentals-structure/atomic-structure-periodic', 'periodic-lab', false),
    ('chemistry', 'fundamentals-structure', 'chemical-bonding-vsepr', 'พันธะเคมีและรูปร่างโมเลกุล (VSEPR)', 'ม.4', 2, 'chemistry/fundamentals-structure/chemical-bonding-vsepr', NULL, false),
    ('chemistry', 'stoichiometry-gases', 'mole-and-stoichiometry', 'โมล สารละลาย และปริมาณสัมพันธ์', 'ม.4', 1, 'chemistry/stoichiometry-gases/mole-and-stoichiometry', 'equation-balancer', false),
    ('chemistry', 'stoichiometry-gases', 'gas-laws', 'แก๊สและสมบัติของแก๊ส', 'ม.5', 2, 'chemistry/stoichiometry-gases/gas-laws', NULL, false),
    ('chemistry', 'kinetics-equilibrium', 'acid-base-titration', 'กรด-เบส บัฟเฟอร์ และการไทเทรต', 'ม.5', 1, 'chemistry/kinetics-equilibrium/acid-base-titration', 'titration-curve-lab', true),
    ('chemistry', 'electrochemistry', 'galvanic-redox', 'ปฏิกิริยารีดอกซ์และเซลล์กัลวานิก', 'ม.5', 1, 'chemistry/electrochemistry/galvanic-redox', NULL, false),
    ('chemistry', 'organic-polymers', 'organic-functional-groups', 'หมู่ฟังก์ชันและการเรียกชื่อสารอินทรีย์ (IUPAC)', 'ม.6', 1, 'chemistry/organic-polymers/organic-functional-groups', NULL, false)
) AS v(subject_slug, track_slug, slug, title, grade_level, order_index, mdx_slug, simulation_key, is_free_preview)
  ON s.slug = v.subject_slug AND t.slug = v.track_slug
ON CONFLICT (track_id, slug) DO NOTHING;

-- 5. Link Tags for the 2 free-preview demo lessons
INSERT INTO public.lesson_tags (lesson_id, tag_id)
SELECT l.id, tg.id
FROM public.lessons l
JOIN public.tags tg ON tg.label = ANY(
  CASE l.slug
    WHEN 'projectile-motion' THEN ARRAY['#ม4เทอม2', '#ALevel', '#มีSimulation', '#เน้นคำนวณ', '#ชีทสรุปPDF']
    WHEN 'acid-base-titration' THEN ARRAY['#ม5เทอม2', '#ALevel', '#มีSimulation', '#เน้นคำนวณ', '#ชีทสรุปPDF']
    ELSE ARRAY[]::TEXT[]
  END
)
WHERE l.slug IN ('projectile-motion', 'acid-base-titration')
ON CONFLICT DO NOTHING;
