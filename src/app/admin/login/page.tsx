"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { adminLogin } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";
import { MakanLogo } from "@/components/landing/MakanLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const { setSession } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage("يرجى إدخال البريد الإلكتروني وكلمة المرور.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await adminLogin({
        email: email.trim(),
        password,
        entry_point: "admin",
      });
      if (res.tokens && res.admin) {
        await setSession(res.tokens, { ...res.admin, guard: "admin" }, "admin");
        router.replace("/admin/dashboard");
        return;
      }
      setErrorMessage("استجابة تسجيل الدخول غير مكتملة.");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(
          err.status === 401 ? "بيانات مدير النظام غير صحيحة." : err.message,
        );
      } else {
        setErrorMessage("تعذر الاتصال بالخادم حالياً.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      dir="rtl"
      className="relative min-h-dvh w-full overflow-x-hidden bg-[#F9F7F7] text-[#112D4E]"
    >
      {/* Top-Faded Architectural Grid & Soft Atmospheric Wash (top 45% only per Stitch) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[45vh] w-full"
        style={{
          backgroundColor: "rgba(219, 226, 239, 0.24)",
          backgroundImage:
            "linear-gradient(to right, rgba(63, 114, 175, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(63, 114, 175, 0.08) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.55) 55%, rgba(0, 0, 0, 0) 100%)",
          maskImage:
            "linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.55) 55%, rgba(0, 0, 0, 0) 100%)",
        }}
      />

      <div className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-between px-6">
        <div className="h-6 shrink-0" aria-hidden="true" />

        {/* Centered Elevated Stitch Admin Card (460px width, 36px padding, 28px radius) */}
        <main className="flex w-full items-center justify-center py-8">
          <section
            aria-labelledby="admin-login-heading"
            className="w-full max-w-[460px] rounded-[28px] border border-[#112D4E]/[0.07] bg-white p-7 shadow-[0_2px_6px_rgba(17,45,78,0.03),0_24px_56px_-12px_rgba(17,45,78,0.10)] sm:p-9"
          >
            {/* 1. Top Brand & Role Pill (centered) */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <MakanLogo size="md" />
              <span className="inline-flex items-center rounded-full bg-[#112D4E] px-2.5 py-[3px] text-[11px] leading-[1.4] font-semibold text-white">
                إدارة المنصة
              </span>
            </div>

            {/* 2. Bespoke 3D Security Emblem & Heading (centered) */}
            <div className="mt-6 flex flex-col items-center text-center">
              <img
                src="/images/verified_shield_vector.png"
                alt=""
                aria-hidden="true"
                className="h-[68px] w-[68px] object-contain"
              />

              <h1
                id="admin-login-heading"
                className="mt-4 text-[22px] leading-[1.35] font-bold text-[#112D4E]"
              >
                دخول مدير النظام
              </h1>

              <p className="mt-2 text-[14px] leading-[1.65] font-normal text-[#52657A]">
                أدخل البريد الإلكتروني وكلمة المرور للدخول مباشرة إلى لوحة
                الإدارة.
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-5 rounded-2xl border border-[#FECDD3] bg-[#FDF2F5] px-4 py-3 text-[13px] font-semibold text-[#BE123C]"
              >
                {errorMessage}
              </div>
            )}

            {/* 3. Direct 1-Step Email + Password Form */}
            <form
              onSubmit={handleSubmit}
              className="mt-6 flex flex-col gap-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-2 block text-[13.5px] font-semibold text-[#112D4E]"
                >
                  البريد الإلكتروني
                </label>
                <input
                  id="admin-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@makanedu.com"
                  autoComplete="username"
                  className="h-[52px] w-full rounded-[16px] border border-[#112D4E]/[0.08] bg-[#F4F6FA] px-4 text-right text-[14px] text-[#112D4E] transition-colors placeholder:text-[#7A8CA3] focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/15 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-2 block text-[13.5px] font-semibold text-[#112D4E]"
                >
                  كلمة المرور
                </label>
                <div className="relative flex items-center">
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="h-[52px] w-full rounded-[16px] border border-[#112D4E]/[0.08] bg-[#F4F6FA] pr-4 pl-12 text-right text-[14px] text-[#112D4E] transition-colors placeholder:text-[#7A8CA3] focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={
                      showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"
                    }
                    className="absolute left-3.5 cursor-pointer border-0 bg-transparent p-1 text-[#7A8CA3] transition-colors hover:text-[#112D4E]"
                  >
                    {showPassword ? (
                      <svg
                        className="h-[18px] w-[18px]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    ) : (
                      <svg
                        className="h-[18px] w-[18px]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Primary Tactile Pill CTA with 32px translucent white circle on left */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="relative mt-2 inline-flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full bg-[#112D4E] text-[14.5px] font-bold text-white shadow-[0_12px_24px_-8px_rgba(17,45,78,0.36)] transition-colors hover:bg-[#193d68] disabled:cursor-not-allowed disabled:opacity-65"
              >
                <span>
                  {isSubmitting
                    ? "جاري تسجيل الدخول..."
                    : "الدخول للوحة الإدارة"}
                </span>
                <span
                  className="absolute left-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.16]"
                  aria-hidden="true"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 12H5" />
                    <path d="m12 19-7-7 7-7" />
                  </svg>
                </span>
              </button>
            </form>

            {/* Secondary Quiet Link below */}
            <div className="mt-4 flex items-center justify-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#52657A] transition-colors hover:text-[#112D4E]"
              >
                <span>العودة للرئيسية →</span>
              </Link>
            </div>
          </section>
        </main>

        {/* Quiet Bottom Security Footnote */}
        <footer className="shrink-0 pb-6 text-center">
          <p className="text-[12px] font-normal text-[#52657A]">
            منصة مكان · دخول محمي ومخصص لفريق الإدارة فقط
          </p>
        </footer>
      </div>
    </div>
  );
}
