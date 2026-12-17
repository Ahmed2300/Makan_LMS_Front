"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

function AccountRejectedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { logout } = useAuth();

  const reason =
    searchParams.get("reason")?.trim() ||
    "يرجى مراجعة البيانات المدخلة والتأكد من صحتها ثم إعادة الإرسال للمراجعة.";
  const role = searchParams.get("role");
  const editHref =
    role === "agent" ? "/agent/profile" : "/teacher/profile";

  return (
    <div dir="rtl" className="min-h-dvh bg-[#F9F7F7] text-[#112D4E] antialiased">
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-12">
        {/* RIGHT HALF (50%): Pure #F9F7F7 with 36px Architectural Grid */}
        <main
          className="flex flex-col justify-between px-6 pt-8 pb-6 lg:col-span-6 lg:px-10"
          style={{
            backgroundColor: "#F9F7F7",
            backgroundImage:
              "linear-gradient(to right, rgba(221, 227, 236, 0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(221, 227, 236, 0.55) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        >
          {/* Top-Right Quiet Utility Link */}
          <div className="flex items-center justify-start">
            <Link
              href="/"
              className="inline-flex items-center gap-2 py-2 text-[14px] font-medium text-[#5A6B7C] transition-colors hover:text-[#112D4E]"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
              <span>العودة للرئيسية</span>
            </Link>
          </div>

          {/* Vertically Centered Elevated Auth Card */}
          <div
            className="mx-auto my-6 w-full max-w-[460px] rounded-[28px] border border-[#112D4E]/[0.06] bg-white p-9 text-right"
            style={{
              boxShadow:
                "0 1px 3px rgba(17, 45, 78, 0.04), 0 24px 48px -12px rgba(17, 45, 78, 0.08)",
            }}
          >
            {/* Single Status Pill */}
            <div className="flex justify-start">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#FFF3ED] px-3.5 py-1.5 text-[13px] font-semibold text-[#9A2C00]">
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" x2="12" y1="8" y2="12" />
                  <line x1="12" x2="12.01" y1="16" y2="16" />
                </svg>
                <span>مرفوض — يحتاج تعديل</span>
              </span>
            </div>

            <h1 className="mt-4 text-[24px] leading-[1.35] font-bold text-[#112D4E]">
              لم يتم اعتماد طلبك بعد
            </h1>
            <p className="mt-2 text-[14.5px] leading-[1.6] text-[#5A6B7C]">
              يرجى مراجعة ملاحظة الإدارة أدناه وتعديل بياناتك لإعادة الإرسال.
            </p>

            {/* Admin Rejection Reason Callout Box */}
            <div
              className="mt-5 rounded-[14px] bg-[#FFF7F3] p-4 text-right"
              style={{ borderRight: "3px solid #C2410C" }}
            >
              <p className="text-[13px] leading-[1.4] font-bold text-[#9A2C00]">
                سبب الرفض من الإدارة:
              </p>
              <p className="mt-1.5 text-[14px] leading-[1.65] text-[#1E293B]">
                {reason}
              </p>
            </div>

            {/* Primary Full-Width Deep Navy Pill CTA */}
            <Link
              href={editHref}
              className="relative mt-6 inline-flex h-[54px] w-full items-center justify-center rounded-full bg-[#112D4E] px-14 text-[16px] font-bold text-white transition-colors hover:bg-[#193D68]"
            >
              <span>تعديل البيانات وإعادة الإرسال</span>
              <span
                className="absolute left-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/18"
                aria-hidden="true"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 12H5" />
                  <path d="m12 19-7-7 7-7" />
                </svg>
              </span>
            </Link>

            {/* Clean Footer Action Row */}
            <div className="mt-5 flex items-center justify-center gap-4 text-[13.5px]">
              <a
                href="https://wa.me/201000000000"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF6F2] px-3 py-1.5 font-semibold text-[#14532D] transition-colors hover:bg-[#E3F0EA]"
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                </svg>
                <span>تواصل عبر واتساب</span>
              </a>
              <span className="text-[#5A6B7C]" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() => {
                  void logout().then(() => router.push("/login"));
                }}
                className="cursor-pointer font-medium text-[#5A6B7C] transition-colors hover:text-[#112D4E]"
              >
                تسجيل الخروج
              </button>
            </div>
          </div>

          <footer className="text-center text-[12px] text-[#5A6B7C]">
            © 2026 منصة مكان التعليمية ·{" "}
            <Link href="/terms" className="hover:text-[#112D4E] hover:underline">
              الشروط والأحكام
            </Link>{" "}
            ·{" "}
            <Link href="/privacy" className="hover:text-[#112D4E] hover:underline">
              سياسة الخصوصية
            </Link>
          </footer>
        </main>

        {/* LEFT HALF (50%): Soft Rose-Blush Gate Gradient Inset Panel */}
        <aside className="hidden p-5 lg:col-span-6 lg:flex">
          <div
            className="relative flex w-full flex-col justify-between gap-6 overflow-hidden rounded-[28px] px-7 pt-7 pb-0"
            style={{
              background:
                "linear-gradient(180deg, #F2B5C7 0%, #FAD9E3 52%, #FFF8FA 100%)",
            }}
          >
            <div className="relative z-10 mt-14 px-4 text-center">
              <h2 className="inline-flex flex-wrap items-center justify-center gap-2.5 text-[26px] leading-[1.35] font-bold text-[#112D4E]">
                <span>نحن هنا لمساعدتك في</span>
                <img
                  src="/images/makan-logo-white.png"
                  alt="مكان"
                  className="inline-block h-8 w-auto object-contain"
                  style={{
                    filter: "drop-shadow(0 1px 3px rgba(17, 45, 78, 0.16))",
                  }}
                />
              </h2>
            </div>

            <div className="pointer-events-none relative z-10 flex w-full flex-1 items-center justify-center pb-12">
              <img
                src="/images/verified_shield_vector.png"
                alt="مراجعة وتعديل بيانات حساب مكان"
                className="block h-[340px] w-auto max-w-[360px] select-none object-contain lg:h-[380px]"
              />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[150px]"
              style={{
                background:
                  "linear-gradient(to top, #FFFFFF 0%, rgba(255, 255, 255, 0.82) 38%, rgba(255, 255, 255, 0) 100%)",
              }}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function AccountRejectedPage() {
  return (
    <Suspense
      fallback={
        <div
          dir="rtl"
          className="flex min-h-dvh items-center justify-center bg-[#F9F7F7] text-sm text-[#5A6B7C]"
        >
          جاري التحميل...
        </div>
      }
    >
      <AccountRejectedContent />
    </Suspense>
  );
}
