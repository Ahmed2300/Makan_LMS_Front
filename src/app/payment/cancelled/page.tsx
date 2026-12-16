import React from "react";
import Link from "next/link";
import { MakanLogo } from "@/components/landing/MakanLogo";

export default function PaymentCancelledPage() {
  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#F9F7F7] text-[#112D4E] flex flex-col font-sans antialiased"
    >
      {/* 1. Minimal Top Bar */}
      <header className="w-full max-w-[1080px] mx-auto px-6 py-6 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center" aria-label="العودة للرئيسية">
          <MakanLogo size="md" />
        </Link>
        <Link
          href="/teachers"
          className="font-semibold text-[13.5px] text-[#5A6B82] hover:text-[#112D4E] transition-colors"
        >
          دليل المدرسين
        </Link>
      </header>

      {/* Centered Main Card Area */}
      <main className="flex-1 flex items-center justify-center px-6 pb-10 pt-2">
        <section
          aria-labelledby="cancelled-headline"
          className="w-full max-w-[520px] bg-white rounded-[28px] border border-[#E8EDF4] shadow-[0_14px_38px_rgba(17,45,78,0.06)] p-7 sm:p-[34px_32px] flex flex-col items-center"
        >
          {/* 2. Calm Cancelled Header */}
          <div className="flex flex-col items-center text-center">
            <div
              aria-hidden="true"
              className="w-[72px] h-[72px] rounded-full flex items-center justify-center bg-[#FFFBF2] border border-[#FDE68A] text-[#B45309] shadow-[0_0_0_6px_#FFFDF7]"
            >
              <svg
                className="w-9 h-9"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="m15 9-6 6" />
                <path d="m9 9 6 6" />
              </svg>
            </div>

            <h1
              id="cancelled-headline"
              className="mt-[18px] text-[24px] font-bold leading-[1.35] text-[#112D4E] text-balance"
            >
              تم إلغاء عملية الدفع
            </h1>

            <p className="mt-2 max-w-[430px] text-[14px] font-normal leading-[1.65] text-[#5A6B82] text-pretty">
              لم يتم خصم أي مبلغ، وما زالت تفاصيل باقة يوسف مع أ. منى سعيد محفوظة إذا رغبت في المتابعة الآن.
            </p>
          </div>

          {/* 3. Saved Package Preview Strip */}
          <div className="w-full mt-[22px] bg-[#F4F6FA] border border-[#E8EDF4] rounded-[16px] px-[18px] py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-[0_4px_12px_rgba(17,45,78,0.06)]"
                style={{
                  background:
                    "linear-gradient(180deg, #EC7B9B 0%, #FCE6ED 100%)",
                }}
              >
                <img
                  src="/images/teacher_female_vector.png"
                  alt="أ. منى سعيد"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-[14px] text-[#112D4E]">
                    أ. منى سعيد
                  </span>
                  <svg
                    aria-label="معلمة موثقة"
                    className="w-4 h-4 shrink-0 text-[#3F72AF]"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1.25 14.5-3.75-3.75 1.41-1.41 2.34 2.34 5.34-5.34 1.41 1.41-6.75 6.75z" />
                  </svg>
                </div>
                <p className="font-normal truncate text-[12.5px] text-[#5A6B82] mt-0.5">
                  باقة <span className="tabular-nums">4</span> حصص · يوسف أحمد (
                  <span dir="ltr" className="tabular-nums inline-block">
                    STD-0001
                  </span>
                  )
                </p>
              </div>
            </div>

            <div className="shrink-0 text-left">
              <span className="font-bold text-[#112D4E] tabular-nums text-[17px]">
                600 ج.م
              </span>
            </div>
          </div>

          {/* 4. Action Stack */}
          <div className="w-full mt-6 flex flex-col items-center gap-[10px]">
            <Link
              href="/checkout"
              className="w-full h-[50px] rounded-full font-bold text-[14.5px] text-white bg-[#112D4E] hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-2"
            >
              <span>العودة لإتمام الدفع</span>
              <span aria-hidden="true">←</span>
            </Link>

            <Link
              href="/teachers/mona"
              className="w-full h-[46px] rounded-full font-bold text-[13.5px] text-[#112D4E] bg-[#EBF3FA] border border-[#D8E6F5] hover:bg-[#DFECF8] transition-colors inline-flex items-center justify-center"
            >
              العودة إلى ملف أ. منى سعيد
            </Link>

            <Link
              href="/teachers"
              className="mt-1.5 font-medium text-[13px] text-[#5A6B82] hover:text-[#112D4E] transition-colors"
            >
              تصفّح مدرسين آخرين
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
