"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock, UserCheck } from "@/components/shared/Icons";
import { checkAvailability, registerParent } from "@/lib/api/auth";
import { ApiError, setTokens } from "@/lib/api/client";
import { TurnstileWidget } from "@/components/auth/TurnstileWidget";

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

export function ParentRegisterWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const teacherRef = searchParams.get("ref")?.trim() ?? "";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [preferredChannel, setPreferredChannel] = useState<
    "whatsapp" | "email" | "both"
  >("whatsapp");
  const [studentCode, setStudentCode] = useState("");
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleStep1 = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (name.trim().length < 2) {
      setErrorMsg("يرجى إدخال الاسم الكامل.");
      return;
    }
    const normalizedPhone = normalizeEgyptPhoneInput(phone);
    if (!normalizedPhone) {
      setErrorMsg("يرجى إدخال رقم هاتف مصري صحيح (مثل 01012345678).");
      return;
    }
    const phoneCheck = await checkAvailability({ phone: normalizedPhone }).catch(
      () => ({ available: true }),
    );
    if (!phoneCheck.available) {
      setErrorMsg("رقم الهاتف هذا مسجل بالفعل في المنصة.");
      return;
    }
    setStep(2);
  };

  const handleStep2 = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim()) {
      setErrorMsg("يرجى إدخال البريد الإلكتروني.");
      return;
    }
    const emailCheck = await checkAvailability({ email: email.trim() }).catch(
      () => ({ available: true }),
    );
    if (!emailCheck.available) {
      setErrorMsg("هذا البريد الإلكتروني مسجل بالفعل في المنصة.");
      return;
    }
    setStep(3);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const normalizedPhone = normalizeEgyptPhoneInput(phone);
    if (!normalizedPhone) {
      setErrorMsg("يرجى التأكد من رقم الهاتف.");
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
    if (!turnstileToken) {
      setErrorMsg("يرجى إتمام التحقق الأمني أولاً.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerParent({
        name: name.trim(),
        email: email.trim(),
        phone: normalizedPhone,
        password,
        preferred_channel: preferredChannel,
        student_code: studentCode.trim() || null,
        referral_code: teacherRef || null,
        account_settings: teacherRef
          ? { pending_teacher_ref: teacherRef }
          : undefined,
        terms_accepted: true,
        cf_turnstile_response: turnstileToken,
      });
      if (res.tokens?.access_token) {
        setTokens(res.tokens);
      }
      router.push("/parent/dashboard");
    } catch (err) {
      setTurnstileToken("");
      setTurnstileResetKey((k) => k + 1);
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : "تعذر إتمام التسجيل، يرجى المحاولة مرة أخرى.",
      );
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
                <span dir="ltr" className="inline-block tabular-nums">3</span>
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <span className="h-1 rounded-full bg-[#3F72AF]" />
                <span
                  className={`h-1 rounded-full ${
                    step >= 2 ? "bg-[#3F72AF]" : "bg-[#E2E7F0]"
                  }`}
                />
                <span
                  className={`h-1 rounded-full ${
                    step === 3 ? "bg-[#3F72AF]" : "bg-[#E2E7F0]"
                  }`}
                />
              </div>
            </div>

            <div className="mt-6 text-right">
              <h1 className="mb-1.5 text-[26px] font-bold leading-[1.3] text-[#112D4E]">
                {step === 1
                  ? "ابدأ ببياناتك الأساسية"
                  : step === 2
                    ? "بيانات التواصل والربط"
                    : "تأمين الحساب"}
              </h1>
              <p className="text-[14.5px] leading-[1.6] text-[#5A6B7C]">
                أنشئ حساب ولي أمر لمتابعة رحلة أبنائك بوضوح.
              </p>
            </div>

            {teacherRef && (
              <div className="mt-4 rounded-2xl border border-[#FDBA74] bg-[#FFF7ED] px-4 py-2.5 text-xs font-semibold text-[#9A3412]">
                سيتم حفظ كود دعوة المدرس (<span dir="ltr">{teacherRef}</span>)
                تلقائياً عند إضافة ابنك.
              </div>
            )}

            {errorMsg && (
              <div className="mt-4 rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-xs font-semibold text-[#BE123C]">
                {errorMsg}
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleStep1} className="mt-6 flex flex-col gap-6">
                <div>
                  <label
                    htmlFor="parent-name"
                    className="mb-2 block text-[13.5px] font-semibold text-[#1E293B]"
                  >
                    الاسم الكامل
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                      <span className="flex h-8 w-8 items-center justify-center rounded bg-[#EEF2F7] text-[#3F72AF]">
                        <UserCheck className="h-4 w-4" />
                      </span>
                    </span>
                    <input
                      id="parent-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="مثال: أ. محمد أحمد"
                      className="h-[54px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] pr-14 pl-4 text-right text-[14px] text-[#1E293B] placeholder:text-[#7A8CA3] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="parent-phone"
                    className="mb-2 block text-[13.5px] font-semibold text-[#1E293B]"
                  >
                    رقم الهاتف
                  </label>
                  <div className="relative">
                    <input
                      id="parent-phone"
                      type="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="010 1234 5678"
                      className="h-[54px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] pr-4 pl-16 text-right text-[14px] tabular-nums text-[#1E293B] placeholder:text-[#7A8CA3] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    />
                    <span
                      dir="ltr"
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-[#E2E7F0] bg-white px-2.5 py-1 text-[12.5px] font-semibold tabular-nums text-[#5A6B7C]"
                    >
                      +20
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="relative inline-flex h-[54px] w-full items-center justify-center rounded-full bg-[#112D4E] px-14 text-[15.5px] font-bold text-white transition-colors hover:bg-[#193D68]"
                  style={{
                    boxShadow:
                      "inset 0 1px 0 rgba(255, 255, 255, 0.20), 0 12px 28px rgba(17, 45, 78, 0.18)",
                  }}
                >
                  <span>التالي</span>
                  <span className="absolute left-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                    ←
                  </span>
                </button>
              </form>
            ) : step === 2 ? (
              <form onSubmit={handleStep2} className="mt-6 space-y-5">
                <div>
                  <label className="mb-2 block text-[13.5px] font-semibold text-[#1E293B]">
                    البريد الإلكتروني
                  </label>
                  <input
                    type="email"
                    dir="ltr"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="parent@example.com"
                    className="h-[54px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14px] text-[#1E293B] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-[13.5px] font-semibold text-[#1E293B]">
                      قناة التواصل المفضلة
                    </label>
                    <select
                      value={preferredChannel}
                      onChange={(e) =>
                        setPreferredChannel(
                          e.target.value as "whatsapp" | "email" | "both",
                        )
                      }
                      className="h-[54px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14px] text-[#1E293B]"
                    >
                      <option value="whatsapp">واتساب</option>
                      <option value="email">البريد الإلكتروني</option>
                      <option value="both">كلاهما</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-[13.5px] font-semibold text-[#1E293B]">
                      كود الطالب (اختياري)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={studentCode}
                      onChange={(e) => setStudentCode(e.target.value)}
                      placeholder="STD-0001"
                      className="h-[54px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14px] text-[#1E293B]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="h-[54px] rounded-full bg-[#F4F6FA] px-6 text-sm font-bold text-[#112D4E] hover:bg-[#EAEFF7]"
                  >
                    السابق
                  </button>
                  <button
                    type="submit"
                    className="inline-flex h-[54px] flex-1 items-center justify-center rounded-full bg-[#112D4E] text-[15.5px] font-bold text-white hover:bg-[#193D68]"
                  >
                    التالي ←
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div>
                  <label className="mb-2 block text-[13.5px] font-semibold text-[#1E293B]">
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
                      className="h-[54px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] pr-14 pl-4 text-right text-[14px] text-[#1E293B] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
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
                    onClick={() => setStep(2)}
                    className="h-[54px] rounded-full bg-[#F4F6FA] px-6 text-sm font-bold text-[#112D4E] hover:bg-[#EAEFF7]"
                  >
                    السابق
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !turnstileToken}
                    className="inline-flex h-[54px] flex-1 items-center justify-center rounded-full bg-[#112D4E] text-[15.5px] font-bold text-white hover:bg-[#193D68] disabled:opacity-60"
                    style={{
                      boxShadow:
                        "inset 0 1px 0 rgba(255, 255, 255, 0.20), 0 12px 28px rgba(17, 45, 78, 0.18)",
                    }}
                  >
                    {submitting ? "جاري الإنشاء..." : "إنشاء حساب ولي الأمر ←"}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-5 text-center">
              <p className="text-[14px] text-[#5A6B7C]">
                لديك حساب بالفعل؟{" "}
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

        {/* LEFT HALF (50%): Warm Apricot-Orange #FF933E Gradient Inset Panel */}
        <aside className="hidden p-5 lg:col-span-6 lg:flex">
          <div
            className="relative flex w-full flex-col justify-between overflow-hidden rounded-[28px] px-7 pt-7 pb-0"
            style={{
              background:
                "linear-gradient(180deg, #FF933E 0%, #FFC99D 48%, #FFF7F0 100%)",
            }}
          >
            <div className="relative z-10 mt-14 mb-6 px-4 text-center">
              <h2 className="inline-flex flex-wrap items-center justify-center gap-2.5 text-[27px] font-bold leading-[1.35] text-[#112D4E]">
                <span>تابع أبناءك مع</span>
                <img
                  src="/images/makan-logo-white.png"
                  alt="مكان"
                  className="inline-block h-8 w-auto object-contain"
                  style={{
                    filter: "drop-shadow(0 1px 3px rgba(17, 45, 78, 0.16))",
                  }}
                />
                <span>بهدوء ووضوح</span>
              </h2>
            </div>

            <div className="relative z-10 mt-auto flex w-full items-end justify-center">
              <img
                src="/images/parent_register_cutout.png"
                alt="ولي أمر مصري مبتسم يحمل جهازاً لوحياً"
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
