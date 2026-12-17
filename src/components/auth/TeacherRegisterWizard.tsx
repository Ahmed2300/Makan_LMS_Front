"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  GraduationCap,
  Lock,
  UserCheck,
  Video,
} from "@/components/shared/Icons";
import {
  checkAvailability,
  getPublicSettings,
  registerTeacher,
  validateReferralCode,
} from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { TurnstileWidget } from "@/components/auth/TurnstileWidget";

const SUBJECT_CARDS = [
  "الرياضيات",
  "العلوم",
  "اللغة العربية",
  "اللغة الإنجليزية",
  "الحاسب والبرمجة",
];

const STAGES = [
  "التأسيس / التمهيدية",
  "المرحلة الابتدائية",
  "المرحلة الإعدادية",
  "المرحلة الثانوية",
  "المرحلة الجامعية",
];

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

export function TeacherRegisterWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRef = searchParams.get("ref")?.trim() ?? "";

  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [name, setName] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [stage, setStage] = useState("المرحلة الإعدادية");
  const [availableSubjects, setAvailableSubjects] = useState<string[]>([
    ...SUBJECT_CARDS,
  ]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([
    "الرياضيات",
  ]);
  const [customSubject, setCustomSubject] = useState("");

  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  const [referralCode, setReferralCode] = useState(initialRef);
  const [referralName, setReferralName] = useState<string | null>(null);
  const [referralValid, setReferralValid] = useState(false);
  const [requiresReferral, setRequiresReferral] = useState(true);
  const [checkingRef, setCheckingRef] = useState(false);
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    getPublicSettings()
      .then((s) =>
        setRequiresReferral(Boolean(s.teacher_requires_agent_referral ?? true)),
      )
      .catch(() => setRequiresReferral(true));
  }, []);

  useEffect(() => {
    const code = referralCode.trim();
    if (!code) {
      setReferralValid(false);
      setReferralName(null);
      return;
    }
    let cancelled = false;
    setCheckingRef(true);
    validateReferralCode(code)
      .then((res) => {
        if (cancelled) return;
        if (res.valid && res.type === "agent") {
          setReferralValid(true);
          setReferralName(res.name);
        } else {
          setReferralValid(false);
          setReferralName(null);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setReferralValid(false);
        setReferralName(null);
      })
      .finally(() => {
        if (!cancelled) setCheckingRef(false);
      });
    return () => {
      cancelled = true;
    };
  }, [referralCode]);

  const toggleSubject = (sub: string) => {
    setErrorMsg(null);
    if (selectedSubjects.includes(sub)) {
      setSelectedSubjects(selectedSubjects.filter((s) => s !== sub));
      return;
    }
    const isFoundation = stage === "التأسيس / التمهيدية";
    if (!isFoundation && selectedSubjects.length >= 2) {
      setErrorMsg("حد أقصى مادتين للمراحل الدراسية.");
      return;
    }
    setSelectedSubjects([...selectedSubjects, sub]);
  };

  const addCustom = () => {
    const val = customSubject.trim();
    if (!val) return;
    setErrorMsg(null);
    if (!availableSubjects.includes(val)) {
      setAvailableSubjects((prev) => [...prev, val]);
    }
    if (!selectedSubjects.includes(val)) {
      const isFoundation = stage === "التأسيس / التمهيدية";
      if (!isFoundation && selectedSubjects.length >= 2) {
        setErrorMsg("تمت إضافة المادة للقائمة. حد أقصى مادتين للمراحل الدراسية.");
        setCustomSubject("");
        return;
      }
      setSelectedSubjects((prev) => [...prev, val]);
    }
    setCustomSubject("");
  };

  const handleStep1 = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (name.trim().length < 2) {
      setErrorMsg("يرجى إدخال الاسم الكامل.");
      return;
    }
    if (selectedSubjects.length === 0) {
      setErrorMsg("اختر مادة دراسية واحدة على الأقل.");
      return;
    }
    setStep(2);
  };

  const handleStep2 = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const normalizedPhone = normalizeEgyptPhoneInput(phone);
    if (!normalizedPhone) {
      setErrorMsg("يرجى إدخال رقم هاتف مصري صحيح (مثل 01012345678).");
      return;
    }
    if (!email.trim()) {
      setErrorMsg("يرجى إدخال البريد الإلكتروني.");
      return;
    }
    const [emailCheck, phoneCheck] = await Promise.all([
      checkAvailability({ email: email.trim() }).catch(() => ({
        available: true,
      })),
      checkAvailability({ phone: normalizedPhone }).catch(() => ({
        available: true,
      })),
    ]);
    if (!emailCheck.available) {
      setErrorMsg("هذا البريد الإلكتروني مسجل بالفعل في المنصة.");
      return;
    }
    if (!phoneCheck.available) {
      setErrorMsg("رقم الهاتف هذا مسجل بالفعل في المنصة.");
      return;
    }
    setStep(3);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (requiresReferral && !referralValid) {
      setErrorMsg("التسجيل للمدرسين يتطلب كود إحالة وكيل معتمد صالح.");
      return;
    }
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
      setErrorMsg("يرجى الموافقة على الشروط والأحكام أولاً.");
      return;
    }
    if (!turnstileToken) {
      setErrorMsg("يرجى إتمام التحقق الأمني أولاً.");
      return;
    }

    setSubmitting(true);
    try {
      const trimmedVideo = videoUrl.trim();
      const videoProvider = trimmedVideo.includes("vimeo") ? "vimeo" : "youtube";

      await registerTeacher({
        name: name.trim(),
        email: email.trim(),
        phone: normalizedPhone,
        password,
        specialty: `${selectedSubjects.join("، ")} · ${stage}`,
        subject_names: selectedSubjects,
        referral_code: referralCode.trim() || null,
        video_url: trimmedVideo || null,
        video_provider: trimmedVideo ? videoProvider : undefined,
        account_settings: { gender },
        terms_accepted: true,
        cf_turnstile_response: turnstileToken,
      });

      router.push(`/teacher/pending?name=${encodeURIComponent(name.trim())}`);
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
            className="mx-auto my-6 w-full max-w-[490px] rounded-[28px] border border-[#112D4E]/[0.05] bg-white p-8"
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
                  ? "عرّفنا بنفسك أولاً"
                  : step === 2
                    ? "بيانات التواصل والفيديو"
                    : "إحالة الوكيل وتأمين الحساب"}
              </h1>
              <p className="text-[14.5px] leading-[1.6] text-[#5A6B7C]">
                {step === 1
                  ? "ابدأ باسمك، المرحلة الدراسية، والمواد التي تُدرّسها"
                  : step === 2
                    ? "أدخل رقم هاتفك وبريدك ورابط الفيديو التعريفي إن وجد"
                    : "أدخل كود الوكيل المعتمد واختر كلمة مرور قوية"}
              </p>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-xs font-semibold text-[#BE123C]">
                {errorMsg}
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleStep1} className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="teacher-name"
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
                      id="teacher-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="مثال: أ. طارق حسن"
                      className="h-[54px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] pr-[54px] pl-4 text-right text-[14px] text-[#1E293B] placeholder:text-[#7A8CA3] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-[13.5px] font-semibold text-[#1E293B]">
                    النوع
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setGender("male")}
                      className={`inline-flex h-[48px] cursor-pointer items-center justify-center gap-2.5 rounded-[14px] border text-[14px] font-bold transition ${
                        gender === "male"
                          ? "border-[#3F72AF] bg-[#EEF4FC] text-[#112D4E]"
                          : "border-[#E2E7F0] bg-[#F4F6FA] text-[#5A6B7C] hover:bg-[#EEF2F7]"
                      }`}
                    >
                      <img
                        src="/images/agent_register_cutout.png"
                        alt=""
                        aria-hidden="true"
                        className="h-7 w-7 shrink-0 rounded-full bg-white object-cover object-top"
                      />
                      <span>مدرس</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGender("female")}
                      className={`inline-flex h-[48px] cursor-pointer items-center justify-center gap-2.5 rounded-[14px] border text-[14px] font-bold transition ${
                        gender === "female"
                          ? "border-[#3F72AF] bg-[#EEF4FC] text-[#112D4E]"
                          : "border-[#E2E7F0] bg-[#F4F6FA] text-[#5A6B7C] hover:bg-[#EEF2F7]"
                      }`}
                    >
                      <img
                        src="/images/teacher_female_vector.png"
                        alt=""
                        aria-hidden="true"
                        className="h-7 w-7 shrink-0 rounded-full bg-white object-cover object-top"
                      />
                      <span>مدرسة</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="teacher-stage"
                    className="mb-2 block text-[13.5px] font-semibold text-[#1E293B]"
                  >
                    المرحلة الدراسية
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                      <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#EEF2F7] text-[#3F72AF]">
                        <GraduationCap className="h-4 w-4" />
                      </span>
                    </span>
                    <select
                      id="teacher-stage"
                      value={stage}
                      onChange={(e) => setStage(e.target.value)}
                      style={{
                        WebkitAppearance: "none",
                        MozAppearance: "none",
                        appearance: "none",
                        backgroundImage: "none",
                      }}
                      className="h-[54px] w-full appearance-none rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] py-0 pr-[54px] pl-10 text-right text-[14px] font-semibold text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    >
                      {STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <label className="text-[14px] font-semibold text-[#112D4E]">
                      المواد الدراسية
                    </label>
                    <span className="rounded-full bg-[#EDF2F9] px-2.5 py-0.5 text-[12px] font-semibold text-[#3F72AF] tabular-nums">
                      {selectedSubjects.length} /{" "}
                      {stage === "التأسيس / التمهيدية" ? "مفتوح" : "2 كحد أقصى"}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {availableSubjects.map((sub) => {
                      const active = selectedSubjects.includes(sub);
                      return (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => toggleSubject(sub)}
                          className={`relative flex min-h-[72px] flex-col justify-between rounded-[14px] p-3 text-right transition ${
                            active
                              ? "border-[1.5px] border-[#3F72AF] bg-white"
                              : "border border-[#E2E7F0] bg-white hover:border-[#B9CBE0]"
                          }`}
                          style={
                            active
                              ? { boxShadow: "0 0 0 3px rgba(63, 114, 175, 0.10)" }
                              : undefined
                          }
                        >
                          {active && (
                            <span className="absolute top-2.5 left-2.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#3F72AF] text-white">
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                          <span className="mt-auto text-[13px] font-bold text-[#112D4E]">
                            {sub}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative mt-2.5">
                    <input
                      type="text"
                      value={customSubject}
                      onChange={(e) => setCustomSubject(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCustom();
                        }
                      }}
                      placeholder="أضف مادة أخرى غير موجودة..."
                      className="h-[44px] w-full rounded-[12px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] pr-3.5 pl-16 text-right text-[12.5px] text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addCustom}
                      className="absolute left-2 top-1/2 h-[30px] -translate-y-1/2 rounded-full bg-[#DBE2EF] px-3 text-[12px] font-semibold text-[#112D4E] hover:bg-[#CBD6EB]"
                    >
                      إضافة
                    </button>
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
                  <span className="absolute left-[11px] flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                    ←
                  </span>
                </button>
              </form>
            ) : step === 2 ? (
              <form onSubmit={handleStep2} className="mt-6 space-y-5">
                <div>
                  <label className="mb-2 block text-[13.5px] font-semibold text-[#1E293B]">
                    رقم الهاتف (واتساب)
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="010 1234 5678"
                      className="h-[54px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] pr-4 pl-16 text-right text-[14px] tabular-nums text-[#1E293B] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    />
                    <span
                      dir="ltr"
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-[#E2E7F0] bg-white px-2.5 py-1 text-[12.5px] font-semibold text-[#5A6B7C]"
                    >
                      +20
                    </span>
                  </div>
                </div>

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
                    placeholder="teacher@example.com"
                    className="h-[54px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14px] text-[#1E293B] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1E293B]">
                    <Video className="h-4 w-4 text-[#3F72AF]" />
                    <span>رابط الفيديو التعريفي (YouTube أو Vimeo — اختياري)</span>
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="h-[54px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14px] text-[#1E293B] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                  />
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
                    كود إحالة الوكيل {requiresReferral ? "*" : "(اختياري)"}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value)}
                    placeholder="AG-0001"
                    className="h-[54px] w-full rounded-[16px] border-[1.5px] border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14px] font-bold text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                  />
                  {checkingRef ? (
                    <p className="mt-1 text-xs text-[#5A6B7C]">
                      جاري التحقق من كود الوكيل...
                    </p>
                  ) : referralValid && referralName ? (
                    <p className="mt-1 text-xs font-semibold text-[#15803D]">
                      وكيل معتمد: {referralName}
                    </p>
                  ) : referralCode.trim() ? (
                    <p className="mt-1 text-xs font-semibold text-[#C2410C]">
                      كود الوكيل غير صالح أو غير مفعل
                    </p>
                  ) : null}
                </div>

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
                    {submitting ? "جاري الإرسال..." : "إرسال طلب التسجيل ←"}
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

        {/* LEFT HALF (50%): Warm Butter-Gold #FAEB95 Gradient Inset Panel */}
        <aside className="hidden p-5 lg:col-span-6 lg:flex">
          <div
            className="relative flex w-full flex-col justify-between overflow-hidden rounded-[28px] px-7 pt-7 pb-0"
            style={{
              background:
                "linear-gradient(180deg, #FAEB95 0%, #FCF4C9 55%, #FFFDF5 100%)",
            }}
          >
            <div className="relative z-10 mt-14 mb-6 px-4 text-center">
              <h2 className="inline-flex flex-wrap items-center justify-center gap-2.5 text-[27px] font-bold leading-[1.35] text-[#112D4E]">
                <span>انضم لنخبة مدرسي</span>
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

            <div className="relative z-10 mt-auto flex w-full items-end justify-center">
              <img
                src="/images/teacher_register_cutout.png"
                alt="معلم مصري مبتسم يحمل قلماً ودفتراً"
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
