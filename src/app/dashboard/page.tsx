import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Atom,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  GraduationCap,
  LogOut,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { isLessonReady, LESSONS } from "@/data/curriculum";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "แดชบอร์ดผู้เรียน | SciTutor",
  description: "สรุปสิทธิ์คอร์สเรียนและผลคะแนนแบบฝึกหัดของผู้เรียน",
};

interface EnrollmentWithSubject {
  id: string;
  subject_id: number;
  expires_at: string | null;
  subjects: {
    slug: string;
    title: string;
    description: string | null;
  } | null;
}

interface QuizAttemptSummary {
  id: string;
  score: number;
  total_questions: number;
  completed_at: string;
  lessons: {
    title: string;
    slug: string;
  } | null;
}

async function DashboardContent() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-xs">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
            <div>
              <h1 className="text-xl font-bold text-amber-950">
                แดชบอร์ดผู้เรียน (ยังไม่ได้เชื่อมต่อ Supabase)
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-amber-900">
                โครงสร้างระบบสมาชิกและการป้องกันสิทธิ์หน้า{" "}
                <code className="font-mono">/dashboard</code> และ{" "}
                <code className="font-mono">/learn/*</code> พร้อมใช้งานแล้ว
                หากต้องการเปิดใช้ระบบล็อกอินจริง ให้เพิ่มค่า{" "}
                <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> และ{" "}
                <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
                ในไฟล์ <code className="font-mono">.env.local</code> แล้วรันสคริปต์ใน{" "}
                <code className="font-mono">supabase/migrations/</code>
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-900 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800"
                >
                  ไปที่สารบัญบทเรียน
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/learn/physics/mechanics/projectile-motion"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                >
                  ดูตัวอย่างห้องเรียนฟิสิกส์
                </Link>
                <Link
                  href="/learn/chemistry/kinetics-equilibrium/acid-base-titration"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                >
                  ดูตัวอย่างห้องเรียนเคมี
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect("/login?next=/dashboard");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const [{ data: profile }, { data: enrollments }, { data: attempts }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, role, grade_level")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("enrollments")
        .select("id, subject_id, expires_at, subjects(slug, title, description)")
        .eq("user_id", user.id),
      supabase
        .from("quiz_attempts")
        .select("id, score, total_questions, completed_at, lessons(title, slug)")
        .eq("user_id", user.id)
        .order("completed_at", { ascending: false })
        .limit(5),
    ]);

  const typedEnrollments = (enrollments ?? []) as unknown as EnrollmentWithSubject[];
  const typedAttempts = (attempts ?? []) as unknown as QuizAttemptSummary[];
  const activeEnrollments = typedEnrollments.filter(
    (item) => !item.expires_at || new Date(item.expires_at) > new Date()
  );

  const previewLessons = LESSONS.filter((l) => isLessonReady(l));

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <GraduationCap className="h-6 w-6" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                สวัสดี, {profile?.full_name ?? user.email}
              </h1>
              {profile?.role === "tutor" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  ผู้สอน (Tutor)
                </span>
              )}
              {profile?.grade_level && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                  {profile.grade_level}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-500">{user.email}</p>
          </div>
        </div>

        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <LogOut className="h-4 w-4" />
            ออกจากระบบ
          </button>
        </form>
      </div>

      {/* Enrolled Subjects */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          คอร์สเรียนที่ลงทะเบียนไว้
        </h2>

        {profile?.role === "tutor" ? (
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 text-sm text-indigo-900">
            บัญชีผู้สอนสามารถเข้าถึงบทเรียนและคลังข้อสอบได้ทุกรายวิชาโดยอัตโนมัติ
          </div>
        ) : activeEnrollments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
            <p className="font-medium text-slate-800">
              ยังไม่มีรายวิชาที่เปิดสิทธิ์เรียนในบัญชีนี้
            </p>
            <p className="mt-1">
              คุณสามารถทดลองอ่านบทเรียน Free Preview ด้านล่าง
              หรือแจ้งผู้สอนเพื่อเปิดสิทธิ์คอร์สฟิสิกส์ / เคมีได้ครับ
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {activeEnrollments.map((item) => {
              const isPhysics = item.subjects?.slug === "physics";
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        isPhysics
                          ? "bg-sky-50 text-sky-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {isPhysics ? (
                        <Atom className="h-3.5 w-3.5" />
                      ) : (
                        <FlaskConical className="h-3.5 w-3.5" />
                      )}
                      {item.subjects?.title ?? `Subject #${item.subject_id}`}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      ใช้งานได้
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-slate-600">
                    {item.subjects?.description ?? "เข้าเรียนได้ครบทุกบทในรายวิชานี้"}
                  </p>
                  <div className="mt-4">
                    <Link
                      href={`/courses?subject=${item.subjects?.slug ?? "physics"}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      เลือกบทเรียน
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick Classroom Links */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          เข้าสู่ห้องเรียนตัวอย่าง (Free Preview)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {previewLessons.map((lesson) => (
            <Link
              key={lesson.slug}
              href={`/learn/${lesson.subjectId}/${lesson.trackSlug}/${lesson.slug}`}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
            >
              <div>
                <span className="text-xs font-semibold text-indigo-600">
                  {lesson.subjectId === "physics" ? "ฟิสิกส์" : "เคมี"} •{" "}
                  {lesson.gradeLevel}
                </span>
                <h3 className="mt-1 font-bold text-slate-900">{lesson.title}</h3>
              </div>
              <BookOpen className="h-5 w-5 shrink-0 text-slate-400" />
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Quiz Attempts */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-500" />
          <h2 className="text-lg font-bold text-slate-900">
            ประวัติคะแนนแบบฝึกหัดล่าสุด
          </h2>
        </div>

        {typedAttempts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
            ยังไม่มีประวัติการทำแบบฝึกหัด (ระบบ QuizEngine จะเปิดใช้งานในเฟสที่ 3)
          </div>
        ) : (
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
            {typedAttempts.map((attempt) => (
              <div
                key={attempt.id}
                className="flex items-center justify-between px-5 py-3.5 text-sm"
              >
                <span className="font-medium text-slate-800">
                  {attempt.lessons?.title ?? "แบบฝึกหัด"}
                </span>
                <span className="font-semibold text-indigo-700">
                  {attempt.score} / {attempt.total_questions}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            กำลังโหลดข้อมูลผู้เรียน...
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
