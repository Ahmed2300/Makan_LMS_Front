"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MakanLogo } from "@/components/landing/MakanLogo";

export default function PaymentSuccessPage() {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadReceipt = () => {
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2200);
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
          href="/parent/dashboard"
          className="font-semibold text-[13.5px] text-[#5A6B82] hover:text-[#112D4E] transition-colors"
        >
          لوحة ولي الأمر
        </Link>
      </header>

      {/* Centered Main Card Area */}
      <main className="flex-1 flex items-center justify-center px-6 pb-10 pt-2">
        <section
          aria-labelledby="success-headline"
          className="w-full max-w-[540px] bg-white rounded-[28px] border border-[#E8EDF4] shadow-[0_14px_38px_rgba(17,45,78,0.06)] p-7 sm:p-[34px_32px] flex flex-col items-center"
        >
          {/* 2. Success Header */}
          <div className="flex flex-col items-center text-center">
            <div
              aria-hidden="true"
              className="w-[72px] h-[72px] rounded-full flex items-center justify-center bg-[#ECF8F2] text-[#15803D] shadow-[0_0_0_6px_#F5FBF8]"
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
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>

            <h1
              id="success-headline"
              className="mt-[18px] text-[24px] font-bold leading-[1.35] text-[#112D4E] text-balance"
            >
              تم تفعيل باقة <span className="tabular-nums">4</span> حصص بنجاح
            </h1>

            <p className="mt-2 max-w-[440px] text-[14px] font-normal leading-[1.65] text-[#5A6B82] text-pretty">
              أُضيف رصيد <span className="tabular-nums">4</span> حصص لحساب يوسف أحمد، وأصبح التواصل المباشر مع أ. منى سعيد متاحاً الآن لتثبيت موعد الحصة الأولى.
            </p>
          </div>

          {/* 3. Tactile Receipt Summary Card */}
          <div className="w-full mt-6 bg-[#F4F6FA] border border-[#E8EDF4] rounded-[18px] px-5 py-[18px]">
            <dl className="flex flex-col divide-y divide-[#E8EDF4]">
              {/* Row 1: رقم العملية */}
              <div className="flex items-center justify-between gap-3 pb-[10px]">
                <dt className="font-normal shrink-0 text-[13px] text-[#5A6B82]">
                  رقم العملية
                </dt>
                <dd
                  dir="ltr"
                  className="font-mono font-bold tabular-nums text-left text-[13.5px] text-[#112D4E]"
                >
                  #MK-2026-8419
                </dd>
              </div>

              {/* Row 2: المعلمة */}
              <div className="flex items-center justify-between gap-3 py-[10px]">
                <dt className="font-normal shrink-0 text-[13px] text-[#5A6B82]">
                  المعلمة
                </dt>
                <dd className="flex flex-wrap items-center justify-end gap-1.5 min-w-0">
                  <span
                    className="w-[26px] h-[26px] rounded-full overflow-hidden shrink-0 inline-flex items-end justify-center"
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
                  </span>
                  <span className="font-bold text-[13.5px] text-[#112D4E]">
                    أ. منى سعيد
                  </span>
                  <span
                    title="معلمة معتمدة"
                    aria-label="معلمة معتمدة"
                    className="inline-flex items-center justify-center w-4 h-4 rounded-full shrink-0 bg-[#3F72AF]"
                  >
                    <svg
                      className="w-2.5 h-2.5 text-white"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m5 12 5 5L20 7" />
                    </svg>
                  </span>
                  <span className="font-normal text-[13px] text-[#5A6B82]">
                    (اللغة العربية)
                  </span>
                </dd>
              </div>

              {/* Row 3: الطالب */}
              <div className="flex items-center justify-between gap-3 py-[10px]">
                <dt className="font-normal shrink-0 text-[13px] text-[#5A6B82]">
                  الطالب
                </dt>
                <dd className="flex items-center gap-2 min-w-0">
                  <span className="font-semibold text-[13.5px] text-[#112D4E]">
                    يوسف أحمد
                  </span>
                  <span
                    dir="ltr"
                    className="inline-flex items-center px-2 py-0.5 rounded-md font-mono font-semibold tabular-nums bg-white border border-[#E2E8F0] text-[#5A6B82] text-[11.5px]"
                  >
                    STD-0001
                  </span>
                </dd>
              </div>

              {/* Row 4: الرصيد المضاف */}
              <div className="flex items-center justify-between gap-3 py-[10px]">
                <dt className="font-normal shrink-0 text-[13px] text-[#5A6B82]">
                  الرصيد المضاف
                </dt>
                <dd className="font-bold text-left text-[13.5px] text-[#14532D]">
                  <span className="tabular-nums">4</span> حصص فردية · المنهج المصري
                </dd>
              </div>

              {/* Row 5: المبلغ المدفوع */}
              <div className="flex items-center justify-between gap-3 pt-[10px]">
                <dt className="font-normal shrink-0 text-[13px] text-[#5A6B82]">
                  المبلغ المدفوع
                </dt>
                <dd className="flex flex-wrap items-baseline justify-end gap-1.5">
                  <span className="font-bold tabular-nums text-[16px] text-[#112D4E]">
                    600 ج.م
                  </span>
                  <span className="font-normal text-[12.5px] text-[#5A6B82]">
                    (البطاقة البنكية{" "}
                    <span dir="ltr" className="tabular-nums">
                      •••• 4532
                    </span>
                    )
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          {/* 4. Action Stack */}
          <div className="w-full mt-6 flex flex-col items-center gap-[10px]">
            <Link
              href="/parent/messages"
              className="w-full h-[50px] rounded-full font-bold text-[14.5px] text-white bg-[#112D4E] hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-2"
            >
              <svg
                aria-hidden="true"
                className="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
              </svg>
              <span>ابدأ المحادثة مع أ. منى سعيد</span>
              <span aria-hidden="true">←</span>
            </Link>

            <Link
              href="/parent/dashboard"
              className="w-full h-[46px] rounded-full font-bold text-[14px] text-[#112D4E] bg-[#EBF3FA] border border-[#D8E6F5] hover:bg-[#DFECF8] transition-colors inline-flex items-center justify-center"
            >
              الانتقال إلى لوحة ولي الأمر
            </Link>

            <button
              type="button"
              onClick={handleDownloadReceipt}
              className="mt-2 inline-flex items-center justify-center gap-1.5 font-semibold text-[13px] text-[#3F72AF] hover:opacity-80 transition-opacity cursor-pointer"
            >
              <svg
                aria-hidden="true"
                className="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" x2="12" y1="15" y2="3" />
              </svg>
              <span>
                {downloaded ? (
                  "تم تجهيز إيصال العملية #MK-2026-8419"
                ) : (
                  <>
                    تحميل إيصال الدفع (<span dir="ltr">PDF</span>)
                  </>
                )}
              </span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
