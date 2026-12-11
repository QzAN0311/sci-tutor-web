import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Atom,
  ChevronRight,
  Clock,
  FileText,
  FlaskConical,
  HelpCircle,
  Lock,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import {
  getLesson,
  getTrack,
  SUBJECTS,
  type SubjectId,
} from "@/data/curriculum";
import { getLessonMdx } from "@/lib/mdx";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface LearnLessonPageProps {
  params: Promise<{
    subject: string;
    track: string;
    lesson: string;
  }>;
}

export async function generateMetadata({
  params,
}: LearnLessonPageProps): Promise<Metadata> {
  const { subject, track, lesson } = await params;
  if (subject !== "physics" && subject !== "chemistry") {
    return { title: "ห้องเรียนออนไลน์ | SciTutor" };
  }
  const lessonMeta = getLesson(subject, track, lesson);
  if (!lessonMeta) {
    return { title: "ไม่พบบทเรียน | SciTutor" };
  }
  return {
    title: `${lessonMeta.title} (ห้องเรียน) | SciTutor`,
    description: lessonMeta.summary,
  };
}

async function ClassroomLessonContent({
  params,
}: {
  params: Promise<{ subject: string; track: string; lesson: string }>;
}) {
  const { subject, track, lesson } = await params;

  if (subject !== "physics" && subject !== "chemistry") {
    notFound();
  }

  const subjectId: SubjectId = subject;
  const subjectInfo = SUBJECTS[subjectId];
  const trackInfo = getTrack(subjectId, track);
  const lessonMeta = getLesson(subjectId, track, lesson);

  if (!trackInfo || !lessonMeta) {
    notFound();
  }

  const configured = isSupabaseConfigured();
  let accessMode: "preview-unconfigured" | "free-preview" | "enrolled" | "tutor" =
    "preview-unconfigured";

  if (configured) {
    const supabase = await createServerSupabaseClient();
    const currentPath = `/learn/${subjectId}/${track}/${lesson}`;
    if (!supabase) {
      redirect(`/login?next=${encodeURIComponent(currentPath)}`);
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect(`/login?next=${encodeURIComponent(currentPath)}`);
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    const isTutor = profile?.role === "tutor";

    const { data: subjectRow } = await supabase
      .from("subjects")
      .select("id")
      .eq("slug", subjectId)
      .maybeSingle();

    let hasActiveEnrollment = false;
    if (subjectRow) {
      const { data: enrollmentRow } = await supabase
        .from("enrollments")
        .select("id, expires_at")
        .eq("user_id", user.id)
        .eq("subject_id", subjectRow.id)
        .maybeSingle();

      if (
        enrollmentRow &&
        (!enrollmentRow.expires_at ||
          new Date(enrollmentRow.expires_at) > new Date())
      ) {
        hasActiveEnrollment = true;
      }
    }

    const isFreePreview = lessonMeta.hasMdxContent;

    if (isTutor) {
      accessMode = "tutor";
    } else if (hasActiveEnrollment) {
      accessMode = "enrolled";
    } else if (isFreePreview) {
      accessMode = "free-preview";
    } else {
      return (
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
            <Lock className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            ล็อกบทเรียน — สำหรับนักเรียนที่ลงทะเบียนคอร์สนี้
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            บทเรียน <strong>{lessonMeta.title}</strong> อยู่ในรายวิชา
            {subjectInfo.title} กรุณาติดต่อผู้สอนเพื่อเปิดสิทธิ์การเข้าเรียนในบัญชีของคุณ
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              กลับไปแดชบอร์ด
            </Link>
            <Link
              href="/courses"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              ดูบทเรียน Free Preview
            </Link>
          </div>
        </div>
      );
    }
  }

  const mdxResult = await getLessonMdx(subjectId, track, lesson);
  if (!mdxResult) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">{lessonMeta.title}</h1>
        <p className="mt-2 text-sm text-slate-600">
          เนื้อหา MDX ของบทเรียนนี้กำลังจัดเตรียมสำหรับเฟสถัดไป
        </p>
        <Link
          href="/courses"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับไปสารบัญบทเรียน
        </Link>
      </div>
    );
  }

  const isPhysics = subjectId === "physics";

  return (
    <div>
      {/* Classroom Status Banner */}
      {accessMode === "preview-unconfigured" ? (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 sm:text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>
            <strong>โหมดพรีวิว (ยังไม่ได้เชื่อมต่อ Supabase):</strong>{" "}
            เมื่อตั้งค่า <code className="font-mono">.env.local</code> แล้ว
            เส้นทาง <code className="font-mono">/learn/*</code> จะตรวจสอบการล็อกอินและสิทธิ์ใน{" "}
            <code className="font-mono">enrollments</code> อัตโนมัติ
          </span>
        </div>
      ) : (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 sm:text-sm">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            ห้องเรียนออนไลน์:{" "}
            {accessMode === "tutor"
              ? "สิทธิ์ผู้สอน"
              : accessMode === "enrolled"
                ? "ลงทะเบียนแล้ว"
                : "ทดลองเรียนฟรี (Free Preview)"}
          </span>
          <Link
            href="/dashboard"
            className="font-semibold text-emerald-800 underline-offset-2 hover:underline"
          >
            ไปแดชบอร์ด
          </Link>
        </div>
      )}

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 sm:text-sm"
      >
        <Link href="/dashboard" className="hover:text-indigo-600">
          แดชบอร์ด
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <Link
          href={`/courses?subject=${subjectId}`}
          className="hover:text-indigo-600"
        >
          {subjectInfo.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="text-slate-700">{trackInfo.title}</span>
      </nav>

      {/* Lesson Header */}
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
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
            {subjectInfo.title} • {trackInfo.title}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {lessonMeta.gradeLevel}
          </span>
          {mdxResult.frontmatter.duration && (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              <Clock className="h-3.5 w-3.5" />
              เวลาเรียนประมาณ {mdxResult.frontmatter.duration}
            </span>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {mdxResult.frontmatter.title ?? lessonMeta.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          {lessonMeta.summary}
        </p>
      </header>

      {/* MDX Content */}
      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        {mdxResult.content}
      </article>

      {/* Phase 3 Placeholders */}
      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Sliders className="h-4 w-4 text-sky-600" />
            <span>สื่อจำลองเชิงโต้ตอบ</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            เตรียมเชื่อมต่อ Interactive Lab ในเฟสที่ 3
          </p>
        </div>
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <FileText className="h-4 w-4 text-amber-600" />
            <span>ชีทสรุป PDF</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            เตรียมเชื่อมต่อ Signed URL จาก bucket <code className="font-mono">sheets</code> ในเฟสที่ 3
          </p>
        </div>
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <HelpCircle className="h-4 w-4 text-emerald-600" />
            <span>แบบฝึกหัดท้ายบท</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            เตรียมระบบ QuizEngine บันทึกลง <code className="font-mono">quiz_attempts</code> ในเฟสที่ 3
          </p>
        </div>
      </section>
    </div>
  );
}

export default function LearnLessonPage({ params }: LearnLessonPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            กำลังโหลดบทเรียน...
          </div>
        }
      >
        <ClassroomLessonContent params={params} />
      </Suspense>
    </div>
  );
}
