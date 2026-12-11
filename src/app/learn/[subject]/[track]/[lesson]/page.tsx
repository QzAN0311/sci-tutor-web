import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AlertTriangle, Lock, ShieldCheck } from "lucide-react";
import { LessonView } from "@/components/science/LessonView";
import {
  getLesson,
  getTrack,
  isLessonReady,
  SUBJECTS,
  type SubjectId,
} from "@/data/curriculum";
import { getExtractedLesson } from "@/lib/extracted-lessons";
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
  let signedPdfUrl: string | null = null;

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

    const isFreePreview = isLessonReady(lessonMeta);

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

    if ((isTutor || hasActiveEnrollment) && lessonMeta.sheetPdfPath) {
      const { data: signedData } = await supabase.storage
        .from("sheets")
        .createSignedUrl(lessonMeta.sheetPdfPath, 3600);
      signedPdfUrl = signedData?.signedUrl ?? null;
    }
  }

  const [mdxResult, extractedBundle] = await Promise.all([
    getLessonMdx(subjectId, track, lesson),
    Promise.resolve(getExtractedLesson(subjectId, track, lesson)),
  ]);

  if (!mdxResult && !extractedBundle) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">{lessonMeta.title}</h1>
        <p className="mt-2 text-sm text-slate-600">
          เนื้อหาของบทเรียนนี้กำลังจัดเตรียมสำหรับเฟสถัดไป
        </p>
        <Link
          href="/courses"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          กลับไปสารบัญบทเรียน
        </Link>
      </div>
    );
  }

  const banner =
    accessMode === "preview-unconfigured" ? (
      <div className="no-print flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 sm:text-sm">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <span>
          <strong>โหมดพรีวิว (ยังไม่ได้เชื่อมต่อ Supabase):</strong>{" "}
          เมื่อตั้งค่า <code className="font-mono">.env.local</code> แล้ว
          เส้นทาง <code className="font-mono">/learn/*</code> จะตรวจสอบสิทธิ์และออก
          Signed URL สำหรับชีท PDF อัตโนมัติ
        </span>
      </div>
    ) : (
      <div className="no-print flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 sm:text-sm">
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
    );

  return (
    <LessonView
      subjectInfo={subjectInfo}
      trackInfo={trackInfo}
      lessonMeta={lessonMeta}
      mdxContent={mdxResult?.content}
      mdxDuration={mdxResult?.frontmatter.duration}
      extractedBundle={extractedBundle}
      signedPdfUrl={signedPdfUrl}
      backHref="/dashboard"
      backLabel="กลับไปแดชบอร์ดผู้เรียน"
      rootCrumbHref="/dashboard"
      rootCrumbLabel="แดชบอร์ด"
      topBanner={banner}
    />
  );
}

export default function LearnLessonPage({ params }: LearnLessonPageProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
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
