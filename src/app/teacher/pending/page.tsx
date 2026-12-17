import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, MessageSquare } from "@/components/shared/Icons";

export const metadata: Metadata = {
  title: "طلبك قيد المراجعة — مكان",
};

export default function TeacherPendingPage() {
  return (
    <div dir="rtl" className="min-h-dvh bg-[#F9F7F7] text-[#112D4E] antialiased">
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-12">
        {/* RIGHT HALF (50%): Gridded #F9F7F7 Confirmation Zone */}
        <main
          className="flex flex-col justify-between px-6 py-8 lg:col-span-6 lg:px-10"
          style={{
            backgroundColor: "#F9F7F7",
            backgroundImage:
              "linear-gradient(to right, rgba(221, 227, 236, 0.58) 1px, transparent 1px), linear-gradient(to bottom, rgba(221, 227, 236, 0.58) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        >
          <div className="flex items-center justify-start">
            <Link
              href="/"
              className="inline-flex items-center gap-2 py-2 text-[14px] font-semibold text-[#4B607F] transition-colors hover:text-[#112D4E]"
            >
              <ArrowRight className="h-4 w-4 shrink-0" />
              <span>العودة للرئيسية</span>
            </Link>
          </div>

          <div
            className="mx-auto my-6 flex w-full max-w-[480px] flex-col items-center rounded-[28px] border border-[#112D4E]/[0.05] bg-white p-8 text-center sm:p-10"
            style={{ boxShadow: "0 24px 60px rgba(17, 45, 78, 0.07)" }}
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FEF7E6] text-[#B45309]">
              <Clock className="h-6 w-6" />
            </div>

            <h1 className="mt-[18px] text-[25px] font-bold leading-[1.35] text-[#112D4E]">
              طلبك قيد المراجعة
            </h1>

            <p className="mt-2.5 text-[14.5px] leading-[1.7] text-[#5A6B7C]">
              تم استلام بياناتك بنجاح. سيراجع فريق مكان طلبك لتفعيل حسابك كمدرس
              معتمد خلال 24 ساعة.
            </p>

            <a
              href="https://wa.me/201000000000"
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full border border-[#15803D]/[0.18] bg-[#EEF6F2] px-6 text-[15px] font-semibold text-[#14532D] transition hover:bg-[#E3F0EA]"
            >
              <MessageSquare className="h-5 w-5 shrink-0" />
              <span>تواصل معنا عبر واتساب</span>
            </a>

            <Link
              href="/login"
              className="mt-4 inline-flex h-[46px] items-center justify-center rounded-full bg-[#F4F6FA] px-7 text-[14px] font-semibold text-[#112D4E] transition hover:bg-[#EAEFF7]"
            >
              تسجيل الدخول
            </Link>
          </div>

          <footer className="text-center text-[12.5px] text-[#5A6B7C]">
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

        {/* LEFT HALF (50%): Warm Butter-Gold #FAEB95 Gradient Inset Panel */}
        <aside className="hidden p-5 lg:col-span-6 lg:flex">
          <div
            className="relative flex w-full flex-col justify-between overflow-hidden rounded-[28px] px-7 pt-7 pb-0"
            style={{
              background:
                "linear-gradient(180deg, #FAEB95 0%, #FCF4C9 55%, #FFFDF5 100%)",
            }}
          >
            <div className="relative z-10 mt-14 mb-6 px-4 text-center">
              <h2 className="inline-flex flex-wrap items-center justify-center gap-2.5 text-[27px] font-bold leading-[1.35] text-[#112D4E]">
                <span>انضم لنخبة مدرسي</span>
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

            <div className="relative z-10 mt-auto flex w-full items-end justify-center">
              <img
                src="/images/teacher_register_cutout.png"
                alt="معلم مصري مبتسم يحمل قلماً ودفتراً"
                className="block h-[520px] w-auto max-w-[390px] select-none object-contain object-bottom"
              />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[185px]"
              style={{
                background:
                  "linear-gradient(to top, #FFFFFF 0%, rgba(255, 255, 255, 0.85) 38%, rgba(255, 255, 255, 0) 100%)",
              }}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
