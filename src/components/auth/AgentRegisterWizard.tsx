"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { checkAvailability, registerAgent } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { MakanLogo } from "@/components/landing/MakanLogo";
import { TurnstileWidget } from "@/components/auth/TurnstileWidget";

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

const TEACHER_COUNT_OPTIONS = [
  { label: "1 – 5 مدرسين", value: 5 },
  { label: "6 – 20 مدرس", value: 20 },
  { label: "21 – 50 مدرس", value: 50 },
  { label: "أكثر من 50 مدرس", value: 60 },
];

const stepVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? -24 : 24,
    filter: "blur(3px)",
  }),
  center: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: { duration: 0.3, ease: LUXURY_EASE },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? 24 : -24,
    filter: "blur(3px)",
    transition: { duration: 0.22, ease: LUXURY_EASE },
  }),
};

function normalizeEgyptPhoneInput(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  let local = digits;
  if (local.startsWith("20") && local.length >= 11) {
    local = local.slice(2);
  }
  if (local.startsWith("0")) {
    local = local.slice(1);
  }
  if (!/^1[0125]\d{8}$/.test(local)) {
    return null;
  }
  return `+20${local}`;
}

export function AgentRegisterWizard() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [direction, setDirection] = useState<1 | -1>(1);

  const [name, setName] = useState("");
  const [expectedTeachersCount, setExpectedTeachersCount] = useState<number>(5);
  const [teacherCountOpen, setTeacherCountOpen] = useState(false);

  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [isCheckingStep, setIsCheckingStep] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  function goToStep(next: 1 | 2 | 3, dir: 1 | -1) {
    setDirection(dir);
    setStep(next);
  }

  function handleNextFromStep1(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setNameError(null);

    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setNameError("يرجى إدخال الاسم الكامل أو اسم الأكاديمية (حرفان على الأقل).");
      return;
    }
    if (/^\d+$/.test(trimmed)) {
      setNameError("يرجى إدخال اسم صحيح لا يقتصر على أرقام فقط.");
      return;
    }
    if (!termsAccepted) {
      setErrorMessage("يجب الموافقة على الشروط والأحكام وسياسة الخصوصية.");
      return;
    }
    goToStep(2, 1);
  }

  async function handleNextFromStep2(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setPhoneError(null);
    setEmailError(null);

    const normalizedPhone = normalizeEgyptPhoneInput(phone);
    const trimmedEmail = email.trim();
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail);

    let hasClientError = false;
    if (!normalizedPhone) {
      setPhoneError("يرجى إدخال رقم موبايل مصري صحيح (مثال: 01012345678).");
      hasClientError = true;
    }
    if (!isEmailValid) {
      setEmailError("يرجى إدخال بريد إلكتروني صحيح (مثال: agent@example.com).");
      hasClientError = true;
    }
    if (hasClientError || !normalizedPhone) {
      return;
    }

    setIsCheckingStep(true);
    try {
      await checkAvailability({
        phone: normalizedPhone,
        email: trimmedEmail,
      });
      goToStep(3, 1);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors?.phone?.[0]) {
          setPhoneError(err.errors.phone[0]);
        }
        if (err.errors?.email?.[0]) {
          setEmailError(err.errors.email[0]);
        }
        if (!err.errors?.phone && !err.errors?.email) {
          setErrorMessage(err.message);
        }
      } else {
        setErrorMessage(
          "تعذر التحقق من بيانات التواصل حالياً. تأكد من تشغيل الباك إند والمحاولة مجدداً.",
        );
      }
    } finally {
      setIsCheckingStep(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setPasswordError(null);

    if (password.length < 8) {
      setPasswordError("يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.");
      return;
    }
    if (!termsAccepted) {
      setErrorMessage("يجب الموافقة على الشروط والأحكام وسياسة الخصوصية.");
      return;
    }

    if (!turnstileToken) {
      setErrorMessage("يرجى إتمام التحقق الأمني أولاً.");
      return;
    }

    const formattedPhone =
      normalizeEgyptPhoneInput(phone) ?? `+20${phone.replace(/\D/g, "")}`;

    setIsSubmitting(true);
    try {
      await registerAgent({
        name: name.trim(),
        email: email.trim(),
        phone: formattedPhone,
        password,
        expected_teachers_count: expectedTeachersCount,
        terms_accepted: true,
        cf_turnstile_response: turnstileToken,
      });
      router.push("/agent/pending");
    } catch (err) {
      setTurnstileToken("");
      setTurnstileResetKey((k) => k + 1);
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setErrorMessage(
            "البريد الإلكتروني أو رقم الهاتف مسجّل بالفعل في حساب آخر.",
          );
        } else if (err.errors) {
          const firstKey = Object.keys(err.errors)[0];
          const firstMsg = firstKey ? err.errors[firstKey]?.[0] : undefined;
          setErrorMessage(firstMsg || err.message);
        } else {
          setErrorMessage(err.message);
        }
      } else {
        setErrorMessage(
          "تعذر الاتصال بالخادم حالياً. تأكد من تشغيل الباك إند والمحاولة مجدداً.",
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
        {/* RIGHT HALF (50%): Pure Gridded #F9F7F7 Form Zone */}
        <main
          className="flex flex-col justify-between px-6 py-8 lg:col-span-6 lg:px-10"
          style={{
            backgroundColor: "#F9F7F7",
            backgroundImage:
              "linear-gradient(to right, rgba(221, 227, 236, 0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(221, 227, 236, 0.55) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        >
          {/* Top-Right Utility Link */}
          <div className="flex items-center justify-between gap-4">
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
            <Link
              href="/register"
              className="inline-flex min-h-[44px] items-center py-2 text-[13.5px] font-semibold text-[#3F72AF] transition-colors hover:text-[#112D4E]"
            >
              تغيير نوع الحساب
            </Link>
          </div>

          {/* Vertically Centered Elevated Registration Card */}
          <motion.div
            layout={!prefersReducedMotion}
            transition={{
              layout: { duration: 0.3, ease: LUXURY_EASE },
            }}
            className="mx-auto my-6 w-full max-w-[480px] overflow-hidden rounded-[28px] border border-[#112D4E]/[0.06] bg-white p-8 shadow-[0_1px_3px_rgba(17,45,78,0.04),0_24px_48px_-12px_rgba(17,45,78,0.08)] sm:p-10"
          >
            {/* Minimal Step Progress Header */}
            <div className="text-right">
              <p className="text-[13px] font-semibold leading-[1.4] text-[#4B607F]">
                الخطوة{" "}
                <span dir="ltr" className="inline-block tabular-nums">
                  {step}
                </span>{" "}
                من{" "}
                <span dir="ltr" className="inline-block tabular-nums">
                  3
                </span>
              </p>
              <div
                className="mt-2 grid grid-cols-3 gap-2"
                aria-label={`تقدم التسجيل: الخطوة ${step} من 3`}
              >
                {[1, 2, 3].map((idx) => {
                  const active = idx <= step;
                  return (
                    <div
                      key={idx}
                      className="h-1 overflow-hidden rounded-full bg-[#E2E7F0]"
                    >
                      <motion.div
                        initial={false}
                        animate={{ scaleX: active ? 1 : 0 }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { duration: 0.35, ease: LUXURY_EASE }
                        }
                        style={{ transformOrigin: "right" }}
                        className="h-full w-full rounded-full bg-[#3F72AF]"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {errorMessage && (
                <motion.div
                  key="wizard-error"
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: -6 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: LUXURY_EASE }}
                  role="alert"
                  className="mt-5 rounded-2xl border border-[#F5C2C7] bg-[#FDF2F4] px-4 py-3 text-[13px] font-medium leading-[1.6] text-[#9F1239]"
                >
                  {errorMessage}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Directional Animated Step Body */}
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              {step === 1 && (
                <motion.div
                  key="step-1"
                  custom={direction}
                  variants={prefersReducedMotion ? undefined : stepVariants}
                  initial={prefersReducedMotion ? false : "enter"}
                  animate="center"
                  exit={prefersReducedMotion ? undefined : "exit"}
                >
                  <div className="mt-6 text-right">
                    <h1 className="mb-1.5 text-[26px] font-bold leading-[1.3] text-[#112D4E]">
                      سجّل كوكيل أو أكاديمية
                    </h1>
                    <p className="text-pretty text-[14.5px] leading-[1.6] text-[#4B607F]">
                      ابدأ باسمك أو اسم أكاديميتك وحجم شبكتك التعليمية.
                    </p>
                  </div>

                  <form
                    onSubmit={handleNextFromStep1}
                    className="mt-6 flex flex-col gap-5"
                    noValidate
                  >
                    {/* Field 1: Full Name or Academy Name */}
                    <div>
                      <label
                        htmlFor="agent-name"
                        className="mb-2 block text-[13.5px] font-semibold leading-[1.4] text-[#112D4E]"
                      >
                        الاسم الكامل أو اسم الأكاديمية
                      </label>
                      <div className="relative">
                        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2F7] text-[#3F72AF]">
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
                              <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
                              <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
                              <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
                              <path d="M10 6h4" />
                              <path d="M10 10h4" />
                              <path d="M10 14h4" />
                              <path d="M10 18h4" />
                            </svg>
                          </span>
                        </span>
                        <input
                          id="agent-name"
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (nameError) setNameError(null);
                          }}
                          aria-invalid={!!nameError}
                          placeholder="مثال: أكاديمية النور التعليمية"
                          className={`h-[52px] w-full rounded-[16px] border pr-14 pl-4 text-right text-[14px] text-[#112D4E] placeholder:text-[#7A8CA3] transition-colors focus:bg-white focus:outline-none focus:ring-4 ${
                            nameError
                              ? "border-[#E11D48] bg-[#FFF5F6] focus:border-[#E11D48] focus:ring-[#FFE4E6]"
                              : "border-[#E2E7F0] bg-[#F4F6FA] focus:border-[#3F72AF] focus:ring-[#DBE2EF]"
                          }`}
                        />
                      </div>
                      {nameError && (
                        <p className="mt-1.5 text-[12.5px] font-medium text-[#BE123C]">
                          {nameError}
                        </p>
                      )}
                    </div>

                    {/* Field 2: Expected Number of Teachers */}
                    <div>
                      <label
                        htmlFor="teacher-count"
                        className="mb-2 block text-[13.5px] font-semibold leading-[1.4] text-[#112D4E]"
                      >
                        العدد المتوقع للمدرسين
                      </label>
                      <div className="relative">
                        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-[#4B607F]">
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
                              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                              <circle cx="9" cy="7" r="4" />
                              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                          </span>
                        </span>
                        <button
                          id="teacher-count"
                          type="button"
                          aria-haspopup="listbox"
                          aria-expanded={teacherCountOpen}
                          onClick={() => setTeacherCountOpen((v) => !v)}
                          className="flex h-[52px] w-full cursor-pointer items-center justify-between rounded-[16px] border border-[#E2E7F0] bg-[#F4F6FA] pr-14 pl-11 text-right text-[14px] text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#DBE2EF]"
                        >
                          <span className="truncate">
                            {TEACHER_COUNT_OPTIONS.find(
                              (o) => o.value === expectedTeachersCount,
                            )?.label ?? "1 – 5 مدرسين"}
                          </span>
                        </button>
                        {teacherCountOpen && (
                          <ul
                            role="listbox"
                            className="absolute right-0 left-0 z-30 mt-1.5 overflow-hidden rounded-[16px] border border-[#E2E7F0] bg-white py-1 shadow-[0_14px_32px_rgba(17,45,78,0.12)]"
                          >
                            {TEACHER_COUNT_OPTIONS.map((opt) => {
                              const active = opt.value === expectedTeachersCount;
                              return (
                                <li key={opt.value}>
                                  <button
                                    type="button"
                                    role="option"
                                    aria-selected={active}
                                    onClick={() => {
                                      setExpectedTeachersCount(opt.value);
                                      setTeacherCountOpen(false);
                                    }}
                                    className={`flex w-full items-center justify-between px-4 py-2.5 text-right text-[14px] transition-colors ${
                                      active
                                        ? "bg-[#EEF2F7] font-bold text-[#112D4E]"
                                        : "text-[#4B607F] hover:bg-[#F8FAFC] hover:text-[#112D4E]"
                                    }`}
                                  >
                                    <span>{opt.label}</span>
                                    {active && (
                                      <span className="text-xs font-bold text-[#3F72AF]">
                                        ✓
                                      </span>
                                    )}
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#4B607F]"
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
                            <path d="m6 9 6 6 6-6" />
                          </svg>
                        </span>
                      </div>
                    </div>

                    {/* Terms Consent */}
                    <label
                      htmlFor="agent-consent"
                      className="flex cursor-pointer items-center gap-3 text-[13px] leading-[1.6] text-[#4B607F]"
                    >
                      <input
                        id="agent-consent"
                        type="checkbox"
                        checked={termsAccepted}
                        onChange={(e) => {
                          setTermsAccepted(e.target.checked);
                          if (errorMessage) setErrorMessage(null);
                        }}
                        className="h-5 w-5 shrink-0 rounded-md border-[#E2E7F0] text-[#3F72AF] focus:ring-[#3F72AF]"
                      />
                      <span>
                        أوافق على{" "}
                        <Link
                          href="/terms"
                          className="font-semibold text-[#3F72AF] hover:underline"
                        >
                          الشروط والأحكام
                        </Link>{" "}
                        و{" "}
                        <Link
                          href="/privacy"
                          className="font-semibold text-[#3F72AF] hover:underline"
                        >
                          سياسة الخصوصية
                        </Link>
                      </span>
                    </label>

                    <motion.button
                      type="submit"
                      whileTap={
                        prefersReducedMotion ? undefined : { scale: 0.985 }
                      }
                      className="relative mt-2 inline-flex h-[54px] w-full cursor-pointer items-center justify-center rounded-full bg-[#112D4E] px-14 text-[16px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_12px_28px_rgba(17,45,78,0.20)] transition-colors hover:bg-[#193D68] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#DBE2EF]"
                    >
                      <span>التالي</span>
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
                    </motion.button>
                  </form>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step-2"
                  custom={direction}
                  variants={prefersReducedMotion ? undefined : stepVariants}
                  initial={prefersReducedMotion ? false : "enter"}
                  animate="center"
                  exit={prefersReducedMotion ? undefined : "exit"}
                >
                  <div className="mt-6 text-right">
                    <h1 className="mb-1.5 text-[26px] font-bold leading-[1.3] text-[#112D4E]">
                      بيانات التواصل والاعتماد
                    </h1>
                    <p className="text-pretty text-[14.5px] leading-[1.6] text-[#4B607F]">
                      سيتواصل معك فريق مكان على هذا الرقم لتفعيل حسابك.
                    </p>
                  </div>

                  <form
                    onSubmit={handleNextFromStep2}
                    className="mt-6 flex flex-col gap-5"
                    noValidate
                  >
                    {/* Phone */}
                    <div>
                      <label
                        htmlFor="agent-phone"
                        className="mb-2 block text-[13.5px] font-semibold leading-[1.4] text-[#112D4E]"
                      >
                        رقم الهاتف (واتساب للتواصل والاعتماد)
                      </label>
                      <div className="relative">
                        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2F7] text-[#3F72AF]">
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
                              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                            </svg>
                          </span>
                        </span>
                        <input
                          id="agent-phone"
                          type="tel"
                          dir="ltr"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (phoneError) setPhoneError(null);
                          }}
                          aria-invalid={!!phoneError}
                          placeholder="010 1234 5678"
                          className={`h-[52px] w-full rounded-[16px] border pr-14 pl-20 text-right text-[14px] tabular-nums text-[#112D4E] placeholder:text-[#7A8CA3] transition-colors focus:bg-white focus:outline-none focus:ring-4 ${
                            phoneError
                              ? "border-[#E11D48] bg-[#FFF5F6] focus:border-[#E11D48] focus:ring-[#FFE4E6]"
                              : "border-[#E2E7F0] bg-[#F4F6FA] focus:border-[#3F72AF] focus:ring-[#DBE2EF]"
                          }`}
                        />
                        <span
                          dir="ltr"
                          className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[13px] font-bold tabular-nums text-[#4B607F]"
                        >
                          +20
                        </span>
                      </div>
                      {phoneError && (
                        <p className="mt-1.5 text-[12.5px] font-medium text-[#BE123C]">
                          {phoneError}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label
                        htmlFor="agent-email"
                        className="mb-2 block text-[13.5px] font-semibold leading-[1.4] text-[#112D4E]"
                      >
                        البريد الإلكتروني
                      </label>
                      <div className="relative">
                        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-[#4B607F]">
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
                              <rect
                                width="20"
                                height="16"
                                x="2"
                                y="4"
                                rx="2"
                              />
                              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                            </svg>
                          </span>
                        </span>
                        <input
                          id="agent-email"
                          type="email"
                          dir="ltr"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (emailError) setEmailError(null);
                          }}
                          aria-invalid={!!emailError}
                          placeholder="agent@example.com"
                          className={`h-[52px] w-full rounded-[16px] border pr-14 pl-4 text-right text-[14px] text-[#112D4E] placeholder:text-[#7A8CA3] transition-colors focus:bg-white focus:outline-none focus:ring-4 ${
                            emailError
                              ? "border-[#E11D48] bg-[#FFF5F6] focus:border-[#E11D48] focus:ring-[#FFE4E6]"
                              : "border-[#E2E7F0] bg-[#F4F6FA] focus:border-[#3F72AF] focus:ring-[#DBE2EF]"
                          }`}
                        />
                      </div>
                      {emailError && (
                        <p className="mt-1.5 text-[12.5px] font-medium text-[#BE123C]">
                          {emailError}
                        </p>
                      )}
                    </div>

                    <div className="mt-2 grid grid-cols-3 gap-3">
                      <motion.button
                        type="button"
                        whileTap={
                          prefersReducedMotion ? undefined : { scale: 0.985 }
                        }
                        onClick={() => {
                          setErrorMessage(null);
                          setPhoneError(null);
                          setEmailError(null);
                          goToStep(1, -1);
                        }}
                        className="col-span-1 inline-flex h-[54px] cursor-pointer items-center justify-center rounded-full border border-[#E2E7F0] bg-white text-[14px] font-bold text-[#4B607F] transition-colors hover:border-[#C5D1E3] hover:text-[#112D4E]"
                      >
                        السابق
                      </motion.button>
                      <motion.button
                        type="submit"
                        disabled={isCheckingStep}
                        whileTap={
                          prefersReducedMotion ? undefined : { scale: 0.985 }
                        }
                        className="relative col-span-2 inline-flex h-[54px] cursor-pointer items-center justify-center rounded-full bg-[#112D4E] px-12 text-[16px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_12px_28px_rgba(17,45,78,0.20)] transition-colors hover:bg-[#193D68] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#DBE2EF] disabled:cursor-not-allowed disabled:opacity-65"
                      >
                        <span>
                          {isCheckingStep ? "جاري التحقق..." : "التالي"}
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
                      </motion.button>
                    </div>
                  </form>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step-3"
                  custom={direction}
                  variants={prefersReducedMotion ? undefined : stepVariants}
                  initial={prefersReducedMotion ? false : "enter"}
                  animate="center"
                  exit={prefersReducedMotion ? undefined : "exit"}
                >
                  <div className="mt-6 text-right">
                    <h1 className="mb-1.5 text-[26px] font-bold leading-[1.3] text-[#112D4E]">
                      تأمين الحساب وإرسال الطلب
                    </h1>
                    <p className="text-pretty text-[14.5px] leading-[1.6] text-[#4B607F]">
                      اختر كلمة مرور قوية وأكمل التحقق الأمني.
                    </p>
                  </div>

                  <form
                    onSubmit={handleSubmit}
                    className="mt-6 flex flex-col gap-5"
                    noValidate
                  >
                    {/* Password */}
                    <div>
                      <label
                        htmlFor="agent-password"
                        className="mb-2 block text-[13.5px] font-semibold leading-[1.4] text-[#112D4E]"
                      >
                        كلمة المرور
                      </label>
                      <div className="relative">
                        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2F7] text-[#3F72AF]">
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
                          </span>
                        </span>
                        <input
                          id="agent-password"
                          type={showPassword ? "text" : "password"}
                          dir="rtl"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (passwordError) setPasswordError(null);
                          }}
                          aria-invalid={!!passwordError}
                          placeholder="••••••••"
                          className={`h-[52px] w-full rounded-[16px] border pr-14 pl-12 text-right text-[14px] text-[#112D4E] placeholder:text-[#7A8CA3] transition-colors focus:bg-white focus:outline-none focus:ring-4 ${
                            passwordError
                              ? "border-[#E11D48] bg-[#FFF5F6] focus:border-[#E11D48] focus:ring-[#FFE4E6]"
                              : "border-[#E2E7F0] bg-[#F4F6FA] focus:border-[#3F72AF] focus:ring-[#DBE2EF]"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword
                              ? "إخفاء كلمة المرور"
                              : "إظهار كلمة المرور"
                          }
                          className="absolute inset-y-0 left-2 inline-flex w-10 cursor-pointer items-center justify-center rounded-lg text-[#4B607F] hover:text-[#112D4E]"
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
                      {passwordError && (
                        <p className="mt-1.5 text-[12.5px] font-medium text-[#BE123C]">
                          {passwordError}
                        </p>
                      )}
                    </div>

                    <TurnstileWidget
                      onVerify={(token) => setTurnstileToken(token)}
                      onExpire={() => setTurnstileToken("")}
                      onError={() =>
                        setErrorMessage("فشل التحقق الأمني. يرجى المحاولة مرة أخرى.")
                      }
                      resetKey={turnstileResetKey}
                    />

                    <div className="mt-1 grid grid-cols-3 gap-3">
                      <motion.button
                        type="button"
                        whileTap={
                          prefersReducedMotion ? undefined : { scale: 0.985 }
                        }
                        onClick={() => {
                          setErrorMessage(null);
                          setPasswordError(null);
                          goToStep(2, -1);
                        }}
                        className="col-span-1 inline-flex h-[54px] cursor-pointer items-center justify-center rounded-full border border-[#E2E7F0] bg-white text-[14px] font-bold text-[#4B607F] transition-colors hover:border-[#C5D1E3] hover:text-[#112D4E]"
                      >
                        السابق
                      </motion.button>
                      <motion.button
                        type="submit"
                        disabled={isSubmitting || !turnstileToken}
                        whileTap={
                          prefersReducedMotion ? undefined : { scale: 0.985 }
                        }
                        className="relative col-span-2 inline-flex h-[54px] cursor-pointer items-center justify-center rounded-full bg-[#112D4E] px-10 text-[15px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_12px_28px_rgba(17,45,78,0.20)] transition-colors hover:bg-[#193D68] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#DBE2EF] disabled:cursor-not-allowed disabled:opacity-65"
                      >
                        <span>
                          {isSubmitting
                            ? "جاري إرسال الطلب..."
                            : "إرسال طلب التسجيل"}
                        </span>
                      </motion.button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom Prompt */}
            <div className="mt-6 text-center">
              <p className="text-[14px] text-[#4B607F]">
                لديك حساب بالفعل؟{" "}
                <Link
                  href="/login?guard=agent"
                  className="font-bold text-[#3F72AF] transition-colors hover:text-[#112D4E]"
                >
                  تسجيل الدخول
                </Link>
              </p>
            </div>
          </motion.div>

          {/* Footer */}
          <footer className="text-center text-[12px] text-[#4B607F]">
            © 2026 منصة مكان التعليمية · الشروط والأحكام · سياسة الخصوصية
          </footer>
        </main>

        {/* LEFT HALF (50%): Periwinkle-Indigo Studio Gate Panel */}
        <aside className="hidden p-5 lg:col-span-6 lg:flex">
          <div
            className="relative flex w-full flex-col justify-between overflow-hidden rounded-[28px] px-7 pt-7 pb-0"
            style={{
              background:
                "linear-gradient(180deg, #7C8CE0 0%, #C9D1F5 52%, #F5F7FE 100%)",
            }}
          >
            <div className="relative z-10 mt-14 mb-6 px-4 text-center">
              <h2 className="inline-flex flex-wrap items-center justify-center gap-2.5 text-[27px] font-bold leading-[1.35] text-[#112D4E]">
                <span>شراكة واضحة مع</span>
                <MakanLogo variant="white" size="lg" />
                <span>للتعليم المتميّز</span>
              </h2>
            </div>

            <div className="pointer-events-none relative z-10 mt-auto flex w-full items-end justify-center">
              <img
                src="/images/agent_register_cutout.png"
                alt="شريك وأكاديمية تعليمية في مكان"
                className="block h-[490px] w-auto max-w-[92%] select-none object-contain object-bottom xl:h-[540px]"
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
