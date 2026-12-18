"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  getAllowedRolesForPath,
  getHomeRouteForRole,
  sanitizeReturnPath,
} from "@/lib/auth/accessControl";
import { adminLogin } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";
import type { LoginGuard, LoginResponse } from "@/lib/api/types";
import { MakanLogo } from "@/components/landing/MakanLogo";

const ALL_GUARDS: LoginGuard[] = ["student", "parent", "teacher", "agent"];
const STUDENT_CODE_PATTERN = /^(STD-|TCH-)/i;

function isValidGuardParam(val: string | null): val is LoginGuard {
  return (
    val === "student" ||
    val === "parent" ||
    val === "teacher" ||
    val === "agent"
  );
}

function getDefaultRouteForGuard(
  guard: string,
  approvalStatus?: string,
): string {
  const normalizedStatus = approvalStatus?.toUpperCase();
  switch (guard) {
    case "teacher":
      return "/teacher/dashboard";
    case "parent":
      return "/parent/dashboard";
    case "student":
      return "/student/dashboard";
    case "agent":
      return normalizedStatus === "ACTIVE"
        ? "/agent/dashboard"
        : "/agent/pending";
    case "admin":
      return "/admin/dashboard";
    default:
      return "/";
  }
}

export function UnifiedLoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, loginWithStudentCode, setSession } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotHint, setShowForgotHint] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function attemptUnifiedLogin(
    trimmedIdentifier: string,
    pwd: string,
  ): Promise<LoginResponse> {
    if (STUDENT_CODE_PATTERN.test(trimmedIdentifier)) {
      return loginWithStudentCode({
        student_code: trimmedIdentifier.toUpperCase(),
        password: pwd,
        entry_point: "unified",
      });
    }

    const hintParam = searchParams.get("guard");
    const guardOrder: LoginGuard[] = isValidGuardParam(hintParam)
      ? [hintParam, ...ALL_GUARDS.filter((g) => g !== hintParam)]
      : ALL_GUARDS;

    let lastError: unknown = null;

    for (const guard of guardOrder) {
      try {
        return await login({
          guard,
          identifier: trimmedIdentifier,
          password: pwd,
          entry_point: "unified",
        });
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          lastError = err;
          continue;
        }
        if (err instanceof ApiError && err.status === 403) {
          Object.assign(err, { _guard: guard });
        }
        throw err;
      }
    }

    if (trimmedIdentifier.includes("@")) {
      try {
        const adminRes = await adminLogin({
          email: trimmedIdentifier,
          password: pwd,
          entry_point: "unified",
        });
        if (adminRes.tokens && adminRes.admin) {
          const adminUser = { ...adminRes.admin, guard: "admin" as const };
          await setSession(adminRes.tokens, adminUser, "unified");
          return {
            guard: "admin",
            entry_point: "unified",
            user: adminUser,
            tokens: adminRes.tokens,
          };
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          lastError = err;
        } else {
          throw err;
        }
      }
    }

    throw lastError ?? new ApiError("بيانات الدخول غير صحيحة.", 401);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier) {
      setErrorMessage("أدخل البريد الإلكتروني أو رقم الهاتف أو كود الطالب.");
      return;
    }
    if (!password) {
      setErrorMessage("أدخل كلمة المرور.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await attemptUnifiedLogin(trimmedIdentifier, password);

      if (
        response.guard === "student" &&
        response.user.must_change_password
      ) {
        router.push("/student/change-password");
        return;
      }

      const safeNext = sanitizeReturnPath(searchParams.get("next"));
      const nextAllowed = safeNext ? getAllowedRolesForPath(safeNext) : null;
      const canUseNext =
        safeNext && (!nextAllowed || nextAllowed.includes(response.guard));

      router.replace(
        canUseNext
          ? safeNext
          : getHomeRouteForRole(
              response.guard,
              response.user.approval_status,
            ),
      );
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 403) {
          const failedGuard = (err as ApiError & { _guard?: LoginGuard })
            ._guard;
          const isPending = err.message.toLowerCase().includes("pending");
          const isRejected =
            err.message.toLowerCase().includes("reject") ||
            err.message.includes("مرفوض");

          if (isPending && (failedGuard === "agent" || !failedGuard)) {
            router.push("/agent/pending");
            return;
          }
          if (isPending && failedGuard === "teacher") {
            router.push("/teacher/pending");
            return;
          }
          if (isRejected) {
            router.push(
              `/account/rejected?role=${encodeURIComponent(failedGuard ?? "teacher")}&reason=${encodeURIComponent(err.message)}`,
            );
            return;
          }

          setErrorMessage(
            err.message || "الحساب مرفوض أو موقوف حالياً. تواصل مع الدعم الفني.",
          );
        } else if (err.status === 401) {
          setErrorMessage(
            "بيانات الدخول غير صحيحة. تحقّق منها وحاول مرة أخرى.",
          );
        } else if (err.status === 423 || err.status === 429) {
          const secMatch = err.message.match(/(\d+)\s*seconds?/i);
          const minutes = secMatch
            ? Math.max(1, Math.ceil(Number(secMatch[1]) / 60))
            : 15;
          setErrorMessage(
            `تم إيقاف المحاولات مؤقتاً لحماية حسابك. حاول مجدداً بعد ${minutes} دقائق.`,
          );
        } else if (err.status >= 500) {
          setErrorMessage(
            "تعذّر الاتصال بالخادم حالياً. حاول مرة أخرى بعد لحظات.",
          );
        } else {
          setErrorMessage(err.message);
        }
      } else {
        setErrorMessage(
          "تعذّر الاتصال بالخادم حالياً. حاول مرة أخرى بعد لحظات.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      dir="rtl"
      className="min-h-dvh bg-[#F9F7F7] text-[#112D4E] antialiased"
    >
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-12">
        {/* RIGHT HALF (50%): Gridded #F9F7F7 Form Zone */}
        <main
          className="flex flex-col justify-between px-6 pt-8 pb-6 lg:col-span-6 lg:px-10"
          style={{
            backgroundColor: "#F9F7F7",
            backgroundImage:
              "linear-gradient(to right, rgba(221, 227, 236, 0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(221, 227, 236, 0.55) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        >
          {/* Top-Right Utility Link */}
          <div className="flex items-center justify-start">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 py-2 text-[14px] font-semibold text-[#4B607F] transition-colors hover:text-[#112D4E]"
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
          <div className="mx-auto my-6 w-full max-w-[460px] rounded-[28px] border border-[#112D4E]/[0.06] bg-white p-7 shadow-[0_1px_3px_rgba(17,45,78,0.04),0_24px_48px_-12px_rgba(17,45,78,0.08)] sm:p-9">
            {/* Header */}
            <div className="text-right">
              <h1 className="text-[26px] font-bold leading-[1.3] text-[#112D4E]">
                تسجيل الدخول
              </h1>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-[#F5C2C7] bg-[#FDF2F4] px-4 py-3 text-[13px] font-medium leading-[1.6] text-[#9F1239]"
              >
                <p>{errorMessage}</p>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="mt-6" noValidate>
              {/* Field 1: Unified Smart Identifier */}
              <div>
                  <label
                    htmlFor="login-identifier"
                    className="mb-2 block text-right text-[14px] font-semibold leading-[1.4] text-[#112D4E]"
                  >
                    البريد الإلكتروني أو رقم الهاتف أو كود الطالب
                  </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF3FA] text-[#3F72AF]">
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
                        <circle cx="12" cy="8" r="4" />
                        <path d="M20 21a8 8 0 0 0-16 0" />
                      </svg>
                    </span>
                  </span>
                  <input
                    id="login-identifier"
                    type="text"
                    autoComplete="username"
                    dir="auto"
                    style={{ unicodeBidi: "isolate" }}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="name@example.com أو STD-0001"
                    className="h-[52px] w-full rounded-[16px] border border-[#E2E7F0] bg-[#F4F6FA] pr-14 pl-4 text-right text-[14px] tabular-nums text-[#112D4E] placeholder:text-[#7A8CA3] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#DBE2EF]"
                  />
                </div>
              </div>

              {/* Field 2: Password */}
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="text-[14px] font-semibold leading-[1.4] text-[#112D4E]"
                  >
                    كلمة المرور
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotHint(true)}
                    className="cursor-pointer text-[13px] font-semibold text-[#3F72AF] transition-colors hover:text-[#112D4E]"
                  >
                    نسيت كلمة المرور؟
                  </button>
                </div>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-[#5A6B82]">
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
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    dir="rtl"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-[52px] w-full rounded-[16px] border border-[#E2E7F0] bg-[#F4F6FA] pr-14 pl-12 text-right text-[14px] text-[#112D4E] placeholder:text-[#7A8CA3] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#DBE2EF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"
                    }
                    className="absolute inset-y-0 left-2 inline-flex w-10 cursor-pointer items-center justify-center rounded-lg text-[#4B607F] transition-colors hover:text-[#112D4E]"
                  >
                    {showPassword ? (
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
                        <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    ) : (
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
                        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                        <line x1="2" x2="22" y1="2" y2="22" />
                      </svg>
                    )}
                  </button>
                </div>

                {showForgotHint && (
                  <div
                    role="status"
                    className="mt-2.5 flex items-start justify-between gap-2 rounded-xl border border-[#DCE5F0] bg-[#F4F6FA] px-3.5 py-2.5 text-[12.5px] leading-[1.65] text-[#334E68]"
                  >
                    <p>
                      {STUDENT_CODE_PATTERN.test(identifier.trim()) ? (
                        "لاستعادة كلمة مرور حساب الطالب، اطلب من ولي الأمر إعادة تعيينها من لوحته."
                      ) : (
                        <>
                          يمكن للطلاب استعادة كلمة المرور من لوحة ولي الأمر، ولأولياء الأمور والمدرسين والوكلاء يمكن التواصل مع دعم منصة مكان عبر{" "}
                          <a
                            href={
                              process.env.NEXT_PUBLIC_WHATSAPP_URL ||
                              "https://wa.me/201277738972"
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-[#3F72AF] underline hover:text-[#112D4E]"
                          >
                            واتساب الدعم
                          </a>{" "}
                          لإعادة تعيينها.
                        </>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowForgotHint(false)}
                      aria-label="إغلاق التنبيه"
                      className="shrink-0 cursor-pointer rounded p-0.5 text-[#5A6B82] hover:text-[#112D4E]"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>

              {/* Primary Tactile Pill CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="relative mt-6 inline-flex h-[54px] w-full cursor-pointer items-center justify-center rounded-full bg-[#112D4E] px-14 text-[16px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_12px_28px_rgba(17,45,78,0.20)] transition-colors hover:bg-[#193D68] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#DBE2EF] disabled:cursor-not-allowed disabled:opacity-65"
              >
                <span>
                  {isSubmitting ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
                </span>
                <span
                  className="absolute left-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.18]"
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

            {/* Bottom Account Prompt */}
            <div className="mt-5 text-center">
              <p className="text-[14px] text-[#4B607F]">
                ليس لديك حساب؟{" "}
                <Link
                  href="/register"
                  className="font-bold text-[#3F72AF] transition-colors hover:text-[#112D4E]"
                >
                  إنشاء حساب
                </Link>
              </p>
            </div>
          </div>

          {/* Bottom Page Footer */}
          <footer className="text-center text-[12px] text-[#4B607F]">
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

        {/* LEFT HALF (50%): Soft Light Mint-Sage Gate Gradient Inset Panel */}
        <aside className="hidden p-5 lg:col-span-6 lg:flex">
          <div
            className="relative flex w-full flex-col justify-between overflow-hidden rounded-[28px] px-7 pt-7 pb-0"
            style={{
              background:
                "linear-gradient(180deg, #A8D8C6 0%, #D9F0E7 55%, #F4FAF7 100%)",
            }}
          >
            {/* Upper-Third Headline with Deep Navy Makan Logo */}
            <div className="relative z-10 mt-10 mb-4 px-4 text-center">
              <h2 className="inline-flex flex-wrap items-center justify-center gap-3 text-[28px] font-bold leading-[1.35] text-[#112D4E]">
                <span>أهلاً بك في</span>
                <MakanLogo variant="default" size="lg" />
              </h2>
              <p className="mt-2.5 text-[15px] font-medium text-[#112D4E]/75">
                حسابك التعليمي كطالب، ولي أمر، مدرس، أو وكيل.
              </p>
            </div>

            {/* Bottom-Anchored 4-Role Group Illustration */}
            <div className="relative z-10 mt-auto flex w-full items-end justify-center">
              <img
                src="/images/unified_login_roles.jpg"
                alt="الطالب وولي الأمر والمدرس والوكيل في منصة مكان"
                className="block max-h-[450px] w-full max-w-[540px] select-none rounded-t-3xl object-contain object-bottom xl:max-h-[490px]"
              />
            </div>

            {/* Smooth Pure-White Bottom Fade Overlay */}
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
