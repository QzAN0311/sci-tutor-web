import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "เข้าสู่ระบบ | SciTutor",
  description: "เข้าสู่ระบบหรือสมัครสมาชิกเพื่อเข้าใช้งานห้องเรียนฟิสิกส์และเคมี",
};

export default function LoginPage() {
  const configured = isSupabaseConfigured();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <Suspense
        fallback={
          <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            กำลังโหลดหน้าเข้าสู่ระบบ...
          </div>
        }
      >
        <LoginForm isConfigured={configured} />
      </Suspense>
    </div>
  );
}
