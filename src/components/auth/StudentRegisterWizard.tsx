"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  GraduationCap,
  Lock,
  ShieldAlert,
  UserCheck,
} from "@/components/shared/Icons";
import {
  checkAvailability,
  registerStudent,
  validateReferralCode,
} from "@/lib/api/auth";
import { ApiError, setTokens } from "@/lib/api/client";
import { TurnstileWidget } from "@/components/auth/TurnstileWidget";

const UNDER_16_GRADES = new Set([
  "الصف الرابع الابتدائي",
  "الصف الخامس الابتدائي",
  "الصف السادس الابتدائي",
  "الصف الأول الإعدادي",
  "الصف الثاني الإعدادي",
  "الصف الثالث الإعدادي",
  "الصف الأول الثانوي",
  "المرحلة الابتدائية",
]);

const GRADE_OPTIONS = [
  "الصف الثاني الثانوي",
  "الصف الثالث الثانوي",
  "جامعي",
  "الصف الأول الثانوي",
  "الصف الثالث الإعدادي",
  "الصف الثاني الإعدادي",
  "الصف الأول الإعدادي",
];

function computeAgeFromDate(isoDate: string): number | null {
  if (!isoDate) return null;
  const dob = new Date(isoDate);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export function StudentRegisterWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const refCode = searchParams.get("ref")?.trim() ?? "";

  const [step, setStep] = useState<1 | 2>(1);
  const [ageChoice, setAgeChoice] = useState<"unknown" | "16_plus" | "under_16">("unknown");
  const [teacherRefName, setTeacherRefName] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [gradeLevel, setGradeLevel] = useState("الصف الثاني الثانوي");
  const [birthDate, setBirthDate] = useState("2008-01-01");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!refCode) return;
    validateReferralCode(refCode)
      .then((res) => {
        if (res.valid && res.type === "teacher") {
          setTeacherRefName(res.name);
        }
      })
      .catch(() => {});
  }, [refCode]);

  const computedAge = useMemo(() => computeAgeFromDate(birthDate), [birthDate]);
  const isUnder16 =
    ageChoice === "under_16" ||
    UNDER_16_GRADES.has(gradeLevel) ||
    (computedAge !== null && computedAge < 16);

  const parentRedirectHref = refCode
    ? `/parent/register?ref=${encodeURIComponent(refCode)}`
    : "/parent/register";

  const handleStep1Next = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (ageChoice === "unknown") {
      setErrorMsg("اختر الفئة العمرية أولاً للمتابعة.");
      return;
    }
    if (isUnder16) {
      setAgeChoice("under_16");
      return;
    }
    if (name.trim().length < 2) {
      setErrorMsg("يرجى إدخال اسمك الكامل.");
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isUnder16) {
      setAgeChoice("under_16");
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setErrorMsg("يرجى إدخال رقم الهاتف أو البريد الإلكتروني.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("كلمة المرور يجب أن لا تقل عن 8 أحرف.");
      return;
    }
    if (!termsAccepted) {
      setErrorMsg("يرجى الموافقة على الشروط والأحكام.");
      return;
    }

    setSubmitting(true);
    try {
      if (email.trim()) {
        const emailCheck = await checkAvailability({ email: email.trim() });
        if (!emailCheck.available) {
          setErrorMsg("هذا البريد الإلكتروني مسجل بالفعل.");
          setSubmitting(false);
          return;
        }
      }
      if (phone.trim()) {
        const phoneCheck = await checkAvailability({ phone: phone.trim() });
        if (!phoneCheck.available) {
          setErrorMsg("رقم الهاتف هذا مسجل بالفعل.");
          setSubmitting(false);
          return;
        }
      }

      if (!turnstileToken) {
        setErrorMsg("يرجى إتمام التحقق الأمني أولاً.");
        setSubmitting(false);
        return;
      }

      const res = await registerStudent({
        name: name.trim(),
        birth_date: birthDate,
        grade_level: gradeLevel,
        email: email.trim() || null,
        phone: phone.trim() || null,
        password,
        referral_code: refCode || null,
        terms_accepted: true,
        cf_turnstile_response: turnstileToken,
      });

      if (res.tokens?.access_token) {
        setTokens(res.tokens);
      }
      router.push("/student/dashboard");
    } catch (err) {
      setTurnstileToken("");
      setTurnstileResetKey((k) => k + 1);
      if (err instanceof ApiError) {
        if (err.errorCode === "UNDER_16_REQUIRES_PARENT") {
          setAgeChoice("under_16");
          return;
        }
        if (/Invalid teacher referral code/i.test(err.message)) {
          setErrorMsg("كود دعوة المدرس غير صالح أو غير مفعل.");
          return;
        }
        setErrorMsg(err.message);
      } else {
        setErrorMsg("تعذر إتمام التسجيل، يرجى المحاولة مرة أخرى.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-dvh bg-[#F9F7F7] text-[#112D4E] antialiased">
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-12">
        {/* RIGHT HALF (50%): Gridded #F9F7F7 Form Zone */}
        <main
          className="flex flex-col justify-between px-6 py-8 lg:col-span-6 lg:px-10"
          style={{
            backgroundColor: "#F9F7F7",
            backgroundImage:
              "linear-gradient(to right, rgba(221, 227, 236, 0.58) 1px, transparent 1px), linear-gradient(to bottom, rgba(221, 227, 236, 0.58) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        >
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 py-2 text-[14px] font-semibold text-[#4B607F] transition-colors hover:text-[#112D4E]"
            >
              <ArrowRight className="h-4 w-4 shrink-0" />
              <span>العودة للرئيسية</span>
            </Link>
            <Link
              href="/register"
              className="text-[13px] font-semibold text-[#3F72AF] hover:text-[#112D4E]"
            >
              تغيير نوع الحساب
            </Link>
          </div>

          <div
            className="mx-auto my-6 w-full max-w-[480px] rounded-[28px] border border-[#112D4E]/[0.05] bg-white p-8 sm:p-10"
            style={{ boxShadow: "0 24px 60px rgba(17, 45, 78, 0.07)" }}
          >
            {/* Minimal Step Progress Header */}
            <div className="text-right">
              <p className="text-[13px] font-semibold text-[#5A6B7C]">
                الخطوة <span dir="ltr" className="inline-block tabular-nums">{step}</span> من{" "}
                <span dir="ltr" className="inline-block tabular-nums">2</span>
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <span className="h-1 rounded-full bg-[#3F72AF]" />
                <span
                  className={`h-1 rounded-full ${
                    step === 2 ? "bg-[#3F72AF]" : "bg-[#E2E7F0]"
                  }`}
                />
              </div>
            </div>

            <div className="mt-6 text-right">
              <h1 className="mb-1.5 text-[26px] font-bold leading-[1.3] text-[#112D4E]">
                {step === 1 ? "عرّفنا باسمك وصفّك" : "بيانات الدخول والأمان"}
              </h1>
              <p className="text-[14.5px] leading-[1.6] text-[#5A6B7C]">
                سجّل في أقل من دقيقة واحصل على كود الطالب الخاص بك.
              </p>
            </div>

            {teacherRefName && (
              <div className="mt-4 rounded-2xl border border-[#DBE2EF] bg-[#EEF2F7] px-4 py-2.5 text-xs font-semibold text-[#112D4E]">
                مسجّل بدعوة المدرس: <span className="font-bold">{teacherRefName}</span>
              </div>
            )}

            {/* BR-AGE-16 Gate */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setAgeChoice("16_plus");
                  setErrorMsg(null);
                }}
                className={`flex h-11 items-center justify-center gap-1.5 rounded-[14px] border text-xs font-bold transition ${
                  ageChoice === "16_plus"
                    ? "border-[#3F72AF] bg-[#EEF2F7] text-[#112D4E]"
                    : "border-[#E2E7F0] bg-[#F4F6FA] text-[#4B607F] hover:border-[#3F72AF]/50"
                }`}
              >
                <UserCheck className="h-4 w-4 text-[#3F72AF]" />
                عمري 16 سنة فأكثر
              </button>
              <button
                type="button"
                onClick={() => {
                  setAgeChoice("under_16");
                  setErrorMsg(null);
                }}
                className={`flex h-11 items-center justify-center gap-1.5 rounded-[14px] border text-xs font-bold transition ${
                  ageChoice === "under_16"
                    ? "border-[#C2410C] bg-[#FFF3ED] text-[#C2410C]"
                    : "border-[#E2E7F0] bg-[#F4F6FA] text-[#4B607F] hover:border-[#C2410C]/40"
                }`}
              >
                <ShieldAlert className="h-4 w-4" />
                أقل من 16 سنة
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-xs font-semibold text-[#BE123C]">
                {errorMsg}
              </div>
            )}

            {isUnder16 ? (
              <div className="mt-6 rounded-[20px] border border-[#FDBA74] bg-[#FFF7ED] p-6 text-center">
                <ShieldAlert className="mx-auto mb-2.5 h-9 w-9 text-[#C2410C]" />
                <h2 className="text-[16px] font-bold text-[#112D4E]">
                  التسجيل للطلاب أقل من 16 سنة يتم عبر ولي الأمر
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#5A6B7C]">
                  لحمايتك وضمان المتابعة، ينشئ ولي الأمر حسابك من داخل لوحته.
                  سيتم نقل كود دعوة المدرس تلقائياً.
                </p>
                <Link
                  href={parentRedirectHref}
                  className="mt-4 inline-flex h-[48px] w-full items-center justify-center rounded-full bg-[#112D4E] text-[14px] font-bold text-white hover:bg-[#193D68]"
                >
                  متابعة عبر حساب ولي الأمر ←
                </Link>
              </div>
            ) : step === 1 ? (
              <form onSubmit={handleStep1Next} className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="student-name"
                    className="mb-2 block text-[13.5px] font-semibold text-[#1E293B]"
                  >
                    الاسم الكامل
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                      <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#EEF2F7] text-[#3F72AF]">
                        <UserCheck className="h-4 w-4" />
                      </span>
                    </span>
                    <input
                      id="student-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="مثال: يوسف أحمد"
                      className="h-[54px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] pr-[54px] pl-4 text-right text-[14px] text-[#1E293B] placeholder:text-[#7A8CA3] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="student-grade"
                    className="mb-2 block text-[13.5px] font-semibold text-[#1E293B]"
                  >
                    الصف الدراسي
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                      <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-white/90 text-[#5A6B7C]">
                        <GraduationCap className="h-4 w-4" />
                      </span>
                    </span>
                    <select
                      id="student-grade"
                      value={gradeLevel}
                      onChange={(e) => setGradeLevel(e.target.value)}
                      style={{
                        WebkitAppearance: "none",
                        MozAppearance: "none",
                        appearance: "none",
                        backgroundImage: "none",
                      }}
                      className="h-[54px] w-full appearance-none rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] py-0 pr-[54px] pl-10 text-right text-[14px] text-[#1E293B] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    >
                      {GRADE_OPTIONS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="relative inline-flex h-[54px] w-full items-center justify-center rounded-full bg-[#112D4E] px-14 text-[15.5px] font-bold text-white transition-colors hover:bg-[#193D68]"
                    style={{
                      boxShadow:
                        "inset 0 1px 0 rgba(255, 255, 255, 0.20), 0 12px 28px rgba(17, 45, 78, 0.18)",
                    }}
                  >
                    <span>التالي</span>
                    <span className="absolute left-[11px] flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                      ←
                    </span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-[13.5px] font-semibold text-[#1E293B]">
                    تاريخ الميلاد
                  </label>
                  <input
                    type="date"
                    dir="ltr"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="h-[52px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14px] text-[#1E293B] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[13.5px] font-semibold text-[#1E293B]">
                      رقم الهاتف
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01012345678"
                      className="h-[52px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14px] text-[#1E293B] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[13.5px] font-semibold text-[#1E293B]">
                      البريد الإلكتروني
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@example.com"
                      className="h-[52px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14px] text-[#1E293B] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[13.5px] font-semibold text-[#1E293B]">
                    كلمة المرور
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                      <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-white/90 text-[#5A6B7C]">
                        <Lock className="h-4 w-4" />
                      </span>
                    </span>
                    <input
                      type="password"
                      dir="ltr"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-[52px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] pr-[54px] pl-4 text-right text-[14px] text-[#1E293B] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#5A6B7C]">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="h-4 w-4 rounded border-[#CBD5E1]"
                  />
                  <span>أوافق على الشروط والأحكام وسياسة الخصوصية.</span>
                </label>

                <TurnstileWidget
                  onVerify={(token) => setTurnstileToken(token)}
                  onExpire={() => setTurnstileToken("")}
                  onError={() =>
                    setErrorMsg("فشل التحقق الأمني. يرجى المحاولة مرة أخرى.")
                  }
                  resetKey={turnstileResetKey}
                />

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="h-[52px] rounded-full bg-[#F4F6FA] px-6 text-sm font-bold text-[#112D4E] hover:bg-[#EAEFF7]"
                  >
                    السابق
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !turnstileToken}
                    className="relative inline-flex h-[52px] flex-1 items-center justify-center rounded-full bg-[#112D4E] text-[15px] font-bold text-white hover:bg-[#193D68] disabled:opacity-60"
                    style={{
                      boxShadow:
                        "inset 0 1px 0 rgba(255, 255, 255, 0.20), 0 12px 28px rgba(17, 45, 78, 0.18)",
                    }}
                  >
                    {submitting ? "جاري التسجيل..." : "إنشاء حساب الطالب ←"}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-5 text-center">
              <p className="text-[14px] text-[#5A6B7C]">
                لديك كود طالب بالفعل؟{" "}
                <Link
                  href="/login"
                  className="font-bold text-[#3F72AF] hover:text-[#112D4E]"
                >
                  تسجيل الدخول
                </Link>
              </p>
            </div>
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

        {/* LEFT HALF (50%): Calm Sky-Blue #619DC6 Gradient Inset Panel */}
        <aside className="hidden p-5 lg:col-span-6 lg:flex">
          <div
            className="relative flex w-full flex-col justify-between overflow-hidden rounded-[28px] px-7 pt-7 pb-0"
            style={{
              background:
                "linear-gradient(180deg, #619DC6 0%, #B8D6EA 55%, #F4F9FC 100%)",
            }}
          >
            <div className="relative z-10 mt-14 mb-6 px-4 text-center">
              <h2 className="inline-flex flex-wrap items-center justify-center gap-2.5 text-[27px] font-bold leading-[1.35] text-[#112D4E]">
                <span>ابدأ رحلتك مع</span>
                <img
                  src="/images/makan-logo-white.png"
                  alt="مكان"
                  className="inline-block h-8 w-auto object-contain"
                  style={{
                    filter: "drop-shadow(0 1px 3px rgba(17, 45, 78, 0.16))",
                  }}
                />
                <span>في دقيقة</span>
              </h2>
            </div>

            <div className="relative z-10 mt-auto flex w-full items-end justify-center">
              <img
                src="/images/student_register_cutout.png"
                alt="طالب مصري مبتسم يحمل قلماً ودفتراً"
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
