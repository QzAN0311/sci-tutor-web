# SciTutor Web — สื่อการสอนฟิสิกส์และเคมี ม.ปลาย (MVP Phase 1)

เว็บไซต์สื่อการสอนวิชาฟิสิกส์และเคมีระดับ ม.4–ม.6 สำหรับใช้ประกอบการสอนพิเศษและเตรียมสอบ A-Level พัฒนาด้วย **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MDX**, และ **KaTeX + mhchem**

## โครงสร้างโปรเจกต์ (Phase 1)

```plaintext
sci-tutor-web/
├── content/                         # บทเรียนรูปแบบ MDX (รองรับสมการ KaTeX และ \ce{...})
│   ├── physics/mechanics/projectile-motion.mdx
│   └── chemistry/kinetics-equilibrium/acid-base-titration.mdx
├── src/
│   ├── app/
│   │   ├── page.tsx                 # หน้าแรกแนะนำระบบและวิชาหลัก
│   │   ├── courses/page.tsx         # หน้าสารบัญบทเรียนพร้อมตัวกรอง
│   │   └── courses/[subject]/[track]/[lesson]/page.tsx  # หน้าบทเรียน MDX + KaTeX
│   ├── components/
│   │   ├── CourseCatalog.tsx        # ระบบกรองบทเรียนตามวิชา ชั้นปี แท็ก และคำค้นหา
│   │   └── mdx/ScienceCallouts.tsx  # กล่อง FormulaBox และ ConceptNote สำหรับ MDX
│   ├── data/curriculum.ts           # ข้อมูลรายวิชา 5 หมวดต่อวิชา และรายการบทเรียน
│   └── lib/mdx.ts                   # ตัวแปลง MDX พร้อม remark-math + rehype-katex + mhchem
```

## การรันบนเครื่อง (Local Development)

```bash
npm install
npm run dev
```

เปิดเบราว์เซอร์ไปที่ [http://localhost:3000](http://localhost:3000)

## การนำขึ้น GitHub และ Deploy ออนไลน์ (Vercel)

1. สร้าง Repository ใหม่บน GitHub (เช่น `sci-tutor-web`)
2. เชื่อมต่อ remote แล้ว push โค้ดขึ้น GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/sci-tutor-web.git
   git push -u origin main
   ```
3. นำเข้า Repository ใน [Vercel](https://vercel.com) เพื่อ Deploy อัตโนมัติ (Framework Preset: Next.js)

## แผนการพัฒนาเฟสถัดไป

- **Phase 2:** เชื่อมต่อ Supabase (PostgreSQL + Auth + RLS) และระบบสมาชิก
- **Phase 3:** เชื่อมต่อสื่อจำลองเชิงโต้ตอบ (Interactive Labs), ชีทสรุป PDF และระบบทำข้อสอบ (`QuizEngine`)
- **Phase 4:** นำเข้าเนื้อหาต้นแบบ ทดสอบบน iPad/มือถือ และเปิดใช้งานสอนจริง
