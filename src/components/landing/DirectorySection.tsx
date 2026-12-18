"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getDirectoryTeachers } from "@/lib/api/teachers";
import type { TeacherProfile } from "@/lib/api/types";
import { getTeacherDefaultVisual } from "@/lib/teacherVisuals";
import {
  ScrollReveal,
  ScrollRevealItem,
  ScrollRevealStagger,
} from "./ScrollReveal";

const ACHIEVEMENTS = [
  {
    value: "مراجعة إدارية",
    label: "فحص بيانات ومؤهلات كل مدرس قبل النشر",
    bgClass: "bg-[#DBE2EF]",
    iconColor: "text-[#3F72AF]",
    icon: "cap" as const,
  },
  {
    value: "فيديو تعريفي",
    label: "شاهد أسلوب المدرس قبل التواصل والاختيار",
    bgClass: "bg-[#EEF3FA]",
    iconColor: "text-[#3F72AF]",
    icon: "medal" as const,
  },
  {
    value: "متابعة كاملة",
    label: "لوحة مخصصة لولي الأمر وتواصل مباشر آمن",
    bgClass: "bg-[#EFF6F2]",
    iconColor: "text-[#2E6B4E]",
    icon: "book" as const,
  },
  {
    value: "حماية القُصّر",
    label: "إدارة حسابات الأبناء دون 16 عاماً عبر ولي الأمر",
    bgClass: "bg-[#F3F5FA]",
    iconColor: "text-[#B85D3B]",
    icon: "shield" as const,
  },
];

const SUBJECTS = [
  {
    title: "العلوم والفيزياء",
    count: "مدرّسون معتمدون",
    meta: "جميع المراحل · تجارب مبسطة",
    bgClass: "bg-[#DBE2EF]",
    iconColor: "text-[#3F72AF]",
    icon: "microscope" as const,
  },
  {
    title: "الدراسات والتاريخ",
    count: "مدرّسون معتمدون",
    meta: "الابتدائية والإعدادية · خرائط ومراجعات",
    bgClass: "bg-[#F3F5FA]",
    iconColor: "text-[#A65233]",
    icon: "globe" as const,
  },
  {
    title: "اللغة العربية",
    count: "مدرّسون معتمدون",
    meta: "جميع المراحل · نحو وبلاغة وتأسيس",
    bgClass: "bg-[#EEF3FA]",
    iconColor: "text-[#3F72AF]",
    icon: "notebook" as const,
  },
  {
    title: "الحاسب والبرمجة",
    count: "مدرّسون معتمدون",
    meta: "الإعدادية والثانوية · تطبيقات عملية",
    bgClass: "bg-[#EDF1F7]",
    iconColor: "text-[#4B607F]",
    icon: "laptop" as const,
  },
  {
    title: "الرياضيات",
    count: "مدرّسون معتمدون",
    meta: "جميع المراحل · شرح وحل مسائل",
    bgClass: "bg-[#EFF6F2]",
    iconColor: "text-[#2E6B4E]",
    icon: "ruler" as const,
  },
  {
    title: "اللغات الأجنبية",
    count: "مدرّسون معتمدون",
    meta: "جميع المراحل · مفردات ومحادثة",
    bgClass: "bg-[#F1F4F8]",
    iconColor: "text-[#4B607F]",
    icon: "vocab" as const,
  },
];

// Real teachers are fetched dynamically from the backend via getDirectoryTeachers().

function AchievementWatermark({
  icon,
  colorClass,
}: {
  icon: "cap" | "medal" | "book" | "shield";
  colorClass: string;
}) {
  const baseClass = `pointer-events-none absolute -bottom-5 -left-4 h-[138px] w-[138px] select-none opacity-20 ${colorClass}`;
  if (icon === "cap") {
    return (
      <svg
        className={`${baseClass} -rotate-12`}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="32,12 56,23 32,34 8,23" />
        <path d="M17 28v13c0 4.5 6.7 8.5 15 8.5s15-4 15-8.5V28" />
        <path d="M52 25v16" />
        <circle cx="52" cy="43" r="2.5" />
      </svg>
    );
  }
  if (icon === "medal") {
    return (
      <svg
        className={`${baseClass} -rotate-6`}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="32" cy="24" r="14" />
        <circle cx="32" cy="24" r="9" />
        <path d="M24 36l-4 18 12-5 12 5-4-18" />
      </svg>
    );
  }
  if (icon === "book") {
    return (
      <svg
        className={`${baseClass} -rotate-12`}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M32 18c-7-4.5-15-4.5-22-1.5v30c7-3 15-3 22 1.5 7-4.5 15-4.5 22-1.5v-30c-7-3-15-3-22 1.5z" />
        <path d="M32 18v30" />
        <path d="M16 25h10M16 32h9M38 25h10M38 32h9" />
      </svg>
    );
  }
  return (
    <svg
      className={`${baseClass} -rotate-6`}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M32 10l20 8v15c0 12.5-8.5 20.5-20 24.5C20.5 53.5 12 45.5 12 33V18l20-8z" />
      <path d="M23 32l6 6 12-12" />
    </svg>
  );
}

