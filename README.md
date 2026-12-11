# SciTutor Web — สื่อการสอนฟิสิกส์และเคมี ม.ปลาย (MVP)

เว็บไซต์สื่อการสอนวิชาฟิสิกส์และเคมีระดับ ม.4–ม.6 สำหรับใช้ประกอบการสอนพิเศษและเตรียมสอบ A-Level พัฒนาด้วย **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MDX**, **KaTeX + mhchem**, และ **Supabase**

## โครงสร้างโปรเจกต์ (Phase 1 & Phase 2)

```plaintext
sci-tutor-web/
├── content/                         # บทเรียนรูปแบบ MDX (รองรับสมการ KaTeX และ \ce{...})
│   ├── physics/mechanics/projectile-motion.mdx
│   └── chemistry/kinetics-equilibrium/acid-base-titration.mdx
├── supabase/migrations/             # สคริปต์ SQL สำหรับตั้งค่า Supabase ตามลำดับ
│   ├── 0001_initial_schema.sql      # ตารางหลัก 9 ตาราง + trigger สร้าง profile อัตโนมัติ
│   ├── 0002_rls_policies.sql        # Row Level Security + private bucket 'sheets'
│   └── 0003_seed_curriculum.sql     # ข้อมูลตั้งต้น 2 วิชา 10 หมวด แท็ก และบทเรียน
├── src/
│   ├── proxy.ts                     # Next.js 16 Proxy สำหรับรีเฟรช Session และป้องกันสิทธิ์
│   ├── app/
│   │   ├── page.tsx                 # หน้าแรกแนะนำระบบและวิชาหลัก
│   │   ├── courses/                 # สารบัญบทเรียนพร้อมตัวกรอง + ตัวอย่างบทเรียน MDX
│   │   ├── login/page.tsx           # หน้าเข้าสู่ระบบและสมัครสมาชิก
│   │   ├── auth/callback/route.ts   # OAuth / Email confirmation callback
│   │   ├── auth/signout/route.ts    # ออกจากระบบ
│   │   ├── dashboard/page.tsx       # แดชบอร์ดผู้เรียน (คอร์สที่ลงทะเบียน + ประวัติคะแนน)
│   │   └── learn/[subject]/[track]/[lesson]/page.tsx # ห้องเรียนออนไลน์ตรวจสิทธิ์
│   ├── components/
│   │   ├── auth/LoginForm.tsx
│   │   ├── CourseCatalog.tsx
│   │   └── mdx/ScienceCallouts.tsx
│   ├── data/curriculum.ts
│   ├── lib/
│   │   ├── mdx.ts
│   │   └── supabase/{config,client,server,middleware}.ts
│   └── types/database.types.ts
```

## การรันบนเครื่อง (Local Development)

```bash
npm install
npm run dev
```

เปิดเบราว์เซอร์ไปที่ [http://localhost:3000](http://localhost:3000)

*(หากยังไม่ได้ตั้งค่า `.env.local` เว็บไซต์ยังสามารถเปิดดูหน้าแรก `/courses`, `/login`, `/dashboard` และบทเรียนตัวอย่างได้ในโหมดพรีวิวโดยไม่ error)*

## Phase 2: การเชื่อมต่อ Supabase

1. สร้างโปรเจกต์ใหม่บน [Supabase](https://supabase.com)
2. เปิด **SQL Editor** ใน Supabase แล้วรันไฟล์ในโฟลเดอร์ `supabase/migrations/` เรียงตามลำดับ:
   - `0001_initial_schema.sql`
   - `0002_rls_policies.sql`
   - `0003_seed_curriculum.sql`
3. คัดลอก `.env.local.example` เป็น `.env.local` แล้วใส่ค่าจริงจาก **Project Settings → API**:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
4. ใน **Authentication → URL Configuration** ของ Supabase ให้เพิ่ม Redirect URL:
   - `http://localhost:3000/auth/callback` (สำหรับเครื่องตัวเอง)
   - `https://<your-vercel-domain>/auth/callback` (สำหรับเว็บออนไลน์)

## การนำขึ้น GitHub และ Deploy ออนไลน์ (Vercel)

1. Push โค้ดขึ้น GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/sci-tutor-web.git
   git push -u origin main
   ```
2. นำเข้า Repository ใน [Vercel](https://vercel.com) (Framework Preset: Next.js)
3. ใส่ Environment Variables (`NEXT_PUBLIC_SUPABASE_URL` และ `NEXT_PUBLIC_SUPABASE_ANON_KEY`) ในหน้าตั้งค่าของ Vercel ก่อน Deploy

## แผนการพัฒนาเฟสถัดไป

- **Phase 3:** เชื่อมต่อสื่อจำลองเชิงโต้ตอบ (`SimulationRegistry`), ชีทสรุป PDF (Signed URL) และระบบทำข้อสอบ (`QuizEngine`)
- **Phase 4:** นำเข้าเนื้อหาต้นแบบ ทดสอบบน iPad/มือถือ และเปิดใช้งานสอนจริง
