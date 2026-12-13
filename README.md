# SciTutor Web — สื่อการสอนฟิสิกส์และเคมี ม.ปลาย (Open Access)

เว็บไซต์สื่อการสอนวิชาฟิสิกส์และเคมีระดับ ม.4–ม.6 สำหรับใช้ประกอบการสอนพิเศษและเตรียมสอบ A-Level พัฒนาด้วย **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MDX**, และ **KaTeX + mhchem** — **เปิดให้เข้าเรียนได้ทุกบทโดยไม่ต้องเข้าสู่ระบบ (No Login Required)**

## เนื้อหาและฟีเจอร์ปัจจุบัน

- **คลังบทเรียนพร้อมใช้งาน 6 บท** (สกัดเฉพาะเนื้อหาสรุปและโจทย์แบบฝึกหัดรวม **410 ข้อ** จากคลังเดิม `PhysicsByQzAN.github.io` และ `ChemistryByQzAN.github.io`):
  - **ฟิสิกส์ (240 โจทย์ + สรุปเนื้อหา 4 บท):** สมดุลกล (บทที่ 4), งานและพลังงาน (บทที่ 5), โมเมนตัมและการชน (บทที่ 6), การเคลื่อนที่แนวโค้ง/โพรเจกไทล์ (บทที่ 7)
  - **เคมี (170 โจทย์ + สรุปเนื้อหา 2 บท):** โมลและสูตรเคมี (บทที่ 4), สารละลาย (บทที่ 5)
- **ระบบฝึกทำโจทย์ (`PracticeWorkspace`):** สลับชุดโจทย์ ค้นหา กรองหัวข้อ ตรวจคำตอบตัวเลขทันที พร้อมเฉลยวิธีทำทีละขั้นตอนแบบ LaTeX
- **ห้องทดลองเสมือน (`SimulationRegistry`):** 9 Interactive Labs พร้อมแอนิเมชันฝังในหัวข้อย่อย (`ForceEquilibriumLab`, `TorqueBalanceLab`, `RollerCoasterEnergyLab`, `CollisionLab`, `ProjectileLab`, `CircularMotionLab`, `MoleConverterLab`, `DilutionLab`, `ColligativeLab`)
- **ชีทสรุปและชีทแบบฝึกหัด PDF (`PdfSheetViewer` / `PracticeWorkspace`):** ให้บริการไฟล์ PDF สำเร็จรูปขนาด A4 ที่จัดหน้าแบบไม่ตัดครึ่งหัวข้อ/โจทย์ไว้ใน `public/sheets/` รวม **38 ไฟล์** (ชีทสรุป 6 บท + ชีทเฉพาะแบบฝึกหัด 16 ชุด โดยฟิสิกส์จัดหน้าละ 2 ข้อพื้นที่ว่างไร้เส้นบรรทัด + ชีทแบบรวมเนื้อหาและแบบฝึกหัดแทรกตามหัวข้อ 16 ชุด)

## โครงสร้างโปรเจกต์

```plaintext
sci-tutor-web/
├── content/                         # บทเรียน MDX (รองรับ KaTeX และ \ce{...})
├── public/sheets/                   # ไฟล์ PDF สำเร็จรูป 38 ไฟล์ (สรุป 6 + แบบฝึกหัด 16 + รวมเนื้อหา+โจทย์ 16)
├── scripts/
│   ├── extract-legacy-content.mjs   # สคริปต์สกัดเนื้อหาและโจทย์ 410 ข้อเป็น JSON
│   └── generate-lesson-pdfs.mjs     # สคริปต์สร้างไฟล์ PDF สำเร็จรูปลง public/sheets/
├── src/
│   ├── proxy.ts                     # Next.js 16 Proxy (redirect /login -> /courses)
│   ├── data/extracted/*.json        # เนื้อหาและโจทย์ที่สกัดแล้ว 6 บท (410 ข้อ)
│   ├── components/
│   │   ├── science/                 # LessonView, StudyNotesViewer, PracticeWorkspace, PdfSheetViewer
│   │   └── simulations/             # SimulationRegistry, ProjectileLab, DilutionLab, TitrationCurveLab
│   └── app/                         # /, /courses, /dashboard, /learn/... (เปิดสาธารณะทุกหน้า)
```

## การรันบนเครื่อง (Local Development)

```bash
npm install
npm run dev
```

เปิดเบราว์เซอร์ไปที่ [http://localhost:3000](http://localhost:3000)

*(หากต้องการสกัดข้อมูลใหม่อีกครั้ง ให้รัน `npm run extract` และหากต้องการสร้างไฟล์ PDF สำเร็จรูปใหม่ขณะที่เซิร์ฟเวอร์รันอยู่บนพอร์ต 3000 ให้รัน `npm run generate-pdfs`)*

## การนำขึ้น GitHub และ Deploy ออนไลน์ (Vercel)

ไม่ต้องตั้งค่า Environment Variables เพิ่มเติม สามารถ Deploy ได้ทันที:

1. **นำโค้ดขึ้น GitHub:**
   ```bash
   git remote add origin https://github.com/<your-username>/sci-tutor-web.git
   git push -u origin main
   ```
   *(GitHub Actions CI ใน `.github/workflows/ci.yml` จะตรวจ `npm run lint` และ `npm run build` ให้อัตโนมัติ)*
2. **Deploy บน Vercel:**
   - Import repository `sci-tutor-web` ใน [Vercel](https://vercel.com) (Framework Preset: Next.js) แล้วกด **Deploy** ได้ทันที