function SubjectWatermark({
  icon,
  colorClass,
}: {
  icon: "microscope" | "globe" | "notebook" | "laptop" | "ruler" | "vocab";
  colorClass: string;
}) {
  const baseClass = `pointer-events-none absolute -bottom-6 -left-5 h-[156px] w-[156px] select-none opacity-45 ${colorClass}`;
  if (icon === "microscope") {
    return (
      <svg
        className={`${baseClass} -rotate-6`}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="26" y="9" width="10" height="22" rx="2" transform="rotate(14 31 20)" />
        <path d="M22 36h18" />
        <path d="M35 20a13 13 0 0 1 2 25" />
        <path d="M16 52h32" />
        <path d="M22 45h20v7H22z" />
      </svg>
    );
  }
  if (icon === "globe") {
    return (
      <svg
        className={`${baseClass} -rotate-6`}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="32" cy="28" r="15" />
        <ellipse cx="32" cy="28" rx="6.5" ry="15" />
        <path d="M17 28h30" />
        <path d="M20 20h24M20 36h24" />
        <path d="M32 43v10M22 53h20" />
      </svg>
    );
  }
  if (icon === "notebook") {
    return (
      <svg
        className={`${baseClass} -rotate-6`}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M14 20h24v30H14z" />
        <path d="M20 28h12M20 35h10M20 42h8" />
        <path d="M48 11l6 6-14 20-8 2 2-8z" />
      </svg>
    );
  }
  if (icon === "laptop") {
    return (
      <svg
        className={`${baseClass} -rotate-12`}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="13" y="15" width="38" height="26" rx="3" />
        <path d="M8 47h48" />
        <path d="M25 24l-5 4 5 4M39 24l5 4-5 4M33 22l-3 12" />
      </svg>
    );
  }
  if (icon === "ruler") {
    return (
      <svg
        className={`${baseClass} -rotate-6`}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="12,50 52,50 12,12" />
        <polygon points="20,42 36,42 20,26" />
        <path d="M12 20h4M12 28h4M12 36h4M12 44h4" />
      </svg>
    );
  }
  return (
    <svg
      className={`${baseClass} -rotate-12`}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="18" y="12" width="30" height="40" rx="3" />
      <path d="M13 20h9M13 28h9M13 36h9M13 44h9" />
      <path d="M27 23h14M27 31h14M27 39h10" />
    </svg>
  );
}

