"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

interface StudentRow {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  code: string;
  grade: string;
  joinedAt: string;
}

const MOCK_STUDENTS: StudentRow[] = [
  {
    id: "1",
    name: "يوسف محمود",
    initials: "يم",
    avatarBg: "#EDF2F9",
    code: "STD-0018",
    grade: "الثالث الثانوي",
    joinedAt: "14 ديسمبر 2026",
  },
  {
    id: "2",
    name: "مريم أحمد",
    initials: "مأ",
    avatarBg: "#FDF2F6",
    code: "STD-0015",
    grade: "الثاني الثانوي",
    joinedAt: "12 ديسمبر 2026",
  },
  {
    id: "3",
    name: "عمر خالد",
    initials: "عخ",
    avatarBg: "#EEF6F2",
    code: "STD-0011",
    grade: "الثالث الإعدادي",
    joinedAt: "09 ديسمبر 2026",
  },
  {
    id: "4",
    name: "سلمى طارق",
    initials: "سط",
    avatarBg: "#FDF7E6",
    code: "STD-0007",
    grade: "الأول الثانوي",
    joinedAt: "05 ديسمبر 2026",
  },
];

const GRADE_FILTERS = [
  "كل الصفوف",
  "الثالث الثانوي",
  "الثاني الثانوي",
  "الأول الثانوي",
  "الثالث الإعدادي",
];

const UPCOMING_TOOLS = [
  {
    title: "الفصول المباشرة",
    desc: "بث مباشر للحصص مع سبورة تفاعلية مدمجة.",
    bg: "linear-gradient(180deg, #E8F0FA 0%, #F6FAFE 100%)",
    badgeBg: "#FFFFFF",
    badgeText: "#3F72AF",
    imageSrc: "/images/tool_live_classroom.png",
    isRaster: true,
  },
  {
    title: "بنك الاختبارات",
    desc: "إنشاء اختبارات قصيرة وتصحيح تلقائي للطلاب.",
    bg: "linear-gradient(180deg, #EEF6F2 0%, #F7FBF9 100%)",
    badgeBg: "#FFFFFF",
    badgeText: "#14532D",
    imageSrc: "/images/tool_question_bank.png",
    isRaster: true,
  },
  {
    title: "تقارير الأداء",
    desc: "ملخصات دورية لمستوى كل طالب وإرسالها لولي الأمر.",
    bg: "linear-gradient(180deg, #FDF7E6 0%, #FFFDF7 100%)",
    badgeBg: "#FFFFFF",
    badgeText: "#9A6B12",
    imageSrc: "/images/tool_performance_reports.png",
    isRaster: true,
  },
  {
    title: "جدول الحصص الذكي",
    desc: "تنظيم المواعيد والتذكير التلقائي قبل كل حصة.",
    bg: "linear-gradient(180deg, #FDF2F6 0%, #FFF9FB 100%)",
    badgeBg: "#FFFFFF",
    badgeText: "#9D174D",
    imageSrc: "/images/tool_smart_schedule.svg",
    isRaster: false,
  },
];

function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 shrink-0 text-[#8A99AD]"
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
  );
}

