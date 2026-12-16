"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MakanLogo } from "@/components/landing/MakanLogo";

export default function PaymentFailedPage() {
  const [supportNotified, setSupportNotified] = useState(false);

  const handleSupportClick = () => {
    setSupportNotified(true);
    setTimeout(() => setSupportNotified(false), 2200);
  };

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
          aria-labelledby="failed-headline"
          className="w-full max-w-[520px] bg-white rounded-[28px] border border-[#E8EDF4] shadow-[0_14px_38px_rgba(17,45,78,0.06)] p-7 sm:p-[34px_32px] flex flex-col items-center"
        >
          {/* 2. Blame-Free Error Header */}
          <div className="flex flex-col items-center text-center">
            <div
              aria-hidden="true"
              className="w-[72px] h-[72px] rounded-full flex items-center justify-center bg-[#FEF2F2] text-[#C53030] shadow-[0_0_0_6px_#FFF7F7]"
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
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            </div>

            <h1
              id="failed-headline"
              className="mt-[18px] text-[24px] font-bold leading-[1.35] text-[#112D4E] text-balance"
            >
              تعذّر إتمام عملية الدفع
            </h1>

            <p className="mt-2 max-w-[430px] text-[14px] font-normal leading-[1.65] text-[#5A6B82] text-pretty">
              لم يتم خصم أي مبلغ من حسابك. قد يكون السبب رفض البنك للعملية أو عدم كفاية الرصيد.
            </p>
          </div>

          {/* 3. Compact Error & Saved Order Box */}
          <div className="w-full mt-[22px] bg-[#FFF8F8] border border-[#FECACA] rounded-[16px] px-[18px] py-4">
            <dl className="flex flex-col">
              {/* Row 1: السبب */}
              <div className="flex items-center justify-between gap-3">
                <dt className="font-normal shrink-0 text-[13px] text-[#5A6B82]">
                  السبب
                </dt>
                <dd className="font-semibold text-left text-[13.5px] text-[#991B1B]">
                  رفض العملية من جهة الإصدار
                </dd>
              </div>

              <hr className="border-0 border-t border-[#FEE2E2] my-[10px]" />

              {/* Row 2: الباقة المحفوظة */}
              <div className="flex items-center justify-between gap-3">
                <dt className="font-normal shrink-0 text-[12.5px] text-[#5A6B82]">
                  الباقة المحفوظة
                </dt>
                <dd className="font-semibold text-left text-[13px] text-[#112D4E]">
                  <span className="tabular-nums">4</span> حصص مع أ. منى سعيد · يوسف أحمد (
                  <span className="tabular-nums">600</span> ج.م)
                </dd>
              </div>

              {/* Row 3: الرقم المرجعي */}
              <div className="flex items-center justify-between gap-3 mt-2">
                <dt className="font-normal shrink-0 text-[12.5px] text-[#5A6B82]">
                  الرقم المرجعي
                </dt>
                <dd
                  dir="ltr"
                  className="font-mono font-semibold tabular-nums text-left text-[12.5px] text-[#5A6B82]"
                >
                  #MK-2026-8420
                </dd>
              </div>
            </dl>
          </div>

          {/* 4. Recovery Action Stack */}
          <div className="w-full mt-6 flex flex-col items-center gap-[10px]">
            <Link
              href="/checkout"
              className="w-full h-[50px] rounded-full font-bold text-[14.5px] text-white bg-[#112D4E] hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-2"
            >
              <span>إعادة المحاولة بوسيلة دفع أخرى</span>
              <span aria-hidden="true">←</span>
            </Link>

            <button
              type="button"
              onClick={handleSupportClick}
              className="w-full h-[46px] rounded-full font-semibold text-[13.5px] text-[#112D4E] bg-white border border-[#D8E6F5] hover:bg-[#F4F8FD] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <svg
                aria-hidden="true"
                className="w-4 h-4 shrink-0 text-[#3F72AF]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>
                {supportNotified
                  ? "جاري فتح محادثة دعم مكان (#MK-2026-8420)..."
                  : "تواصل مع دعم مكان عبر واتساب"}
              </span>
            </button>

            <Link
              href="/teachers/mona"
              className="mt-1.5 font-medium text-[13px] text-[#5A6B82] hover:text-[#112D4E] transition-colors"
            >
              العودة إلى ملف أ. منى سعيد
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
