"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TeacherToolTopBar } from "@/components/teacher/tools/TeacherToolTopBar";
import { getMyTeacherProfile } from "@/lib/api/teachers";
import { apiFetch } from "@/lib/api/client";
import type { TeacherProfile } from "@/lib/api/types";
import { getTeacherDefaultVisual } from "@/lib/teacherVisuals";

type FormatKey = "story" | "square" | "print";
type ThemeKey = "sky" | "rose" | "mint" | "peach" | "navy";

const FORMATS: Record<
  FormatKey,
  { label: string; ratio: string; dims: string }
> = {
  story: { label: "ستوري واتساب", ratio: "9:16", dims: "1080 × 1920 px" },
  square: { label: "بوست سوشيال", ratio: "1:1", dims: "1080 × 1080 px" },
  print: { label: "كارت QR للطباعة", ratio: "A6", dims: "1240 × 1748 px" },
};

const THEMES: Record<
  ThemeKey,
  { label: string; swatchBg: string; cardBg: string; dark: boolean }
> = {
  sky: {
    label: "سماوي هادئ",
    swatchBg: "linear-gradient(135deg, #BBD6F2 0%, #EDF5FC 100%)",
    cardBg: "linear-gradient(180deg, #C2DCF5 0%, #E5F1FC 48%, #FAFCFF 100%)",
    dark: false,
  },
  rose: {
    label: "وردي ناعم",
    swatchBg: "linear-gradient(135deg, #F5C6D6 0%, #FDF2F6 100%)",
    cardBg: "linear-gradient(180deg, #F5C6D6 0%, #FBE4EC 48%, #FFF9FB 100%)",
    dark: false,
  },
  mint: {
    label: "نعناعي هادئ",
    swatchBg: "linear-gradient(135deg, #BFE8D6 0%, #EFFAF5 100%)",
    cardBg: "linear-gradient(180deg, #BFE8D6 0%, #E2F6ED 48%, #F8FDFB 100%)",
    dark: false,
  },
  peach: {
    label: "خوخي دافئ",
    swatchBg: "linear-gradient(135deg, #FBD9BE 0%, #FFF6EE 100%)",
    cardBg: "linear-gradient(180deg, #FBD9BE 0%, #FDECE0 48%, #FFFBF7 100%)",
    dark: false,
  },
  navy: {
    label: "كحلي فاخر",
    swatchBg: "linear-gradient(135deg, #112D4E 0%, #2A507E 100%)",
    cardBg: "linear-gradient(180deg, #112D4E 0%, #1F4470 55%, #2A507E 100%)",
    dark: true,
  },
};