export default function TeacherDashboardPage() {
  const [accountState, setAccountState] = useState<"approved" | "pending">(
    "approved",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("كل الصفوف");
  const [copiedType, setCopiedType] = useState<"code" | "link" | null>(null);

  const teacherCode = "MK-T001";
  const inviteLink = `https://makanedu.com/register/student?ref=${teacherCode}`;

  function handleCopy(text: string, type: "code" | "link") {
    const mark = () => {
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 1800);
    };
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(mark).catch(mark);
    } else {
      mark();
    }
  }

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MOCK_STUDENTS.filter((student) => {
      const matchesGrade =
        selectedGrade === "كل الصفوف" || student.grade === selectedGrade;
      const matchesQuery =
        !q ||
        student.name.toLowerCase().includes(q) ||
        student.code.toLowerCase().includes(q);
      return matchesGrade && matchesQuery;
    });
  }, [searchQuery, selectedGrade]);

  return (
    <div id="teacher-dashboard" className="min-w-0">
      <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-5 py-6 sm:px-7">
          {/* Top Header Bar */}
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-[22px] font-bold leading-[1.3] text-[#112D4E] sm:text-[24px]">
                أهلاً، أ. منى سعيد
              </h1>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              {/* UI Preview Switcher */}
              <div
                className="inline-flex items-center gap-1 rounded-full border border-[#DBE2EF] bg-white p-1 text-[12px]"
                aria-label="معاينة حالة الحساب"
              >
                <button
                  type="button"
                  onClick={() => setAccountState("approved")}
                  className={
                    accountState === "approved"
                      ? "rounded-full bg-[#112D4E] px-3 py-1 font-semibold text-white transition-colors"
                      : "rounded-full px-3 py-1 font-medium text-[#52657A] transition-colors hover:text-[#112D4E]"
                  }
                >
                  حساب معتمد
                </button>
                <button
                  type="button"
                  onClick={() => setAccountState("pending")}
                  className={
                    accountState === "pending"
                      ? "rounded-full bg-[#FEF7E6] px-3 py-1 font-semibold text-[#78350F] transition-colors"
                      : "rounded-full px-3 py-1 font-medium text-[#52657A] transition-colors hover:text-[#112D4E]"
                  }
                >
                  بانتظار الموافقة
                </button>
              </div>

              {accountState === "pending" && (
                <span
                  role="status"
                  className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#FEF7E6] px-3.5 py-2 text-[13px] font-semibold text-[#78350F]"
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#78350F]"
                    aria-hidden="true"
                  />
                  <span>بانتظار الموافقة</span>
                </span>
              )}

              <button
                type="button"
                aria-label="الإشعارات"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E8EDF4] bg-white text-[#112D4E] shadow-[0_2px_8px_rgba(17,45,78,0.04)] transition-colors duration-150 hover:bg-[#EEF2F7]"
              >
                <span className="relative inline-flex items-center justify-center">
                  <svg
                    aria-hidden="true"
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                  </svg>
                  <span
                    className="absolute -top-0.5 -right-0.5 box-content h-2 w-2 rounded-full border-2 border-white bg-[#3F72AF]"
                    aria-hidden="true"
                  />
                </span>
              </button>

              <Link
                href="/teacher/profile"
                className="inline-flex h-[42px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#112D4E] px-5 text-[13.5px] font-bold text-white transition-colors duration-150 hover:bg-[#112D4E]/90"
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
                  <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
                  <path d="m15 5 4 4" />
                </svg>
                <span>تعديل الملف والأسعار</span>
              </Link>
            </div>
          </header>

          {/* Top Hero Bento Mosaic */}
          <section
            aria-label="ملخص الحساب والمؤشرات"
            className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]"
          >
            {/* RIGHT (42%): Teacher Spotlight Card */}
            <article className="flex flex-col items-center gap-5 rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-5 shadow-[0_8px_24px_rgba(17,45,78,0.04)] sm:flex-row sm:items-stretch">
              <div
                className="flex min-h-[196px] w-[136px] shrink-0 items-end justify-center self-center overflow-hidden rounded-[18px] sm:h-auto sm:w-[144px] sm:self-stretch"
                style={{
                  background:
                    "linear-gradient(155deg, #EC7B9B 0%, #FCE6ED 100%)",
                }}
              >
                <img
                  src="/images/teacher_female_vector.png"
                  alt="أ. منى سعيد"
                  className="h-full max-h-[212px] w-full object-cover object-top"
                />
              </div>

              <div className="flex w-full min-w-0 flex-1 flex-col justify-center py-1 text-center sm:text-right">
                <div className="inline-flex items-center justify-center gap-2 sm:justify-start">
                  <h2 className="text-[21px] font-bold leading-[1.25] text-[#112D4E]">
                    أ. منى سعيد
                  </h2>
                  {accountState === "approved" && (
                    <span
                      title="مدرس معتمد في مكان"
                      aria-label="مدرس معتمد"
                      className="inline-flex shrink-0 items-center justify-center"
                    >
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="12" r="10" fill="#3F72AF" />
                        <path
                          d="M8.75 12.25l2.15 2.15 4.45-4.65"
                          stroke="#FFFFFF"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  )}
                </div>

                <p className="mt-1.5 text-[13px] font-normal leading-[1.5] text-[#5A6B7C]">
                  اللغة العربية · إعدادي وثانوي · المنهج المصري
                </p>

                {accountState === "pending" && (
                  <p className="mt-2 text-[12.5px] font-semibold tabular-nums text-[#78350F]">
                    قيد المراجعة خلال 24 ساعة
                  </p>
                )}

                <div className="mt-5 flex items-center justify-center sm:justify-start">
                  <Link
                    href="/teachers/mona"
                    className={
                      accountState === "approved"
                        ? "inline-flex h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#112D4E] px-5 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-[#112D4E]/90"
                        : "inline-flex h-[40px] items-center justify-center rounded-full border border-[#E2E7F0] bg-white px-5 text-[13px] font-semibold text-[#112D4E] transition-colors duration-150 hover:bg-[#EEF2F7]"
                    }
                  >
                    <span>
                      {accountState === "approved" ? "عرض ملفي" : "معاينة ملفي"}
                    </span>
                    {accountState === "approved" && (
                      <span aria-hidden="true">←</span>
                    )}
                  </Link>
                </div>
              </div>
            </article>

            {/* LEFT (58%): 2x2 Bento KPI & Invitation Pass */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {/* 1. Students Count */}
              <article className="flex flex-col justify-between gap-2 rounded-[20px] bg-[#FDF2F6] p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-semibold text-[#5A6B7C]">
                    الطلاب المسجّلون
                  </p>
                  {accountState === "approved" ? (
                    <div
                      className="flex h-5 shrink-0 items-end gap-1"
                      aria-hidden="true"
                    >
                      <span className="h-2 w-1.5 rounded-full bg-[#E8B4C6]" />
                      <span className="h-3 w-1.5 rounded-full bg-[#E8B4C6]" />
                      <span className="h-2.5 w-1.5 rounded-full bg-[#E8B4C6]" />
                      <span className="h-3.5 w-1.5 rounded-full bg-[#D88EA7]" />
                      <span className="h-3 w-1.5 rounded-full bg-[#D88EA7]" />
                      <span className="h-5 w-1.5 rounded-full bg-[#112D4E]" />
                    </div>
                  ) : (
                    <LockIcon />
                  )}
                </div>
                {accountState === "approved" ? (
                  <div>
                    <p className="text-[23px] font-bold leading-[1.2] tabular-nums text-[#112D4E]">
                      18 طالب
                    </p>
                    <p className="mt-1 text-[12px] font-semibold tabular-nums text-[#14532D]">
                      +4 هذا الأسبوع
                    </p>
                  </div>
                ) : (
                  <p className="text-[13.5px] font-medium text-[#8A99AD]">
                    متاح بعد الاعتماد
                  </p>
                )}
              </article>

              {/* 2. Profile Visits */}
              <article className="flex flex-col justify-between gap-2 rounded-[20px] border border-[#E2E7F0] bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-semibold text-[#5A6B7C]">
                    زيارات ملفك في الدليل
                  </p>
                  {accountState === "approved" ? (
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EDF2F9] text-[#3F72AF]"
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
                        <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </span>
                  ) : (
                    <LockIcon />
                  )}
                </div>
                {accountState === "approved" ? (
                  <div>
                    <p className="text-[23px] font-bold leading-[1.2] tabular-nums text-[#112D4E]">
                      245 زيارة
                    </p>
                    <p className="mt-1 text-[12px] font-normal tabular-nums text-[#5A6B7C]">
                      آخر 30 يوم
                    </p>
                  </div>
                ) : (
                  <p className="text-[13.5px] font-medium text-[#8A99AD]">
                    متاح بعد الاعتماد
                  </p>
                )}
              </article>

              {/* 3. Video Views */}
              <article className="flex flex-col justify-between gap-2 rounded-[20px] bg-[#EEF6F2] p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-semibold text-[#14532D]">
                    مشاهدات الفيديو التعريفي
                  </p>
                  {accountState === "approved" ? (
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#14532D]"
                      aria-hidden="true"
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polygon points="6 3 20 12 6 21 6 3" />
                      </svg>
                    </span>
                  ) : (
                    <LockIcon />
                  )}
                </div>
                {accountState === "approved" ? (
                  <div>
                    <p className="text-[23px] font-bold leading-[1.2] tabular-nums text-[#112D4E]">
                      112 مشاهدة
                    </p>
                    <p className="mt-1 text-[12px] font-normal tabular-nums text-[#14532D]">
                      آخر 30 يوم
                    </p>
                  </div>
                ) : (
                  <p className="text-[13.5px] font-medium text-[#8A99AD]">
                    متاح بعد الاعتماد
                  </p>
                )}
              </article>

              {/* 4. Matte Deep Navy Focal Invitation Card */}
              <article className="flex flex-col justify-between gap-2.5 rounded-[20px] bg-[#112D4E] p-4 text-white shadow-[0_14px_30px_-10px_rgba(17,45,78,0.35)]">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-medium text-[#CBD5E1]">
                      بطاقة الدعوة
                    </p>
                    <p
                      dir="ltr"
                      className="mt-1 text-right text-[18px] font-bold leading-[1.25] tabular-nums text-white"
                    >
                      {teacherCode}
                    </p>
                  </div>

                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 text-[#112D4E]"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 36 36" className="h-full w-full" fill="currentColor">
                      <path d="M2 2h10v10H2V2zm2 2v6h6V4H4zm2 2h2v2H6V6zM24 2h10v10H24V2zm2 2v6h6V4h-6zm2 2h2v2h-2V6zM2 24h10v10H2V24zm2 2v6h6v-6H4zm2 2h2v2H6v-2z" />
                      <path d="M14 2h2v2h-2V2zm4 0h4v2h-4V2zm-4 4h2v4h-2V6zm4 2h2v2h-2V8zm2-2h2v2h-2V6zm-6 6h4v2h-4v-2zm6 0h2v4h-2v-4zM2 14h2v2H2v-2zm4 0h4v2H6v-2zm6 0h2v4h-2v-4zm-8 4h2v2H4v-2zm4 0h2v4H8v-4zm4 2h4v2h-4v-2zM18 14h4v2h-4v-2zm6 0h2v2h-2v-2zm4 0h4v2h-4v-2zm-10 4h2v4h-2v-4zm4 0h4v2h-4v-2zm6 0h2v2h-2v-2zm4 0h2v4h-2v-4zm-10 4h2v2h-2v-2zm4 0h2v4h-2v-4zm4 2h4v2h-4v-2zm-10 4h2v4h-2v-4zm4 0h2v2h-2v-2zm4 0h4v2h-4v-2zm6 0h2v2h-2v-2zm-10 4h4v2h-4v-2zm6 0h2v2h-2v-2zm4 0h4v2h-4v-2z" />
                    </svg>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(teacherCode, "code")}
                    className="inline-flex h-[32px] items-center justify-center gap-1.5 rounded-full border border-white/18 bg-white/14 px-3.5 text-[12px] font-semibold text-white transition-colors duration-150 hover:bg-white/20"
                  >
                    <svg
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                    </svg>
                    <span>
                      {copiedType === "code" ? "تم النسخ" : "نسخ الكود"}
                    </span>
                  </button>

                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(inviteLink)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="مشاركة رابط المدرس عبر واتساب"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/18 bg-white/12 text-white transition-colors duration-150 hover:bg-white/20"
                  >
                    <svg
                      aria-hidden="true"
                      className="h-3.5 w-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                    </svg>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopy(inviteLink, "link")}
                    aria-label="نسخ رابط الدعوة"
                    title={copiedType === "link" ? "تم نسخ الرابط" : "نسخ رابط الدعوة"}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/18 bg-white/12 text-white transition-colors duration-150 hover:bg-white/20"
                  >
                    <svg
                      aria-hidden="true"
                      className="h-3.5 w-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                  </button>
                </div>
              </article>
            </div>
          </section>

          {accountState === "pending" ? (
            <section
              aria-labelledby="review-status-title"
              className="flex flex-col justify-between gap-6 rounded-[24px] border border-[#E2E7F0] bg-white p-7 shadow-[0_8px_24px_rgba(17,45,78,0.04)] lg:flex-row lg:items-center"
            >
              <div className="flex min-w-0 flex-col items-start gap-5 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#FEF7E6] text-[#9A6B12]">
                  <svg
                    aria-hidden="true"
                    className="h-8 w-8"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <h2
                    id="review-status-title"
                    className="text-[19px] font-bold leading-[1.4] text-[#112D4E]"
                  >
                    ملفك قيد المراجعة من الإدارة
                  </h2>
                  <p className="mt-1.5 text-[14.5px] font-normal leading-[1.65] text-[#5A6B7C]">
                    يمكنك استكمال الفيديو التعريفي وأسعار الحصص الآن لتسريع اعتماد
                    حسابك وظهوره في الدليل.
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <Link
                  href="/teacher/profile"
                  className="inline-flex h-[48px] shrink-0 items-center justify-center gap-3 rounded-full bg-[#112D4E] pr-5 pl-2 text-[14px] font-bold text-white transition-colors duration-150 hover:bg-[#112D4E]/90"
                >
                  <span>إكمال الملف الشخصي</span>
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/16"
                    aria-hidden="true"
                  >
                    ←
                  </span>
                </Link>

                <a
                  href="https://wa.me/201000000000"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#EEF6F2] px-4 text-[13.5px] font-semibold text-[#14532D] transition-opacity duration-150 hover:opacity-90"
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
                    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                  </svg>
                  <span>تواصل عبر واتساب</span>
                </a>
              </div>
            </section>
          ) : (
            <>
              {/* Registered Students Table */}
              <section
                id="students-section"
                aria-labelledby="students-table-title"
                className="rounded-[24px] border border-[#E2E7F0] bg-white p-6 shadow-[0_8px_24px_rgba(17,45,78,0.04)]"
              >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <h2
                    id="students-table-title"
                    className="text-[18px] font-bold leading-[1.4] text-[#112D4E]"
                  >
                    الطلاب المسجّلون عبر رابطك
                  </h2>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative flex items-center">
                      <svg
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3.5 h-4 w-4 text-[#5A6B7C]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        aria-label="ابحث بالاسم أو الكود"
                        placeholder="ابحث بالاسم أو الكود..."
                        className="h-[38px] w-[220px] rounded-full border border-transparent bg-[#F4F6FA] pr-10 pl-4 text-[13px] text-[#112D4E] placeholder:text-[#7A8CA3] focus:border-[#3F72AF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3F72AF]/20"
                      />
                    </div>

                    <select
                      aria-label="تصفية حسب الصف الدراسي"
                      value={selectedGrade}
                      onChange={(e) => setSelectedGrade(e.target.value)}
                      className="h-[38px] rounded-full border border-[#E2E7F0] bg-white px-4 text-[13px] font-semibold text-[#112D4E] focus:border-[#3F72AF] focus:outline-none"
                    >
                      {GRADE_FILTERS.map((grade) => (
                        <option key={grade} value={grade}>
                          {grade}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-right">
                    <thead>
                      <tr>
                        <th
                          scope="col"
                          className="h-[42px] rounded-r-xl bg-[#F4F6FA] px-4 text-[12.5px] font-semibold text-[#5A6B7C]"
                        >
                          الطالب
                        </th>
                        <th
                          scope="col"
                          className="h-[42px] bg-[#F4F6FA] px-4 text-[12.5px] font-semibold text-[#5A6B7C]"
                        >
                          كود الطالب
                        </th>
                        <th
                          scope="col"
                          className="h-[42px] bg-[#F4F6FA] px-4 text-[12.5px] font-semibold text-[#5A6B7C]"
                        >
                          الصف الدراسي
                        </th>
                        <th
                          scope="col"
                          className="h-[42px] rounded-l-xl bg-[#F4F6FA] px-4 text-[12.5px] font-semibold text-[#5A6B7C]"
                        >
                          تاريخ التسجيل
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.length > 0 ? (
                        filteredStudents.map((student, idx) => (
                          <tr
                            key={student.id}
                            className={`h-[64px] transition-colors duration-150 hover:bg-[#F9F7F7]/80 ${
                              idx < filteredStudents.length - 1
                                ? "border-b border-[#F1F3F6]"
                                : ""
                            }`}
                          >
                            <td className="px-4 whitespace-nowrap">
                              <div className="flex items-center gap-3">
                                <span
                                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12.5px] font-bold text-[#112D4E]"
                                  style={{ backgroundColor: student.avatarBg }}
                                >
                                  {student.initials}
                                </span>
                                <span className="text-[14px] font-bold text-[#112D4E]">
                                  {student.name}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 whitespace-nowrap">
                              <span
                                dir="ltr"
                                className="inline-flex items-center rounded-lg bg-[#F4F6FA] px-2.5 py-1 text-[12.5px] font-semibold tabular-nums text-[#112D4E]"
                              >
                                {student.code}
                              </span>
                            </td>
                            <td className="px-4 whitespace-nowrap">
                              <span className="inline-flex items-center rounded-full bg-[#F4F6FA] px-3 py-1 text-[12.5px] font-medium text-[#475569]">
                                {student.grade}
                              </span>
                            </td>
                            <td className="px-4 text-[13px] font-normal whitespace-nowrap tabular-nums text-[#5A6B7C]">
                              {student.joinedAt}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={4}
                            className="py-10 text-center text-[14px] text-[#5A6B7C]"
                          >
                            لا يوجد طلاب مطابقون للبحث الحالي.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F3F6] pt-4">
                  <p className="text-[13px] font-normal tabular-nums text-[#5A6B7C]">
                    عرض 1–{filteredStudents.length} من أصل 18 طالب
                  </p>

                  <nav
                    aria-label="ترقيم صفحات الطلاب"
                    className="flex items-center gap-1.5"
                  >
                    <button
                      type="button"
                      disabled
                      aria-label="الصفحة السابقة"
                      className="inline-flex h-[34px] w-[34px] cursor-not-allowed items-center justify-center rounded-[10px] bg-[#F4F6FA] text-[#5A6B7C]"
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
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      aria-current="page"
                      className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-[#112D4E] text-[13px] font-bold tabular-nums text-white"
                    >
                      1
                    </button>
                    <button
                      type="button"
                      className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[10px] border border-[#E2E7F0] bg-white text-[13px] font-medium tabular-nums text-[#112D4E] transition-colors hover:bg-[#EEF2F7]"
                    >
                      2
                    </button>
                    <button
                      type="button"
                      className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[10px] border border-[#E2E7F0] bg-white text-[13px] font-medium tabular-nums text-[#112D4E] transition-colors hover:bg-[#EEF2F7]"
                    >
                      3
                    </button>
                  </nav>
                </div>
              </section>

              {/* Upcoming Tools Strip */}
              <section
                aria-labelledby="roadmap-title"
                className="flex flex-col gap-3.5"
              >
                <div className="px-1">
                  <h2
                    id="roadmap-title"
                    className="text-[17px] font-bold leading-[1.4] text-[#112D4E]"
                  >
                    أدوات قادمة قريباً في مكان
                  </h2>
                  <p className="mt-0.5 text-[13px] font-normal text-[#5A6B7C]">
                    استعد للمراحل القادمة — ابدأ بتجميع طلابك من الآن
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {UPCOMING_TOOLS.map((tool) => (
                    <article
                      key={tool.title}
                      className="flex flex-col justify-between gap-3 rounded-[20px] border border-[#112D4E]/[0.06] p-5"
                      style={{ background: tool.bg }}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                            style={{
                              backgroundColor: tool.badgeBg,
                              color: tool.badgeText,
                            }}
                          >
                            قريباً
                          </span>
                        </div>

                        <div className="my-3 flex h-[116px] items-center justify-center">
                          <img
                            src={tool.imageSrc}
                            alt={tool.title}
                            className={`h-full w-auto object-contain ${
                              tool.isRaster ? "mix-blend-multiply" : ""
                            }`}
                          />
                        </div>

                        <h3 className="text-[15px] font-bold text-[#112D4E]">
                          {tool.title}
                        </h3>
                        <p className="mt-1 text-[13px] leading-[1.6] text-[#475569]">
                          {tool.desc}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
  );
}