function SelectChevron() {
  return (
    <svg
      className="pointer-events-none absolute left-3 h-4 w-4 text-[#4B607F]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function DirectorySection() {
  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loadingTeachers, setLoadingTeachers] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;
    getDirectoryTeachers()
      .then((res) => {
        if (cancelled) return;
        setTeachers(res.items ?? []);
        setTotalCount(res.meta?.total ?? res.items?.length ?? 0);
      })
      .catch(() => {
        if (cancelled) return;
        setTeachers([]);
        setTotalCount(0);
      })
      .finally(() => {
        if (!cancelled) setLoadingTeachers(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const featuredTeachers = teachers.slice(0, 3);
  const peekTeachers = teachers.slice(3, 6);

  return (
    <>
      {/* SECTION 3 — ACHIEVEMENTS & IMPACT STRIP */}
      <section
        id="achievements"
        className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 md:px-6"
      >
        <ScrollReveal>
          <header>
            <h2 className="text-[26px] font-bold leading-[1.35] text-[#112D4E]">
              إنجازات منصة مكان
            </h2>
          </header>
        </ScrollReveal>

        <ScrollRevealStagger className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ACHIEVEMENTS.map((item) => (
            <ScrollRevealItem key={item.label} className="h-full">
              <article
                className={`${item.bgClass} relative flex h-full min-h-[158px] flex-col justify-start overflow-hidden rounded-[18px] p-6`}
              >
                <div className="relative z-10 flex flex-col gap-1 pl-24">
                  <span
                    className="text-[34px] font-bold leading-[1.15] text-[#112D4E] tabular-nums"
                    dir="ltr"
                  >
                    {item.value}
                  </span>
                  <span className="text-[15px] leading-[1.45] text-[#4B607F]">
                    {item.label}
                  </span>
                </div>
                <AchievementWatermark icon={item.icon} colorClass={item.iconColor} />
              </article>
            </ScrollRevealItem>
          ))}
        </ScrollRevealStagger>
      </section>

      {/* SECTION 4 — SUBJECTS & APPROVED TEACHERS DIRECTORY */}
      <section
        id="directory"
        className="mx-auto w-full max-w-[1200px] px-4 md:px-6"
      >
        <ScrollReveal>
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-[28px] font-bold leading-[1.3] text-[#112D4E] sm:text-[34px]">
              المواد الدراسية ونخبة المدرسين
            </h2>
            <Link
              href="/teachers"
              className="inline-flex items-center gap-1 pb-1 text-[14px] font-semibold text-[#3F72AF] hover:underline"
            >
              <span>عرض كل المدرسين</span>
              <span aria-hidden="true">←</span>
            </Link>
          </header>
        </ScrollReveal>

        {/* 6-Card Subjects Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SUBJECTS.map((subject) => (
            <Link
              key={subject.title}
              href="/teachers"
              className={`${subject.bgClass} relative flex min-h-[152px] flex-col justify-center overflow-hidden rounded-[20px] p-6 transition-all duration-150 hover:ring-1 hover:ring-[#3F72AF]/30`}
            >
              <div className="relative z-10 flex flex-col items-start gap-1.5 pl-28">
                <h3 className="text-[18px] font-bold leading-[1.35] text-[#112D4E]">
                  {subject.title}
                </h3>
                <span className="rounded-full bg-white/80 px-2 py-0.5 text-[12px] font-semibold text-[#112D4E]">
                  {subject.count}
                </span>
                <p className="text-[13px] text-[#4B607F]">{subject.meta}</p>
              </div>
              <SubjectWatermark
                icon={subject.icon}
                colorClass={subject.iconColor}
              />
            </Link>
          ))}
        </div>

        {/* Price-Lock Notice + Filter Bar + 3 Approved Teacher Cards */}
        <div className="mt-8 flex flex-col">
          <div className="flex min-h-[46px] flex-wrap items-center justify-between gap-2 rounded-[14px] border border-[#3F72AF]/20 bg-[#EEF3FA] px-5 py-2">
            <div className="flex items-center gap-2">
              <svg
                className="h-[17px] w-[17px] shrink-0 text-[#3F72AF]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
              <p className="text-[13.5px] text-[#112D4E]">
                سجّل دخولك لعرض أسعار الحصص المعتمدة
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#3F72AF] hover:underline"
            >
              <span>تسجيل الدخول</span>
              <span aria-hidden="true">←</span>
            </Link>
          </div>

          <form
            action="/teachers"
            method="GET"
            className="mt-4 grid grid-cols-1 items-center gap-[10px] rounded-[20px] border border-[#D5DCE6] bg-white p-[10px] shadow-[0_10px_28px_rgba(17,45,78,0.05)] md:grid-cols-12"
          >
            <div className="relative flex h-[44px] items-center rounded-[14px] border border-[#112D4E]/6 bg-[#F4F6FA] md:col-span-3">
              <select
                name="subject"
                aria-label="اختر المادة"
                className="h-full w-full cursor-pointer appearance-none border-0 bg-transparent pr-3.5 pl-8 text-[13.5px] font-semibold text-[#112D4E] focus:ring-0"
              >
                <option value="">المادة: الكل</option>
                <option value="arabic">اللغة العربية</option>
                <option value="math">الرياضيات</option>
                <option value="science">العلوم والفيزياء</option>
                <option value="languages">اللغات الأجنبية</option>
                <option value="history">الدراسات والتاريخ</option>
                <option value="cs">الحاسب والبرمجة</option>
              </select>
              <SelectChevron />
            </div>

            <div className="relative flex h-[44px] items-center rounded-[14px] border border-[#112D4E]/6 bg-[#F4F6FA] md:col-span-3">
              <select
                name="curriculum"
                aria-label="اختر المنهج"
                className="h-full w-full cursor-pointer appearance-none border-0 bg-transparent pr-3.5 pl-8 text-[13.5px] font-semibold text-[#112D4E] focus:ring-0"
              >
                <option value="">المنهج: الكل</option>
                <option value="egyptian">المنهج المصري</option>
                <option value="saudi">المنهج السعودي</option>
                <option value="international">المدارس الدولية (IG / SAT)</option>
                <option value="gulf">مناهج الخليج</option>
              </select>
              <SelectChevron />
            </div>

            <div className="relative flex h-[44px] items-center rounded-[14px] border border-[#112D4E]/6 bg-[#F4F6FA] md:col-span-2">
              <select
                name="stage"
                aria-label="اختر المرحلة"
                className="h-full w-full cursor-pointer appearance-none border-0 bg-transparent pr-3.5 pl-8 text-[13.5px] font-semibold text-[#112D4E] focus:ring-0"
              >
                <option value="">المرحلة: الكل</option>
                <option value="primary">المرحلة الابتدائية</option>
                <option value="prep">المرحلة الإعدادية</option>
                <option value="secondary">المرحلة الثانوية</option>
              </select>
              <SelectChevron />
            </div>

            <div className="relative flex h-[44px] items-center rounded-[14px] border border-[#112D4E]/6 bg-[#F4F6FA] md:col-span-2">
              <select
                name="language"
                aria-label="اختر لغة التدريس"
                className="h-full w-full cursor-pointer appearance-none border-0 bg-transparent pr-3.5 pl-8 text-[13.5px] font-semibold text-[#112D4E] focus:ring-0"
              >
                <option value="">لغة التدريس: الكل</option>
                <option value="ar">اللغة العربية</option>
                <option value="en">اللغة الإنجليزية</option>
              </select>
              <SelectChevron />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#112D4E] px-5 text-[14px] font-bold text-white transition-colors duration-150 hover:bg-[#3F72AF]"
              >
                <svg
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <span>بحث</span>
              </button>
            </div>
          </form>

          {/* 3 Approved Teacher Cards */}
          {loadingTeachers ? (
            <div className="mt-6 grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="flex h-[360px] animate-pulse flex-col justify-between overflow-hidden rounded-[22px] border border-[#D5DCE6] bg-white"
                >
                  <div className="aspect-[4/3] w-full bg-[#EEF3FA]" />
                  <div className="space-y-3 p-[22px]">
                    <div className="h-5 w-2/3 rounded-full bg-[#EEF3FA]" />
                    <div className="h-4 w-1/2 rounded-full bg-[#F4F6FA]" />
                    <div className="h-[44px] w-full rounded-full bg-[#F4F6FA]" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredTeachers.length === 0 ? (
            <div className="mt-6 rounded-[22px] border border-[#D5DCE6] bg-white p-8 text-center shadow-[0_14px_34px_rgba(17,45,78,0.05)]">
              <p className="text-[16px] font-bold text-[#112D4E]">
                لا يوجد مدرسون معتمدون متاحون حالياً
              </p>
              <p className="mt-1.5 text-[13.5px] text-[#4B607F]">
                يتم مراجعة واعتماد المدرسين الجدد بشكل مستمر.
              </p>
              <Link
                href="/teachers"
                className="mt-4 inline-flex h-[42px] items-center justify-center rounded-full border border-[#DBE2EF] bg-[#F4F6FA] px-6 text-[13.5px] font-semibold text-[#112D4E] transition-colors hover:border-[#3F72AF] hover:bg-[#3F72AF] hover:text-white"
              >
                الانتقال إلى دليل المدرسين
              </Link>
            </div>
          ) : (
            <ScrollRevealStagger className="mt-6 grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
              {featuredTeachers.map((teacher) => {
                const visual = getTeacherDefaultVisual(teacher);
                const subjectsText =
                  teacher.subjects?.map((s) => s.name_ar || s.name_en).join("، ") ||
                  teacher.specialty ||
                  "مدرس معتمد";
                const curriculaText = teacher.curricula
                  ?.map((c) => c.name_ar || c.name_en)
                  .join("، ");
                const subtitle = curriculaText
                  ? `${subjectsText} · ${curriculaText}`
                  : subjectsText;
                const profileHref = `/teachers/${encodeURIComponent(
                  teacher.teacher_code || teacher.id
                )}`;

                return (
                  <ScrollRevealItem key={teacher.id} className="h-full">
                    <article className="flex h-full flex-col justify-between overflow-hidden rounded-[22px] border border-[#D5DCE6] bg-white shadow-[0_14px_34px_rgba(17,45,78,0.05)]">
                      <div
                        className="relative flex aspect-[4/3] w-full items-end justify-center overflow-hidden pt-4"
                        style={{ background: visual.avatarGradient }}
                      >
                        <img
                          src={visual.avatarSrc}
                          alt={teacher.name}
                          onError={(e) => {
                            e.currentTarget.src = "/images/agent_register_cutout.png";
                          }}
                          className="h-full w-auto object-contain object-bottom mix-blend-multiply"
                        />
                        {teacher.intro_video?.url ? (
                          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#112D4E]/90 px-2.5 py-1 text-white">
                            <svg
                              className="h-[10px] w-[10px] shrink-0 text-[#E8C86A]"
                              viewBox="0 0 12 12"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <polygon points="3,2 10,6 3,10" />
                            </svg>
                            <span className="text-[12px] font-semibold">
                              فيديو تعريفي
                            </span>
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-[22px]">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <h3 className="text-[18px] font-bold text-[#112D4E]">
                                {teacher.name}
                              </h3>
                              <span
                                className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#3F72AF]"
                                title="مدرس معتمد"
                              >
                                <svg
                                  aria-hidden="true"
                                  className="h-3 w-3 text-white"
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
                            {typeof teacher.years_of_experience === "number" &&
                            teacher.years_of_experience > 0 ? (
                              <span className="shrink-0 rounded-full bg-[#F4F6FA] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#4B607F]">
                                خبرة {teacher.years_of_experience} سنوات
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 line-clamp-2 text-[13.5px] text-[#4B607F]">
                            {subtitle}
                          </p>
                        </div>

                        <Link
                          href={profileHref}
                          className="mt-[18px] inline-flex h-[44px] w-full items-center justify-center gap-1 rounded-full border border-[#DBE2EF] bg-[#F4F6FA] text-[14px] font-semibold text-[#112D4E] transition-colors duration-150 hover:border-[#3F72AF] hover:bg-[#3F72AF] hover:text-white"
                        >
                          <span>عرض الملف</span>
                          <span aria-hidden="true">←</span>
                        </Link>
                      </div>
                    </article>
                  </ScrollRevealItem>
                );
              })}
            </ScrollRevealStagger>
          )}

          {/* Peek & Fade Second Row + Floating Load More Pill */}
          <div className="relative mt-6">
            {peekTeachers.length > 0 ? (
              <>
                <div
                  className="pointer-events-none grid h-[156px] select-none grid-cols-1 gap-6 overflow-hidden md:grid-cols-3"
                  aria-hidden="true"
                >
                  {peekTeachers.map((peek) => {
                    const peekVisual = getTeacherDefaultVisual(peek);
                    return (
                      <article
                        key={peek.id}
                        className="h-[360px] overflow-hidden rounded-[22px] border border-[#D5DCE6] bg-white"
                      >
                        <div
                          className="relative flex aspect-[4/3] w-full items-end justify-center overflow-hidden pt-4"
                          style={{ background: peekVisual.avatarGradient }}
                        >
                          <img
                            src={peekVisual.avatarSrc}
                            alt=""
                            className="h-full w-auto object-contain object-bottom mix-blend-multiply"
                          />
                        </div>
                      </article>
                    );
                  })}
                </div>

                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, #F9F7F7 0%, rgba(249, 247, 247, 0.88) 46%, rgba(249, 247, 247, 0) 100%)",
                  }}
                  aria-hidden="true"
                />
              </>
            ) : null}

            <div
              className={`relative z-10 flex flex-col items-center ${
                peekTeachers.length > 0 ? "-mt-12" : "mt-6"
              }`}
            >
              <Link
                href="/teachers"
                className="inline-flex h-[50px] items-center gap-[10px] rounded-full border border-[#D5DCE6] bg-white px-6 shadow-[0_14px_36px_rgba(17,45,78,0.09)] transition-colors duration-150 hover:border-[#3F72AF]"
              >
                <span className="text-[14.5px] font-bold text-[#112D4E]">
                  {totalCount > featuredTeachers.length
                    ? "إظهار المزيد من المدرسين"
                    : "تصفح دليل المدرسين الكامل"}
                </span>
                {totalCount > featuredTeachers.length ? (
                  <span
                    className="rounded-full bg-[#DBE2EF] px-2 py-0.5 text-[12px] font-semibold text-[#112D4E] tabular-nums"
                    dir="ltr"
                  >
                    +{totalCount}
                  </span>
                ) : null}
                <svg
                  className="h-[17px] w-[17px] shrink-0 text-[#3F72AF]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </Link>
              {totalCount > 0 ? (
                <p className="mt-3 text-center text-[12.5px] text-[#4B607F]">
                  عرض {featuredTeachers.length} من أصل {totalCount} مدرس معتمد
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