export function MarketingStudioClient() {
  const [format, setFormat] = useState<FormatKey>("story");
  const [themeKey, setThemeKey] = useState<ThemeKey>("sky");
  const [headline, setHeadline] = useState(
    "حصص تأسيس ومراجعة للمرحلة الإعدادية"
  );
  const [showRating, setShowRating] = useState(true);
  const [showCode, setShowCode] = useState(true);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [referralCode, setReferralCode] = useState<string>("");
  const [referralLink, setReferralLink] = useState<string>("");
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      getMyTeacherProfile(),
      apiFetch<{ code?: string; teacher_code?: string; referral_url?: string; referral_link?: string }>("/me/referral-info"),
    ]).then(([profRes, refRes]) => {
      if (!active) return;
      const p = profRes.status === "fulfilled" ? profRes.value : null;
      const r = refRes.status === "fulfilled" ? refRes.value : null;
      setProfile(p);
      const code = r?.code || r?.teacher_code || p?.teacher_code || "";
      setReferralCode(code);
      const origin =
        typeof window !== "undefined" ? window.location.origin : "https://makanedu.com";
      const link =
        r?.referral_url ||
        r?.referral_link ||
        (code ? `${origin}/student/register?ref=${encodeURIComponent(code)}` : "");
      setReferralLink(link);
      setProfileLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const activeTheme = THEMES[themeKey];
  const teacherName = profile?.name?.trim() || "حسابك التعليمي";
  const subjectNames =
    profile?.subjects?.map((s) => s.name_ar).filter(Boolean).join(" · ") ||
    profile?.specialty ||
    "";
  const isProfileIncomplete = !profileLoading && (!profile?.name || !subjectNames || !referralCode);
  const displayLink = referralLink
    ? referralLink.replace(/^https?:\/\//, "")
    : "أكمل ملفك الشخصي لتوليد رابط الإحالة";
  const avatarSrc = profile?.avatar_url || getTeacherDefaultVisual(profile).src;
  const captionText = subjectNames
    ? `أهلاً بأولياء الأمور الكرام، يمكنكم الآن متابعة حصص ${subjectNames} مع ${teacherName} والتسجيل عبر صفحتي الرسمية على منصة مكان${referralLink ? `: ${referralLink}` : "."}`
    : `أهلاً بأولياء الأمور الكرام، يمكنكم الآن التسجيل ومتابعة الحصص مع ${teacherName} عبر صفحتي الرسمية على منصة مكان${referralLink ? `: ${referralLink}` : "."}`;

  return (
    <div className="min-w-0">
      <div className="max-w-[1160px] mx-auto w-full px-6 lg:px-8 py-7 flex flex-col gap-6">
          <TeacherToolTopBar
            title="استوديو التسويق وكارت QR"
            defaultPinned
          />

          {isProfileIncomplete && (
            <div className="rounded-2xl border border-[#F2D59B] bg-[#FFFBEB] px-4 py-3 text-[13px] text-[#92400E] flex flex-wrap items-center justify-between gap-3">
              <span>
                بعض بيانات ملفك الشخصي (الاسم أو المواد أو كود الدعوة) غير مكتملة بعد. أكمل ملفك لتظهر على الكارت التسويقي.
              </span>
              <Link
                href="/teacher/profile"
                className="font-bold text-[#112D4E] underline hover:text-[#3F72AF]"
              >
                إكمال الملف الشخصي ←
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-[38fr_62fr] gap-6 items-start">
            {/* RIGHT COLUMN: Controls */}
            <section
              aria-label="إعدادات التصميم"
              className="bg-white rounded-[24px] border border-[#E8EDF4] shadow-[0_6px_24px_rgba(17,45,78,0.04)] p-7 flex flex-col gap-6"
            >
              {/* Format */}
              <div className="flex flex-col gap-3">
                <span className="text-[14px] font-semibold text-[#112D4E]">
                  نوع التصميم
                </span>
                <div
                  className="grid grid-cols-3 gap-2.5"
                  role="radiogroup"
                  aria-label="نوع التصميم"
                >
                  {(Object.keys(FORMATS) as FormatKey[]).map((k) => {
                    const active = format === k;
                    return (
                      <button
                        key={k}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setFormat(k)}
                        className={
                          active
                            ? "rounded-xl px-2.5 py-2.5 bg-[#EBF3FA] border-[1.5px] border-[#3F72AF] text-[#112D4E] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors"
                            : "rounded-xl px-2.5 py-2.5 bg-[#F4F6FA] border-[1.5px] border-transparent text-[#5A6B82] hover:text-[#112D4E] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors"
                        }
                      >
                        <span className="text-[12.5px] font-bold whitespace-nowrap">
                          {FORMATS[k].label}
                        </span>
                        <span
                          dir="ltr"
                          className={`text-[11px] font-semibold tabular-nums ${
                            active ? "text-[#2E5E99]" : ""
                          }`}
                        >
                          {FORMATS[k].ratio}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Theme Swatches */}
              <div className="flex flex-col gap-3">
                <span className="text-[14px] font-semibold text-[#112D4E]">
                  لون التصميم (تدرّج هادئ)
                </span>
                <div
                  className="flex items-center gap-3"
                  role="radiogroup"
                  aria-label="لون التصميم"
                >
                  {(Object.keys(THEMES) as ThemeKey[]).map((k) => {
                    const active = themeKey === k;
                    return (
                      <button
                        key={k}
                        type="button"
                        role="radio"
                        aria-label={THEMES[k].label}
                        aria-checked={active}
                        onClick={() => setThemeKey(k)}
                        className={`w-[38px] h-[38px] rounded-full flex items-center justify-center cursor-pointer transition-transform ${
                          active
                            ? "ring-2 ring-[#3F72AF] ring-offset-2"
                            : "border border-[#E8EDF4]"
                        }`}
                        style={{ background: THEMES[k].swatchBg }}
                      >
                        {active && (
                          <svg
                            aria-hidden="true"
                            className="w-4 h-4 text-white drop-shadow-sm"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2.5}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Card Headline */}
              <div className="flex flex-col gap-3">
                <label
                  htmlFor="card-headline-input"
                  className="text-[14px] font-semibold text-[#112D4E]"
                >
                  العنوان على الكارت
                </label>
                <input
                  id="card-headline-input"
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full h-12 px-4 rounded-[14px] bg-[#F4F6FA] border border-transparent focus:bg-white focus:border-[#3F72AF] focus:outline-none text-[13.5px] font-semibold text-[#112D4E] text-right"
                />
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    "احجز حصتك الأولى عبر مكان",
                    "تأسيس اللغة العربية بخطة واضحة",
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setHeadline(preset)}
                      className="px-3 py-1.5 rounded-full bg-[#F4F6FA] hover:bg-[#EBF3FA] text-[#5A6B82] hover:text-[#112D4E] text-[12px] font-semibold transition-colors cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Minimal Display Toggles */}
              <div className="flex flex-col divide-y divide-[#F1F4F9]">
                <label className="py-3 flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-[13.5px] font-semibold text-[#112D4E]">
                    إظهار التقييم (<span dir="ltr">★ 4.9</span>)
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showRating}
                    onClick={() => setShowRating((v) => !v)}
                    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                      showRating ? "bg-[#3F72AF]" : "bg-[#CBD5E1]"
                    }`}
                  >
                    <span
                      className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform"
                      style={{
                        transform: showRating
                          ? "translateX(0)"
                          : "translateX(20px)",
                      }}
                    />
                  </button>
                </label>

                <label className="py-3 flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-[13.5px] font-semibold text-[#112D4E]">
                    إظهار كود الدعوة{" "}
                    {referralCode ? <span dir="ltr">{referralCode}</span> : null}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showCode}
                    onClick={() => setShowCode((v) => !v)}
                    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                      showCode ? "bg-[#3F72AF]" : "bg-[#CBD5E1]"
                    }`}
                  >
                    <span
                      className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform"
                      style={{
                        transform: showCode
                          ? "translateX(0)"
                          : "translateX(20px)",
                      }}
                    />
                  </button>
                </label>
              </div>

              {/* Ready Caption Box */}
              <div className="bg-[#F8FAFC] rounded-2xl p-4 flex flex-col gap-2 border border-[#EDF1F7]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-bold text-[#112D4E]">
                    رسالة جاهزة للمشاركة
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(captionText)
                        .catch(() => {});
                      setCopiedCaption(true);
                      setTimeout(() => setCopiedCaption(false), 1800);
                    }}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#3F72AF] hover:text-[#112D4E] cursor-pointer"
                  >
                    <span>{copiedCaption ? "تم النسخ" : "نسخ النص"}</span>
                  </button>
                </div>
                <p className="text-[13px] leading-relaxed text-[#5A6B82]">
                  {captionText}
                </p>
              </div>
            </section>

            {/* LEFT COLUMN: Live Studio Stage */}
            <section
              aria-label="معاينة الكارت التسويقي"
              className="bg-white rounded-[24px] border border-[#E8EDF4] shadow-[0_6px_24px_rgba(17,45,78,0.04)] p-6 flex flex-col"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2.5">
                  <span
                    dir="ltr"
                    className="px-2.5 py-1 rounded-full bg-[#F4F6FA] text-[#5A6B82] text-[12px] font-semibold tabular-nums"
                  >
                    {FORMATS[format].dims}
                  </span>
                  <span className="text-[12.5px] font-semibold text-[#5A6B82]">
                    معاينة مباشرة
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (!referralLink) {
                        setToast("أكمل ملفك الشخصي أولاً للحصول على رابط الدعوة");
                        return;
                      }
                      navigator.clipboard
                        ?.writeText(referralLink)
                        .catch(() => {});
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 1800);
                    }}
                    className="h-9 px-3.5 rounded-full bg-white border border-[#E2E8F0] text-[#112D4E] text-[12.5px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#F4F8FD] cursor-pointer"
                  >
                    <span>{copiedLink ? "تم النسخ" : "نسخ الرابط"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setToast("تم تجهيز مشاركة الكارت على واتساب")
                    }
                    className="h-9 px-3.5 rounded-full bg-[#EBF9F1] text-[#15803D] text-[12.5px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#DCF4E6] cursor-pointer"
                  >
                    <span>مشاركة واتساب</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setToast(
                        `تم تجهيز تحميل الصورة (${FORMATS[format].ratio}) PNG`
                      )
                    }
                    className="h-9 px-4 rounded-full bg-[#112D4E] hover:bg-[#1A3B63] text-white text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>تحميل الصورة PNG</span>
                  </button>
                </div>
              </div>

              {/* Artboard Stage */}
              <div
                className="relative rounded-[20px] p-6 sm:p-10 flex items-center justify-center overflow-hidden"
                style={{
                  background:
                    "radial-gradient(circle at 50% 45%, #FFFFFF 0%, #F3F6FA 70%)",
                }}
              >
                <article
                  className={`relative w-[340px] rounded-[28px] overflow-hidden flex flex-col justify-between shadow-[0_20px_50px_rgba(17,45,78,0.12)] transition-all ${
                    format === "square"
                      ? "h-[420px]"
                      : format === "print"
                        ? "h-[520px]"
                        : "h-[600px]"
                  }`}
                  style={{ background: activeTheme.cardBg }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -left-20 w-[340px] h-[340px] rounded-full border-[28px]"
                    style={{ borderColor: "rgba(255, 255, 255, 0.22)" }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-6 -left-6 w-[210px] h-[210px] rounded-full border-[20px]"
                    style={{ borderColor: "rgba(255, 255, 255, 0.25)" }}
                  />

                  <div className="relative z-10 px-6 pt-6 flex items-center justify-between">
                    <img
                      src="/images/makan-logo.png"
                      alt="مكان"
                      className={`h-6 w-auto object-contain ${
                        activeTheme.dark ? "brightness-0 invert" : ""
                      }`}
                    />

                    {showRating && typeof profile?.rating_avg === "number" && profile.rating_avg > 0 && (
                      <div
                        dir="ltr"
                        className="px-3 py-1 rounded-full border flex items-center gap-1 text-[12px] font-bold text-[#112D4E] tabular-nums shadow-sm"
                        style={{
                          backgroundColor: "rgba(255, 255, 255, 0.85)",
                          borderColor: "rgba(255, 255, 255, 0.95)",
                        }}
                      >
                        <span className="text-[#E8C86A]">★</span>
                        <span>{profile.rating_avg.toFixed(1)}</span>
                      </div>
                    )}
                  </div>

                  <div className="relative z-10 flex flex-col items-center text-center px-6 -mt-2">
                    <div
                      className={`w-[200px] flex items-end justify-center overflow-hidden ${
                        format === "square" ? "h-[135px]" : "h-[190px]"
                      }`}
                    >
                      <img
                        src={avatarSrc}
                        alt={teacherName}
                        className="w-full h-full object-contain object-bottom"
                      />
                    </div>

                    <div className="flex flex-col items-center gap-1.5 mt-1">
                      <div className="flex items-center justify-center gap-1.5">
                        <h2
                          className={`text-[22px] font-bold leading-tight ${
                            activeTheme.dark ? "text-white" : "text-[#112D4E]"
                          }`}
                        >
                          {teacherName}
                        </h2>
                        <span
                          className="w-[18px] h-[18px] rounded-full bg-[#3F72AF] text-white inline-flex items-center justify-center shrink-0"
                          aria-label="مدرس معتمد"
                        >
                          <svg
                            aria-hidden="true"
                            className="w-3 h-3"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={3}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </span>
                      </div>

                      <p
                        className={`text-[13px] font-semibold ${
                          activeTheme.dark
                            ? "text-[#CBD5E1]"
                            : "text-[#4A607A]"
                        }`}
                      >
                        {subjectNames || "مدرس معتمد على منصة مكان"}
                      </p>

                      <p
                        className={`mt-1 text-[16px] font-semibold leading-snug max-w-[270px] ${
                          activeTheme.dark ? "text-white" : "text-[#112D4E]"
                        }`}
                      >
                        {headline || "حصص تأسيس ومراجعة للمرحلة الإعدادية"}
                      </p>
                    </div>
                  </div>

                  {/* Bottom QR Dock */}
                  <div className="relative z-10 p-[18px]">
                    <div
                      className="rounded-[20px] p-3.5 flex items-center justify-between gap-3 border shadow-[0_6px_20px_rgba(17,45,78,0.06)]"
                      style={{
                        backgroundColor: "rgba(255, 255, 255, 0.95)",
                        borderColor: "rgba(232, 237, 244, 0.9)",
                      }}
                    >
                      <div className="flex flex-col items-start gap-1 min-w-0">
                        <span className="text-[13px] font-bold text-[#112D4E] leading-snug">
                          امسح الكود للتسجيل عبر مكان
                        </span>
                        <span
                          dir="ltr"
                          className="text-[12px] font-semibold text-[#3F72AF] truncate max-w-[200px]"
                        >
                          {displayLink}
                        </span>
                        {showCode && referralCode && (
                          <span className="mt-0.5 px-2 py-0.5 rounded-full bg-[#EBF3FA] text-[#112D4E] text-[10.5px] font-bold tabular-nums">
                            كود الدعوة: <span dir="ltr">{referralCode}</span>
                          </span>
                        )}
                      </div>

                      <div className="w-[76px] h-[76px] rounded-xl bg-white p-1.5 border border-[#E8EDF4] flex items-center justify-center shrink-0">
                        <svg
                          viewBox="0 0 29 29"
                          className="w-full h-full"
                          fill="#112D4E"
                          aria-label="رمز QR"
                        >
                          <rect x="0" y="0" width="7" height="7" rx="1.5" fill="none" stroke="#112D4E" strokeWidth="1.6" />
                          <rect x="2" y="2" width="3" height="3" rx="0.8" />
                          <rect x="22" y="0" width="7" height="7" rx="1.5" fill="none" stroke="#112D4E" strokeWidth="1.6" />
                          <rect x="24" y="2" width="3" height="3" rx="0.8" />
                          <rect x="0" y="22" width="7" height="7" rx="1.5" fill="none" stroke="#112D4E" strokeWidth="1.6" />
                          <rect x="2" y="24" width="3" height="3" rx="0.8" />
                          <rect x="9" y="1" width="2" height="2" rx="0.5" />
                          <rect x="13" y="1" width="2" height="2" rx="0.5" />
                          <rect x="17" y="1" width="2" height="2" rx="0.5" />
                          <rect x="10" y="5" width="2" height="2" rx="0.5" />
                          <rect x="15" y="5" width="3" height="2" rx="0.5" />
                          <rect x="1" y="9" width="2" height="2" rx="0.5" />
                          <rect x="5" y="9" width="2" height="2" rx="0.5" />
                          <rect x="9" y="9" width="2" height="2" rx="0.5" />
                          <rect x="18" y="9" width="2" height="2" rx="0.5" />
                          <rect x="23" y="9" width="2" height="2" rx="0.5" />
                          <rect x="27" y="9" width="2" height="2" rx="0.5" />
                          <rect x="11.5" y="11.5" width="6" height="6" rx="1.5" fill="#3F72AF" />
                          <path d="M13 15.5 L14.5 13.2 L16 15.5" fill="none" stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
                          <rect x="20" y="13" width="2" height="2" rx="0.5" />
                          <rect x="24" y="13" width="3" height="2" rx="0.5" />
                          <rect x="1" y="18" width="2" height="2" rx="0.5" />
                          <rect x="5" y="17" width="2" height="3" rx="0.5" />
                          <rect x="9" y="18" width="2" height="2" rx="0.5" />
                          <rect x="19" y="18" width="2" height="2" rx="0.5" />
                          <rect x="23" y="17" width="2" height="2" rx="0.5" />
                          <rect x="27" y="18" width="2" height="2" rx="0.5" />
                          <rect x="9" y="22" width="2" height="2" rx="0.5" />
                          <rect x="13" y="22" width="3" height="2" rx="0.5" />
                          <rect x="18" y="22" width="2" height="2" rx="0.5" />
                          <rect x="22" y="22" width="2" height="2" rx="0.5" />
                          <rect x="26" y="22" width="3" height="2" rx="0.5" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            </section>
          </div>
        </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-6 z-50 px-4 py-2.5 rounded-full bg-[#112D4E] text-white text-[13px] font-semibold shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
