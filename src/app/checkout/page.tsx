"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MakanLogo } from "@/components/landing/MakanLogo";

type PaymentMethod = "card" | "wallet" | "fawry";

export default function CheckoutPage() {
  const router = useRouter();
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [walletPhone, setWalletPhone] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    router.push("/payment/success");
  }

  return (
    <div className="min-h-screen bg-[#F9F7F7] text-[#112D4E]">
      {/* Minimal Top Bar */}
      <header className="mx-auto flex w-full max-w-[1080px] items-center justify-between px-6 py-6">
        <Link
          href="/"
          aria-label="منصة مكان"
          className="inline-flex items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3F72AF]"
        >
          <MakanLogo size="md" />
        </Link>

        <Link
          href="/teachers/mona"
          className="text-[13.5px] font-semibold text-[#5A6B82] transition-colors hover:text-[#112D4E]"
        >
          العودة لملف المعلمة →
        </Link>
      </header>

      {/* Main 2-Column Checkout Layout */}
      <main className="mx-auto max-w-[1080px] px-6 pt-2 pb-12">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,60fr)_minmax(0,40fr)]">
          {/* RIGHT COLUMN (60%): Payment Method & Form */}
          <section
            aria-labelledby="payment-method-heading"
            className="rounded-3xl border border-[#E8EDF4] bg-white p-6 shadow-[0_12px_32px_rgba(17,45,78,0.05)] sm:p-7"
          >
            <h1
              id="payment-method-heading"
              className="text-[20px] font-bold leading-snug text-[#112D4E]"
            >
              طريقة الدفع
            </h1>

            {/* 3 Payment Method Cards */}
            <div
              className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"
              role="radiogroup"
              aria-label="اختر طريقة الدفع"
            >
              {/* 1. Bank Card */}
              <button
                type="button"
                role="radio"
                aria-checked={method === "card"}
                onClick={() => setMethod("card")}
                className={
                  method === "card"
                    ? "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-[1.5px] border-[#3F72AF] bg-[#F4F8FD] p-3.5 text-center transition-colors"
                    : "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#E8EDF4] bg-[#F4F6FA] p-3.5 text-center transition-colors hover:bg-[#EEF2F7]"
                }
              >
                <div
                  dir="ltr"
                  className="flex h-[28px] items-center justify-center gap-1.5"
                >
                  <span className="inline-flex h-5 w-8 items-center justify-center overflow-hidden rounded border border-[#E2E8F0] bg-white">
                    <img
                      src="/images/payments/visa.png"
                      alt="Visa"
                      className="h-6 w-6 object-contain"
                    />
                  </span>
                  <span className="inline-flex h-5 w-8 items-center justify-center overflow-hidden rounded border border-[#E2E8F0] bg-white">
                    <img
                      src="/images/payments/mastercard.png"
                      alt="Mastercard"
                      className="h-5 w-5 scale-110 object-contain"
                    />
                  </span>
                  <span className="inline-flex h-5 w-8 items-center justify-center overflow-hidden rounded border border-[#E2E8F0] bg-white">
                    <img
                      src="/images/payments/meeza.png"
                      alt="Meeza"
                      className="h-6 w-6 scale-110 object-contain"
                    />
                  </span>
                  <span className="inline-flex h-5 w-8 items-center justify-center overflow-hidden rounded border border-[#E2E8F0] bg-white">
                    <img
                      src="/images/payments/mada.png"
                      alt="Mada"
                      className="h-6 w-6 scale-110 object-contain"
                    />
                  </span>
                </div>
                <span className="text-[14px] font-bold leading-tight text-[#112D4E]">
                  البطاقة البنكية
                </span>
                <span className="text-[11px] leading-tight text-[#7A8CA3]">
                  Visa · Mastercard · ميزة · مدى
                </span>
              </button>

              {/* 2. E-Wallet */}
              <button
                type="button"
                role="radio"
                aria-checked={method === "wallet"}
                onClick={() => setMethod("wallet")}
                className={
                  method === "wallet"
                    ? "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-[1.5px] border-[#3F72AF] bg-[#F4F8FD] p-3.5 text-center transition-colors"
                    : "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#E8EDF4] bg-[#F4F6FA] p-3.5 text-center transition-colors hover:bg-[#EEF2F7]"
                }
              >
                <div
                  dir="ltr"
                  className="flex h-[28px] items-center justify-center gap-2"
                >
                  <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full border border-[#E8EDF4] bg-white">
                    <img
                      src="/images/payments/vodafone.png"
                      alt="Vodafone Cash"
                      className="h-6 w-6 scale-125 object-contain"
                    />
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-md border border-[#E8EDF4] bg-white">
                    <img
                      src="/images/payments/orange.png"
                      alt="Orange Cash"
                      className="h-6 w-6 scale-125 object-contain"
                    />
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full border border-[#E8EDF4] bg-white">
                    <img
                      src="/images/payments/eand.png"
                      alt="e& Cash"
                      className="h-6 w-6 scale-125 object-contain"
                    />
                  </span>
                </div>
                <span className="text-[14px] font-bold leading-tight text-[#112D4E]">
                  المحفظة الإلكترونية
                </span>
                <span className="text-[11px] leading-tight text-[#7A8CA3]">
                  فودافون · أورنج · e&amp; كاش
                </span>
              </button>

              {/* 3. Fawry */}
              <button
                type="button"
                role="radio"
                aria-checked={method === "fawry"}
                onClick={() => setMethod("fawry")}
                className={
                  method === "fawry"
                    ? "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-[1.5px] border-[#3F72AF] bg-[#F4F8FD] p-3.5 text-center transition-colors"
                    : "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#E8EDF4] bg-[#F4F6FA] p-3.5 text-center transition-colors hover:bg-[#EEF2F7]"
                }
              >
                <div
                  dir="ltr"
                  className="flex h-[28px] items-center justify-center"
                >
                  <span className="flex h-7 w-16 items-center justify-center overflow-hidden rounded-lg">
                    <img
                      src="/images/payments/fawry.png"
                      alt="Fawry"
                      className="h-16 w-16 scale-125 object-contain"
                    />
                  </span>
                </div>
                <span className="text-[14px] font-bold leading-tight text-[#112D4E]">
                  فوري
                </span>
                <span className="text-[11px] leading-tight text-[#7A8CA3]">
                  الدفع بالرقم المرجعي
                </span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
              {method === "card" && (
                <>
                  <div>
                    <label
                      htmlFor="card-number"
                      className="mb-1.5 block text-right text-[13px] font-semibold text-[#112D4E]"
                    >
                      رقم البطاقة
                    </label>
                    <div className="flex h-12 items-center justify-between gap-3 rounded-xl border border-[#E2E7F0] bg-[#F4F6FA] px-4 focus-within:border-[#3F72AF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#3F72AF]/12">
                      <input
                        id="card-number"
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        required
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="4532  ••••  ••••  ••••"
                        className="w-full border-0 bg-transparent p-0 text-left text-[15px] font-semibold tabular-nums text-[#112D4E] placeholder:text-[#64748B] focus:outline-none"
                      />
                      <svg
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0 text-[#3F72AF]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect width="20" height="14" x="2" y="5" rx="2" />
                        <line x1="2" x2="22" y1="10" y2="10" />
                      </svg>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="card-expiry"
                        className="mb-1.5 block text-right text-[13px] font-semibold text-[#112D4E]"
                      >
                        تاريخ الانتهاء
                      </label>
                      <div className="flex h-12 items-center rounded-xl border border-[#E2E7F0] bg-[#F4F6FA] px-4 focus-within:border-[#3F72AF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#3F72AF]/12">
                        <input
                          id="card-expiry"
                          type="text"
                          inputMode="numeric"
                          dir="ltr"
                          required
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM / YY"
                          className="w-full border-0 bg-transparent p-0 text-left text-[15px] font-semibold tabular-nums text-[#112D4E] placeholder:text-[#64748B] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="card-cvv"
                        className="mb-1.5 block text-right text-[13px] font-semibold text-[#112D4E]"
                      >
                        رمز الأمان (CVV)
                      </label>
                      <div className="flex h-12 items-center justify-between gap-2 rounded-xl border border-[#E2E7F0] bg-[#F4F6FA] px-4 focus-within:border-[#3F72AF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#3F72AF]/12">
                        <input
                          id="card-cvv"
                          type="password"
                          inputMode="numeric"
                          dir="ltr"
                          maxLength={4}
                          required
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="123"
                          className="w-full border-0 bg-transparent p-0 text-left text-[15px] font-semibold tabular-nums text-[#112D4E] placeholder:text-[#64748B] focus:outline-none"
                        />
                        <svg
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-[#52657A]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect
                            width="18"
                            height="11"
                            x="3"
                            y="11"
                            rx="2"
                            ry="2"
                          />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="card-holder"
                      className="mb-1.5 block text-right text-[13px] font-semibold text-[#112D4E]"
                    >
                      الاسم على البطاقة
                    </label>
                    <div className="flex h-12 items-center rounded-xl border border-[#E2E7F0] bg-[#F4F6FA] px-4 focus-within:border-[#3F72AF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#3F72AF]/12">
                      <input
                        id="card-holder"
                        type="text"
                        dir="ltr"
                        required
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="Ahmed Saeed"
                        className="w-full border-0 bg-transparent p-0 text-left text-[15px] font-semibold text-[#112D4E] placeholder:text-[#64748B] focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              {method === "wallet" && (
                <div>
                  <label
                    htmlFor="wallet-phone"
                    className="mb-1.5 block text-right text-[13px] font-semibold text-[#112D4E]"
                  >
                    رقم المحفظة الإلكترونية
                  </label>
                  <div className="flex h-12 items-center rounded-xl border border-[#E2E7F0] bg-[#F4F6FA] px-4 focus-within:border-[#3F72AF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#3F72AF]/12">
                    <input
                      id="wallet-phone"
                      type="tel"
                      dir="ltr"
                      required
                      value={walletPhone}
                      onChange={(e) => setWalletPhone(e.target.value)}
                      placeholder="010 1234 5678"
                      className="w-full border-0 bg-transparent p-0 text-left text-[15px] font-semibold tabular-nums text-[#112D4E] placeholder:text-[#64748B] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {method === "fawry" && (
                <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBF2] p-4 text-[13.5px] leading-relaxed text-[#78350F]">
                  عند الضغط على إتمام الدفع، سيتم إصدار رقم مرجعي لفوري صالح لمدة
                  24 ساعة للدفع من أي منفذ فوري أو تطبيق MyFawry.
                </div>
              )}

              {/* Submit + Cancel */}
              <div className="mt-2 flex flex-col gap-2.5">
                <button
                  type="submit"
                  className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#112D4E] text-[15px] font-bold text-white transition-colors hover:bg-[#3F72AF]"
                >
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <span>إتمام الدفع وتفعيل الباقة (600 ج.م) ←</span>
                </button>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-[12px] text-[#64748B]">
                  <Link href="/payment/cancelled" className="hover:text-[#112D4E]">
                    إلغاء العملية
                  </Link>
                  <span>·</span>
                  <Link href="/payment/failed" className="hover:text-[#112D4E]">
                    معاينة حالة فشل الدفع
                  </Link>
                </div>

                <p className="mt-1 text-center text-[12.5px] leading-relaxed text-[#52657A]">
                  لا يوجد تجديد تلقائي — نرسل لك تنبيهاً قبل الحصة الرابعة
                  للتجديد باختيارك.
                </p>
              </div>
            </form>
          </section>

          {/* LEFT COLUMN (40%): Order Summary */}
          <aside
            aria-labelledby="order-summary-heading"
            className="rounded-3xl border border-[#E8EDF4] bg-white p-6 shadow-[0_12px_32px_rgba(17,45,78,0.05)] lg:sticky lg:top-6"
          >
            <h2
              id="order-summary-heading"
              className="text-[18px] font-bold leading-snug text-[#112D4E]"
            >
              ملخص الاشتراك
            </h2>

            {/* Teacher Mini-Row */}
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#F9FAFC] p-4">
              <div
                className="h-12 w-12 shrink-0 overflow-hidden rounded-full"
                style={{
                  background: "linear-gradient(180deg, #EC7B9B 0%, #FCE6ED 100%)",
                }}
              >
                <img
                  src="/images/teacher_female_vector.png"
                  alt="أ. منى سعيد"
                  className="block h-full w-full object-cover object-[50%_15%]"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[15px] font-bold leading-snug text-[#112D4E]">
                    أ. منى سعيد
                  </span>
                  <span
                    className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#3F72AF]"
                    title="مدرس معتمد"
                  >
                    <svg
                      aria-hidden="true"
                      className="h-2.5 w-2.5 text-white"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                </div>
                <p className="mt-0.5 text-[12.5px] text-[#52657A]">
                  اللغة العربية · المنهج المصري
                </p>
              </div>
            </div>

            {/* Student Mini-Row */}
            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-[#F9FAFC] p-4">
              <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[#EBF3FA]">
                <img
                  src="/images/student_register_cutout.png"
                  alt="يوسف أحمد"
                  className="block h-full w-full object-cover object-top"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[14px] font-bold leading-snug text-[#112D4E]">
                    يوسف أحمد
                  </span>
                  <span
                    dir="ltr"
                    className="rounded-full bg-[#EBF3FA] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#3F72AF]"
                  >
                    STD-0001
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] text-[#52657A]">
                  الأحد والثلاثاء · مساءً (5 م – 10 م)
                </p>
              </div>
            </div>

            {/* Breakdown */}
            <div className="mt-5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-4 text-[13.5px]">
                <span className="text-[#52657A]">
                  باقة 4 حصص فردية (150 ج.م × 4)
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-[#112D4E]">
                  600 ج.م
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 text-[13.5px]">
                <span className="text-[#52657A]">رسوم المنصة</span>
                <span className="shrink-0 rounded-full bg-[#ECF8F2] px-2.5 py-0.5 text-[12px] font-bold text-[#14532D]">
                  مشمولة
                </span>
              </div>

              <div className="my-1 border-t border-[#EDF1F7]" />

              <div className="flex items-center justify-between gap-4 pt-1">
                <span className="text-[15px] font-bold text-[#112D4E]">
                  الإجمالي المطلوب الآن
                </span>
                <span className="shrink-0 text-[22px] font-bold tabular-nums text-[#112D4E]">
                  600 ج.م
                </span>
              </div>
            </div>

            {/* What Happens Next */}
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#E2ECF7] bg-[#F4F8FD] px-4 py-3.5">
              <svg
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-[#3F72AF]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <p className="text-[12.5px] leading-relaxed text-[#4A5D75]">
                فور إتمام الدفع، يُضاف رصيد 4 حصص لحساب يوسف ويُفتح الشات
                المباشر مع أ. منى سعيد لتثبيت موعد الحصة الأولى.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
