"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ApiError, apiFetch, getAccessToken } from "@/lib/api/client";

export default function StudentForcePasswordChangePage() {
  const router = useRouter();
  const { user, refreshUser, logout } = useAuth();

  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace("/login");
    }
  }, [router]);

  const strengthLevel =
    password.length === 0
      ? 0
      : password.length < 8
        ? 1
        : /[A-Z0-9!@#$%^&*]/.test(password) && password.length >= 10
          ? 3
          : 2;

  const strengthLabel =
    strengthLevel === 0
      ? ""
      : strengthLevel === 1
        ? "كلمة مرور قصيرة (8 أحرف على الأقل)"
        : strengthLevel === 2
          ? "كلمة مرور جيدة"
          : "كلمة مرور قوية";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 8) {
      setErrorMsg("يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل.");
      return;
    }
    if (password !== passwordConfirm) {
      setErrorMsg("كلمتا المرور غير متطابقتين.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch<{ updated: boolean }>("/me/password", {
        method: "PUT",
        body: JSON.stringify({
          password,
          password_confirmation: passwordConfirm,
        }),
      });
      await refreshUser();
      router.push("/student/dashboard");
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : "تعذر تحديث كلمة المرور. حاول مرة أخرى.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const studentCode = user?.student_code || user?.code || "STD-0001";

  return (
    <div dir="rtl" className="min-h-dvh bg-[#F9F7F7] text-[#112D4E] antialiased">
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-12">
        {/* RIGHT HALF (50%): Gridded #F9F7F7 */}
        <main
          className="flex flex-col justify-between px-6 pt-8 pb-6 lg:col-span-6 lg:px-10"
          style={{
            backgroundColor: "#F9F7F7",
            backgroundImage:
              "linear-gradient(to right, rgba(221, 227, 236, 0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(221, 227, 236, 0.55) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        >
          {/* Top-Right Exit Link (No Skip) */}
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => {
                void logout().then(() => router.push("/login"));
              }}
              className="inline-flex cursor-pointer items-center gap-2 py-2 text-[14px] font-medium text-[#5A6B7C] transition-colors hover:text-[#112D4E]"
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
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" x2="9" y1="12" y2="12" />
              </svg>
              <span>تسجيل الخروج</span>
            </button>
          </div>

          {/* Vertically Centered Card */}
          <div
            className="mx-auto my-6 w-full max-w-[450px] rounded-[28px] border border-[#112D4E]/[0.06] bg-white p-9 text-right"
            style={{
              boxShadow:
                "0 1px 3px rgba(17, 45, 78, 0.04), 0 24px 48px -12px rgba(17, 45, 78, 0.08)",
            }}
          >
            <div className="flex justify-start">
              <span
                dir="ltr"
                className="inline-flex items-center rounded-full bg-[#EDF2F9] px-3.5 py-1.5 text-[12.5px] font-semibold tabular-nums text-[#112D4E]"
              >
                كود الطالب: {studentCode}
              </span>
            </div>

            <h1 className="mt-4 text-[25px] leading-[1.35] font-bold text-[#112D4E]">
              اختر كلمة مرور جديدة
            </h1>
            <p className="mt-2 text-[14.5px] leading-[1.65] text-[#5A6B7C]">
              تم إعادة تعيين كلمة مرورك مؤقتاً — اختر كلمة مرور جديدة خاصة بك
              للمتابعة.
            </p>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-[#FECDD3] bg-[#FDF2F5] px-4 py-3 text-[13px] font-semibold text-[#BE123C]"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6">
              <div>
                <label
                  htmlFor="student-new-password"
                  className="mb-2 block text-right text-[14px] leading-[1.4] font-semibold text-[#112D4E]"
                >
                  كلمة المرور الجديدة
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                    <span className="flex h-8 w-8 items-center justify-center rounded bg-[#EEF3FA] text-[#3F72AF]">
                      <svg
                        aria-hidden="true"
                        className="h-4 w-4"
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
                    </span>
                  </span>
                  <input
                    id="student-new-password"
                    type={showPassword ? "text" : "password"}
                    dir="rtl"
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="8 أحرف على الأقل"
                    className="h-[54px] w-full rounded-[16px] border border-[#112D4E]/[0.08] bg-[#F4F6FA] pr-14 pl-12 text-right text-[14px] text-[#112D4E] transition-all placeholder:text-[#5A6B7C] focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/14 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="إظهار أو إخفاء كلمة المرور"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 left-3 flex w-8 cursor-pointer items-center justify-center text-[#5A6B7C] transition-colors hover:text-[#112D4E]"
                  >
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </div>

                {strengthLevel > 0 && (
                  <div className="mt-2.5">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      {[1, 2, 3].map((seg) => (
                        <span
                          key={seg}
                          className="h-1 flex-1 rounded-full transition-colors"
                          style={{
                            backgroundColor:
                              strengthLevel >= seg
                                ? strengthLevel === 1
                                  ? "#B45309"
                                  : "#15803D"
                                : "#E2E8F0",
                          }}
                        />
                      ))}
                    </div>
                    <p
                      className="mt-1.5 text-right text-[12.5px] font-semibold"
                      style={{
                        color: strengthLevel === 1 ? "#B45309" : "#15803D",
                      }}
                    >
                      {strengthLabel}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4">
                <label
                  htmlFor="student-confirm-password"
                  className="mb-2 block text-right text-[14px] leading-[1.4] font-semibold text-[#112D4E]"
                >
                  تأكيد كلمة المرور الجديدة
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                    <span className="flex h-8 w-8 items-center justify-center rounded bg-[#EAEFF6] text-[#5A6B7C]">
                      <svg
                        aria-hidden="true"
                        className="h-4 w-4"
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
                    </span>
                  </span>
                  <input
                    id="student-confirm-password"
                    type={showConfirm ? "text" : "password"}
                    dir="rtl"
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    placeholder="أعد كتابة كلمة المرور"
                    className="h-[54px] w-full rounded-[16px] border border-[#112D4E]/[0.08] bg-[#F4F6FA] pr-14 pl-12 text-right text-[14px] text-[#112D4E] transition-all placeholder:text-[#5A6B7C] focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/14 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="إظهار أو إخفاء تأكيد كلمة المرور"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute inset-y-0 left-3 flex w-8 cursor-pointer items-center justify-center text-[#5A6B7C] transition-colors hover:text-[#112D4E]"
                  >
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="relative mt-6 inline-flex h-[54px] w-full cursor-pointer items-center justify-center rounded-full bg-[#112D4E] px-14 text-[16px] font-bold text-white transition-colors hover:bg-[#193D68] disabled:opacity-60"
              >
                <span>
                  {submitting ? "جاري الحفظ..." : "حفظ والمتابعة للوحة الطالب"}
                </span>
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
              </button>
            </form>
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

        {/* LEFT HALF (50%): Student Gate Calm Sky-Steel Blue Panel */}
        <aside className="hidden p-5 lg:col-span-6 lg:flex">
          <div
            className="relative flex w-full flex-col justify-between gap-6 overflow-hidden rounded-[28px] px-7 pt-7 pb-0"
            style={{
              background:
                "linear-gradient(180deg, #619DC6 0%, #B8D6EA 55%, #F4F9FC 100%)",
            }}
          >
            <div className="relative z-10 mt-14 px-4 text-center">
              <h2 className="inline-flex flex-wrap items-center justify-center gap-2.5 text-[26px] leading-[1.35] font-bold text-[#112D4E]">
                <span>حسابك الآمن في</span>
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
                src="/images/student_pass_key_vector.png"
                alt="حماية حساب الطالب في مكان"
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
