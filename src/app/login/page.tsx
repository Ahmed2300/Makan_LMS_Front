import { Suspense } from "react";
import type { Metadata } from "next";
import { UnifiedLoginClient } from "@/components/auth/UnifiedLoginClient";

export const metadata: Metadata = {
  title: "تسجيل الدخول — منصة مكان التعليمية",
  description: "سجّل دخولك إلى منصة مكان التعليمية كطالب أو ولي أمر أو مدرس أو وكيل.",
};

function LoginPageSkeleton() {
  return (
    <div
      dir="rtl"
      className="min-h-dvh bg-[#F9F7F7]"
      aria-busy="true"
      aria-label="جاري تحميل صفحة تسجيل الدخول"
    >
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-12 animate-pulse">
        <div className="flex flex-col justify-between px-6 pt-8 pb-6 lg:col-span-6 lg:px-10">
          <div className="h-6 w-28 rounded-lg bg-[#E8EDF4]" />
          <div className="mx-auto my-6 h-[400px] w-full max-w-[460px] rounded-[28px] border border-[#E5ECF4] bg-white p-9" />
          <div className="mx-auto h-4 w-56 rounded bg-[#E8EDF4]" />
        </div>
        <div className="hidden p-5 lg:col-span-6 lg:flex">
          <div className="w-full rounded-[28px] bg-[#D9F0E7]" />
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginPageSkeleton />}>
      <UnifiedLoginClient />
    </Suspense>
  );
}
