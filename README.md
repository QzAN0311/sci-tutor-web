# SciTutor Web — สื่อการสอนฟิสิกส์และเคมี ม.ปลาย (MVP)

เว็บไซต์สื่อการสอนวิชาฟิสิกส์และเคมีระดับ ม.4–ม.6 สำหรับใช้ประกอบการสอนพิเศษและเตรียมสอบ A-Level พัฒนาด้วย **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MDX**, **KaTeX + mhchem**, และ **Supabase**

## เนื้อหาและฟีเจอร์ปัจจุบัน (Phase 1–3)

- **คลังบทเรียนพร้อมใช้งาน 7 บท** (สกัดเฉพาะเนื้อหาสรุปและโจทย์แบบฝึกหัดรวม **410 ข้อ** จากคลังเดิม `PhysicsByQzAN.github.io` และ `ChemistryByQzAN.github.io` + บทเรียน MDX ตัวอย่าง):
  - **ฟิสิกส์ (240 โจทย์ + สรุปเนื้อหา 4 บท):** สมดุลกล (บทที่ 4), งานและพลังงาน (บทที่ 5), โมเมนตัมและการชน (บทที่ 6), การเคลื่อนที่แนวโค้ง/โพรเจกไทล์ (บทที่ 7)
  - **เคมี (170 โจทย์ + สรุปเนื้อหา 2 บท + บทตัวอย่าง ม.5):** โมลและสูตรเคมี (บทที่ 4), สารละลาย (บทที่ 5), กรด-เบสและการไทเทรต (MDX)
- **ระบบฝึกทำโจทย์ (`PracticeWorkspace`):** สลับชุดโจทย์ ค้นหา กรองหัวข้อ ตรวจคำตอบตัวเลขทันที พร้อมเฉลยวิธีทำทีละขั้นตอน และบันทึกคะแนนลง Supabase
- **ห้องทดลองเสมือน (`SimulationRegistry`):** `ProjectileLab`, `DilutionLab` ($C_1V_1 = C_2V_2$) และ `TitrationCurveLab`
- **ชีทสรุป PDF (`PdfSheetViewer`):** พิมพ์/บันทึกเป็น PDF จากหน้าสรุป และรองรับ Signed URL จาก Supabase Storage

## โครงสร้างโปรเจกต์

```plaintext
sci-tutor-web/
├── content/                         # บทเรียน MDX (รองรับ KaTeX และ \ce{...})
├── scripts/
│   └── extract-legacy-content.mjs   # สคริปต์สกัดเนื้อหาและโจทย์ 410 ข้อเป็น JSON
├── supabase/migrations/             # สคริปต์ SQL สำหรับตั้งค่า Supabase ตามลำดับ
│   ├── 0001_initial_schema.sql
│   ├── 0002_rls_policies.sql
│   └── 0003_seed_curriculum.sql
├── src/
│   ├── proxy.ts                     # Next.js 16 Proxy สำหรับ Session และเส้นทางป้องกันสิทธิ์
│   ├── data/extracted/*.json        # เนื้อหาและโจทย์ที่สกัดแล้ว 6 บท (410 ข้อ)
│   ├── components/
│   │   ├── science/                 # LessonView, StudyNotesViewer, PracticeWorkspace, PdfSheetViewer
│   │   └── simulations/             # SimulationRegistry, ProjectileLab, DilutionLab, TitrationCurveLab
│   └── app/                         # /, /courses, /login, /dashboard, /learn/...
```

## การรันบนเครื่อง (Local Development)

```bash
npm install
npm run dev
```

เปิดเบราว์เซอร์ไปที่ [http://localhost:3000](http://localhost:3000)

*(หากต้องการสกัดข้อมูลจากคลังต้นฉบับใหม่อีกครั้ง ให้รัน `node scripts/extract-legacy-content.mjs`)*

## การเชื่อมต่อ Supabase (Phase 2)

1. สร้างโปรเจกต์ใหม่บน [Supabase](https://supabase.com)
2. เปิด **SQL Editor** แล้วรันไฟล์ใน `supabase/migrations/` ตามลำดับ (`0001` → `0002` → `0003`)
3. คัดลอก `.env.local.example` เป็น `.env.local` แล้วใส่ `NEXT_PUBLIC_SUPABASE_URL` และ `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. เพิ่ม Redirect URL `http://localhost:3000/auth/callback` (และโดเมน Vercel) ใน **Authentication → URL Configuration**

## Phase 4: เช็กลิสต์ก่อนเปิดใช้งานจริง (GitHub → Supabase → Vercel)

1. **นำโค้ดขึ้น GitHub:**
   ```bash
   git remote add origin https://github.com/<your-username>/sci-tutor-web.git
   git push -u origin main
   ```
   *(GitHub Actions CI ใน `.github/workflows/ci.yml` จะตรวจ `npm run lint` และ `npm run build` ให้อัตโนมัติ)*
2. **ตั้งสิทธิ์ผู้สอน (Tutor) ใน Supabase SQL Editor:**
   ```sql
   UPDATE public.profiles
   SET role = 'tutor'
   WHERE id = '<your-auth-user-uuid>';
   ```
3. **เปิดสิทธิ์คอร์สให้นักเรียนรายคน:**
   ```sql
   INSERT INTO public.enrollments (user_id, subject_id)
   SELECT '<student-auth-user-uuid>', id
   FROM public.subjects
   WHERE slug IN ('physics', 'chemistry')
   ON CONFLICT (user_id, subject_id) DO NOTHING;
   ```
4. **Deploy ออนไลน์บน Vercel:**
   - Import repository `sci-tutor-web` ใน [Vercel](https://vercel.com) (Framework Preset: Next.js)
   - ตั้งค่า Environment Variables `NEXT_PUBLIC_SUPABASE_URL` และ `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Deploy และนำโดเมนจริงไปเพิ่มใน Supabase **Authentication → URL Configuration** (`https://<your-domain>/auth/callback`)

