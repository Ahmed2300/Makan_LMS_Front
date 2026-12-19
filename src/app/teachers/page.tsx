"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { MakanLogo } from "@/components/landing/MakanLogo";
import { FooterSection } from "@/components/landing/FooterSection";
import { VideoThumbnailImg } from "@/components/shared/VideoThumbnailImg";
import { TeacherVideoModal } from "@/components/teacher/TeacherVideoModal";
import { getAccessToken, setTokens } from "@/lib/api/client";
import { getMe } from "@/lib/api/auth";
import {
  getCurricula,
  getDirectoryTeachers,
  getSubjects,
} from "@/lib/api/teachers";
import type {
  CurriculumLookup,
  SubjectLookup,
  TeacherProfile,
} from "@/lib/api/types";
import { getTeacherDefaultVisual } from "@/lib/teacherVisuals";

interface DirectoryTeacher {
  id: string;
  code: string;
  name: string;
  shortName: string;
  subject: string;
  curriculum: string;
  stage: string;
  language: string;
  subtitleLine: string;
  previewSubjectLine: string;
  bio: string;
  rating: string;
  reviewsCount: number;
  experience: string;
  duration: string;
  imageSrc: string;
  gradient: string;
  ctaMessageLabel: string;
  priceText?: string | null;
  introVideoUrl?: string | null;
  isAssignedTeacher?: boolean;
}

function mapTeacherToDirectory(t: TeacherProfile): DirectoryTeacher {
  const visual = getTeacherDefaultVisual(t);
  const subjectsText =
    t.subjects && t.subjects.length > 0
      ? t.subjects.map((s) => s.name_ar).join(" · ")
      : t.specialty || "مدرس معتمد";
  const curriculaText =
    t.curricula && t.curricula.length > 0
      ? t.curricula.map((c) => c.name_ar).join(" · ")
      : "المنهج المصري والخليجي";
  const stagesText =
    t.stages && t.stages.length > 0 ? t.stages.join(" · ") : "جميع المراحل";
  const firstPricing = t.pricing?.[0];
  const priceText = firstPricing
    ? `${firstPricing.price_per_session} ${firstPricing.currency} / حصة`
    : t.price_per_session != null
      ? `${t.price_per_session} ج.م / حصة`
      : null;

  return {
    id: t.id,
    code: t.teacher_code || t.id,
    name: t.name,
    shortName: t.name.split(/\s+/).slice(0, 2).join(" "),
    subject: t.subjects?.[0]?.name_ar || t.specialty || "عام",
    curriculum: curriculaText,
    stage: stagesText,
    language: t.teaching_languages?.[0] || "اللغة العربية",
    subtitleLine: `${subjectsText} · ${curriculaText}`,
    previewSubjectLine: `${subjectsText} · ${curriculaText}`,
    bio: t.bio || "مدرس معتمد في منصة مكان التعليمية.",
    rating: "4.9",
    reviewsCount: 0,
    experience: t.years_of_experience
      ? `خبرة ${t.years_of_experience} سنوات`
      : "مدرس معتمد",
    duration: t.intro_video?.url ? "فيديو تعريفي" : "—",
    imageSrc: visual.avatarSrc,
    gradient: visual.avatarGradient,
    ctaMessageLabel:
      t.gender === "female" ? "إرسال رسالة للمعلمة" : "إرسال رسالة للمعلم",
    priceText,
    introVideoUrl: t.intro_video?.url ?? null,
    isAssignedTeacher: Boolean(t.is_assigned_teacher),
  };
}

export default function TeachersDirectoryPage() {
  const [teachersList, setTeachersList] = useState<DirectoryTeacher[]>([]);
  const [subjectOptions, setSubjectOptions] = useState<SubjectLookup[]>([]);
  const [curriculumOptions, setCurriculumOptions] = useState<CurriculumLookup[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [subjectFilter, setSubjectFilter] = useState("الكل");
  const [curriculumFilter, setCurriculumFilter] = useState("الكل");
  const [stageFilter, setStageFilter] = useState("الكل");
  const [languageFilter, setLanguageFilter] = useState("الكل");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("top_rated");
  const [showAll, setShowAll] = useState(false);

  const [activeTeacherId, setActiveTeacherId] = useState<string>("");
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [previewOffsetY, setPreviewOffsetY] = useState(0);

  const listRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      getMe()
        .then(() => setIsAuthenticated(true))
        .catch(() => {
          setIsAuthenticated(false);
        });
    } else {
      setIsAuthenticated(false);
    }

    getSubjects()
      .then((res) => setSubjectOptions(Array.isArray(res) ? res : []))
      .catch(() => {});
    getCurricula()
      .then((res) => setCurriculumOptions(Array.isArray(res) ? res : []))
      .catch(() => {});

    getDirectoryTeachers()
      .then((res) => {
        const items = res.items ?? [];
        if (items.some((t) => t.price_hidden_for_visitor)) {
          setIsAuthenticated(false);
        }
        const mapped = items.map(mapTeacherToDirectory);
        setTeachersList(mapped);
        if (mapped[0]) {
          setActiveTeacherId(mapped[0].id);
        }
      })
      .catch(() => setTeachersList([]))
      .finally(() => setLoading(false));
  }, []);

  const filteredTeachers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = teachersList.filter((t) => {
      if (q) {
        const haystack = `${t.name} ${t.subject} ${t.subtitleLine} ${t.bio}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (subjectFilter !== "الكل" && !t.subtitleLine.includes(subjectFilter)) {
        return false;
      }
      if (
        curriculumFilter !== "الكل" &&
        !t.curriculum.includes(curriculumFilter)
      ) {
        return false;
      }
      if (
        stageFilter !== "الكل" &&
        t.stage !== "جميع المراحل" &&
        !t.stage.includes(stageFilter.replace("المرحلة ", ""))
      ) {
        return false;
      }
      if (languageFilter !== "الكل" && t.language !== languageFilter) {
        return false;
      }
      return true;
    });

    if (sortBy === "top_rated") {
      return [...list].sort(
        (a, b) =>
          parseFloat(b.rating) - parseFloat(a.rating) ||
          b.reviewsCount - a.reviewsCount,
      );
    }
    return list;
  }, [
    teachersList,
    searchQuery,
    subjectFilter,
    curriculumFilter,
    stageFilter,
    languageFilter,
    sortBy,
  ]);

  const activeTeacher = useMemo(
    () =>
      filteredTeachers.find((t) => t.id === activeTeacherId) ??
      filteredTeachers[0] ??
      null,
    [filteredTeachers, activeTeacherId],
  );

  const visibleTeachers = showAll
    ? filteredTeachers
    : filteredTeachers.slice(0, 4);

  useEffect(() => {
    function updatePreviewPosition() {
      if (!activeTeacher) return;
      const cardEl = cardRefs.current[activeTeacher.id];
      const listEl = listRef.current;
      const previewEl = previewRef.current;
      if (!cardEl || !listEl || !previewEl) return;

      const maxOffset = Math.max(0, listEl.offsetHeight - previewEl.offsetHeight);
      const nextOffset = Math.min(cardEl.offsetTop, maxOffset);
      setPreviewOffsetY(nextOffset);
    }

    updatePreviewPosition();
    window.addEventListener("resize", updatePreviewPosition);
    return () => window.removeEventListener("resize", updatePreviewPosition);
  }, [activeTeacher, visibleTeachers.length]);

  useEffect(() => {
    let rafId = 0;

    function syncActiveCardWithScroll() {
      const targetY = window.innerHeight * 0.35;

      let closestId: string | null = null;
      let closestDist = Infinity;

      for (const teacher of visibleTeachers) {
        const el = cardRefs.current[teacher.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
        const cardCenter = rect.top + rect.height / 2;
        const dist = Math.abs(cardCenter - targetY);
        if (dist < closestDist) {
          closestDist = dist;
          closestId = teacher.id;
        }
      }

      if (closestId) {
        setActiveTeacherId((prev) => {
          if (prev !== closestId) {
            setIsPlayingPreview(false);
            return closestId;
          }
          return prev;
        });
      }
    }

    function onScroll() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncActiveCardWithScroll);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [visibleTeachers]);

  function selectTeacher(id: string) {
    setActiveTeacherId(id);
    setIsPlayingPreview(false);
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#F9F7F7] text-[#112D4E]">
      {/* Subtle Top Grid Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[560px]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(63, 114, 175, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(63, 114, 175, 0.06) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)",
        }}
      />

      {/* Floating Capsule Header */}
      <header className="relative z-10 w-full">
        <div className="mx-auto flex h-[84px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3F72AF]"
            aria-label="منصة مكان"
          >
            <MakanLogo size="md" />
          </Link>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden h-[50px] items-center gap-6 rounded-full border border-[#112D4E]/[0.06] bg-white px-5 py-2 shadow-[0_10px_28px_rgba(17,45,78,0.05)] lg:inline-flex"
          >
            <Link
              href="/teachers"
              className="whitespace-nowrap rounded-full bg-[#EBF3FA] px-3.5 py-1 text-[14px] font-bold text-[#112D4E]"
            >
              دليل المدرسين
            </Link>
            <Link
              href="/#games"
              className="whitespace-nowrap text-[14px] font-semibold text-[#52657A] transition-colors hover:text-[#112D4E]"
            >
              الألعاب
            </Link>
            <Link
              href="/#features"
              className="whitespace-nowrap text-[14px] font-semibold text-[#52657A] transition-colors hover:text-[#112D4E]"
            >
              المساعد الذكي
            </Link>
            <Link
              href="/#achievements"
              className="whitespace-nowrap text-[14px] font-semibold text-[#52657A] transition-colors hover:text-[#112D4E]"
            >
              إنجازاتنا
            </Link>
          </nav>

          <div className="inline-flex h-[50px] shrink-0 items-center rounded-full border border-[#112D4E]/[0.06] bg-white p-[5px] shadow-[0_8px_24px_rgba(17,45,78,0.05)]">
            {isAuthenticated ? (
              <>
                <Link
                  href="/notifications"
                  className="inline-flex h-[40px] items-center justify-center px-4 text-[14px] font-semibold whitespace-nowrap text-[#112D4E] transition-colors hover:text-[#3F72AF]"
                >
                  الإشعارات
                </Link>
                <Link
                  href="/"
                  className="inline-flex h-[40px] items-center justify-center rounded-full bg-[#3F72AF] px-5 text-[14px] font-bold whitespace-nowrap text-white transition-colors hover:bg-[#112D4E]"
                >
                  الرئيسية
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-[40px] items-center justify-center px-4 text-[14px] font-semibold whitespace-nowrap text-[#112D4E] transition-colors hover:text-[#3F72AF]"
                >
                  تسجيل الدخول
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-[40px] items-center justify-center rounded-full bg-[#3F72AF] px-5 text-[14px] font-bold whitespace-nowrap text-white transition-colors hover:bg-[#112D4E]"
                >
                  إنشاء حساب
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1200px] px-5 py-8 sm:px-8">
        {/* Breadcrumb & Title */}
        <div className="mb-6">
          <p className="mb-2 text-[12px] font-semibold text-[#4B607F]">
            <Link href="/" className="hover:text-[#112D4E]">
              الرئيسية
            </Link>
            <span className="mx-1.5">/</span>
            <span className="text-[#112D4E]">دليل المدرسين</span>
          </p>
          <h1 className="mb-1.5 text-[28px] font-bold leading-tight text-[#112D4E] sm:text-[32px]">
            تصفّح دليل المدرسين المعتمدين
          </h1>
          <p className="text-[14px] text-[#4B607F]">
            اختر المادة والمنهج وشاهد الفيديو التعريفي لكل مدرس.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="mb-4 grid grid-cols-1 items-center gap-2.5 rounded-[20px] border border-[#E2E7F0] bg-white p-2.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative flex items-center rounded-xl border border-[#E2E7F0] bg-[#F4F6FA] sm:col-span-2 lg:col-span-3">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute right-3 h-4 w-4 text-[#4B607F]"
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
              aria-label="ابحث عن مدرس أو مادة"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالاسم أو المادة..."
              className="w-full border-0 bg-transparent py-2.5 pr-9 pl-3 text-[13px] font-medium text-[#112D4E] placeholder:text-[#64748B] focus:outline-none"
            />
          </div>

          <div className="relative flex items-center rounded-xl border border-[#E2E7F0] bg-[#F4F6FA] lg:col-span-2">
            <select
              aria-label="المادة"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full appearance-none border-0 bg-transparent py-2.5 pr-3.5 pl-8 text-[13px] font-semibold text-[#112D4E] focus:outline-none"
            >
              <option value="الكل">المادة: الكل</option>
              {subjectOptions.length > 0 ? (
                subjectOptions.map((s) => (
                  <option key={s.id} value={s.name_ar}>
                    {s.name_ar}
                  </option>
                ))
              ) : (
                <>
                  <option value="الرياضيات">الرياضيات</option>
                  <option value="اللغة العربية">اللغة العربية</option>
                  <option value="اللغة الإنجليزية">اللغة الإنجليزية</option>
                  <option value="الفيزياء">الفيزياء</option>
                  <option value="الكيمياء">الكيمياء</option>
                </>
              )}
            </select>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-3 h-4 w-4 text-[#4B607F]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>

          <div className="relative flex items-center rounded-xl border border-[#E2E7F0] bg-[#F4F6FA] lg:col-span-2">
            <select
              aria-label="المنهج"
              value={curriculumFilter}
              onChange={(e) => setCurriculumFilter(e.target.value)}
              className="w-full appearance-none border-0 bg-transparent py-2.5 pr-3.5 pl-8 text-[13px] font-semibold text-[#112D4E] focus:outline-none"
            >
              <option value="الكل">المنهج: الكل</option>
              {curriculumOptions.length > 0 ? (
                curriculumOptions.map((c) => (
                  <option key={c.id} value={c.name_ar}>
                    {c.name_ar}
                  </option>
                ))
              ) : (
                <>
                  <option value="المنهج المصري">المنهج المصري</option>
                  <option value="IGCSE البريطاني">IGCSE البريطاني</option>
                  <option value="الدبلومة الأمريكية">الدبلومة الأمريكية</option>
                  <option value="المنهج السعودي">المنهج السعودي</option>
                </>
              )}
            </select>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-3 h-4 w-4 text-[#4B607F]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>

          <div className="relative flex items-center rounded-xl border border-[#E2E7F0] bg-[#F4F6FA] lg:col-span-2">
            <select
              aria-label="المرحلة"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="w-full appearance-none border-0 bg-transparent py-2.5 pr-3.5 pl-8 text-[13px] font-semibold text-[#112D4E] focus:outline-none"
            >
              <option value="الكل">المرحلة: الكل</option>
              <option value="المرحلة الابتدائية">المرحلة الابتدائية</option>
              <option value="المرحلة الإعدادية">المرحلة الإعدادية</option>
              <option value="المرحلة الثانوية">المرحلة الثانوية</option>
            </select>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-3 h-4 w-4 text-[#4B607F]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>

          <div className="relative flex items-center rounded-xl border border-[#E2E7F0] bg-[#F4F6FA] lg:col-span-2">
            <select
              aria-label="لغة التدريس"
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="w-full appearance-none border-0 bg-transparent py-2.5 pr-3.5 pl-8 text-[13px] font-semibold text-[#112D4E] focus:outline-none"
            >
              <option value="الكل">لغة التدريس: الكل</option>
              <option value="اللغة العربية">اللغة العربية</option>
              <option value="اللغة الإنجليزية">اللغة الإنجليزية</option>
            </select>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-3 h-4 w-4 text-[#4B607F]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSubjectFilter("الكل");
                setCurriculumFilter("الكل");
                setStageFilter("الكل");
                setLanguageFilter("الكل");
                setSortBy("top_rated");
              }}
              title="إعادة ضبط الفلاتر"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#112D4E] px-3 py-2.5 text-[12.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#3F72AF]"
            >
              <span>ضبط</span>
            </button>
          </div>
        </div>

        {/* Results Count & Sort */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <span className="text-[14px] text-[#112D4E]">
            عرض {visibleTeachers.length} من أصل {filteredTeachers.length} مدرساً
          </span>

          <div className="relative inline-flex items-center rounded-full border border-[#E2E7F0] bg-white">
            <select
              aria-label="الترتيب"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none border-0 bg-transparent py-1.5 pr-4 pl-8 text-[12px] font-semibold text-[#112D4E] focus:outline-none"
            >
              <option value="top_rated">الترتيب: الأعلى تقييماً</option>
              <option value="newest">الأحدث</option>
            </select>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#4B607F]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
        </div>

        {/* Login Notice Banner (DR-15 for guests) */}
        {!isAuthenticated && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-[#E2E7F0] bg-white px-5 py-3.5">
            <div className="flex items-center gap-2.5 text-[#4B607F]">
              <svg
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-[#3F72AF]"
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
              <span className="text-[14px] text-[#4B607F]">
                سجّل دخولك لعرض أسعار الحصص المعتمدة
              </span>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#3F72AF] hover:text-[#112D4E]"
            >
              <span>تسجيل الدخول</span>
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
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
            </Link>
          </div>
        )}

        {/* Preply-Style Split-View: 68% Scrollable Cards (Right) + 32% Sticky Video Preview (Left) */}
        <div className="mb-10 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,68fr)_minmax(0,32fr)]">
          {/* RIGHT COLUMN (68%) */}
          <div ref={listRef} className="relative flex flex-col gap-4">
            {visibleTeachers.map((teacher) => {
              const isSelected = activeTeacher?.id === teacher.id;

              return (
                <article
                  key={teacher.id}
                  ref={(el) => {
                    cardRefs.current[teacher.id] = el;
                  }}
                  tabIndex={0}
                  onMouseEnter={() => selectTeacher(teacher.id)}
                  onFocus={() => selectTeacher(teacher.id)}
                  onClick={() => selectTeacher(teacher.id)}
                  className={
                    isSelected
                      ? "flex cursor-pointer flex-col items-stretch gap-5 rounded-[24px] border-[1.5px] border-[#3F72AF] bg-white p-5 shadow-[0_12px_32px_rgba(17,45,78,0.08)] transition-all duration-200 sm:flex-row"
                      : "flex cursor-pointer flex-col items-stretch gap-5 rounded-[24px] border border-[#E8EDF4] bg-white p-5 shadow-[0_4px_20px_rgba(17,45,78,0.04)] transition-all duration-200 hover:border-[#3F72AF]/50 sm:flex-row"
                  }
                >
                  {/* Portrait */}
                  <div
                    className="relative h-[118px] w-[118px] shrink-0 self-center overflow-hidden rounded-[18px] sm:self-start"
                    style={{ background: teacher.gradient }}
                  >
                    <img
                      src={teacher.imageSrc}
                      alt={teacher.name}
                      onError={(e) => {
                        e.currentTarget.src = "/images/agent_register_cutout.png";
                      }}
                      className="block h-full w-full object-cover object-[50%_15%]"
                    />
                  </div>

                  {/* Center Info */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                    <div>
                      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/teachers/${encodeURIComponent(teacher.code)}`}
                            onClick={(e) => e.stopPropagation()}
                            className="text-[18px] font-bold leading-snug text-[#112D4E] hover:text-[#3F72AF]"
                          >
                            {teacher.name}
                          </Link>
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
                          {teacher.isAssignedTeacher && (
                            <span className="inline-flex items-center rounded-full bg-[#EAF7F0] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
                              مدرّس مرتبط بحسابك
                            </span>
                          )}
                        </div>

                        <div
                          className="inline-flex shrink-0 items-center gap-1"
                          dir="ltr"
                        >
                          <svg
                            aria-hidden="true"
                            className="h-[15px] w-[15px] text-[#E8C86A]"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M12 2l2.92 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.08-1.01L12 2z" />
                          </svg>
                          <span className="text-[14px] font-bold tabular-nums text-[#112D4E]">
                            {teacher.rating}
                          </span>
                          <span className="text-[12px] tabular-nums text-[#8A9BB0]">
                            ({teacher.reviewsCount})
                          </span>
                        </div>
                      </div>

                      <p className="mb-1.5 text-[13.5px] font-semibold text-[#3F72AF]">
                        {teacher.subtitleLine}
                      </p>
                      <p className="line-clamp-2 text-[13.5px] leading-relaxed text-[#5A6B82]">
                        {teacher.bio}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[12px] text-[#5A6B82]">
                      <span className="inline-flex items-center gap-1.5">
                        <svg
                          aria-hidden="true"
                          className="h-3.5 w-3.5 text-[#3F72AF]"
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
                        <span>{teacher.experience}</span>
                      </span>
                      <span className="text-[#DBE2EF]">•</span>
                      <span className="inline-flex items-center gap-1.5">
                        <svg
                          aria-hidden="true"
                          className="h-3.5 w-3.5 text-[#3F72AF]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polygon points="23 7 16 12 23 17 23 7" />
                          <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                        </svg>
                        <span className="tabular-nums">
                          {teacher.duration === "فيديو تعريفي"
                            ? "فيديو تعريفي"
                            : "ملف تعريفي"}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Left Action Column */}
                  <div className="flex w-full shrink-0 flex-col justify-between gap-2 sm:w-[172px] sm:border-r sm:border-[#EDF1F7] sm:pr-4">
                    {isAuthenticated && teacher.priceText ? (
                      <div className="flex items-center justify-center rounded-full border border-[#DBE2EF] bg-[#EEF3F9] px-3 py-1.5 text-[12px] font-bold tabular-nums text-[#112D4E]">
                        {teacher.priceText}
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-1.5 rounded-full border border-[#E2E7F0] bg-[#F4F6FA] px-3 py-1.5 text-[11.5px] font-semibold text-[#5A6B82]">
                        <svg
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-[#3F72AF]"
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
                        <span>
                          {isAuthenticated ? "السعر قيد التحديث" : "سجّل دخولك لعرض السعر"}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-col gap-2">
                      <Link
                        href={`/teachers/${encodeURIComponent(teacher.code)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex h-[38px] w-full items-center justify-center rounded-full bg-[#112D4E] text-[12.5px] font-bold text-white transition-colors hover:bg-[#3F72AF]"
                      >
                        عرض الملف الشخصي
                      </Link>
                      <Link
                        href={
                          isAuthenticated
                            ? `/parent/messages?teacher=${encodeURIComponent(teacher.id)}`
                            : "/login"
                        }
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex h-[36px] w-full items-center justify-center rounded-full border border-[#DBE2EF] bg-[#F4F6FA] text-[12.5px] font-semibold text-[#112D4E] transition-colors hover:bg-[#EBF3FA]"
                      >
                        إرسال رسالة
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}

            {!loading && filteredTeachers.length === 0 && (
              <div className="rounded-[24px] border border-[#E8EDF4] bg-white p-10 text-center">
                <p className="text-[15px] font-bold text-[#112D4E]">
                  لا يوجد مدرسون مطابقون للفلاتر المختارة
                </p>
                <p className="mt-1 text-[13px] text-[#5A6B82]">
                  جرّب تغيير المادة أو المنهج أو إعادة ضبط البحث.
                </p>
              </div>
            )}

            {!showAll && filteredTeachers.length > 4 && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="inline-flex h-[46px] cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#E2E8F0] bg-white px-6 text-[13px] font-semibold text-[#112D4E] shadow-[0_8px_24px_rgba(17,45,78,0.08)] transition-colors hover:bg-[#F4F8FD]"
                >
                  <span>إظهار المزيد من المدرسين</span>
                  <span className="rounded-full bg-[#EBF3FA] px-2 py-0.5 text-[12px] font-semibold tabular-nums text-[#112D4E]">
                    +{filteredTeachers.length - 4}
                  </span>
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4 text-[#5A6B82]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          {/* LEFT COLUMN (32%): Gliding Preply-Style Live Video Preview Card */}
          <div className="relative">
            {activeTeacher && (
              <aside
                ref={previewRef}
                style={{ transform: `translateY(${previewOffsetY}px)` }}
                className="rounded-[24px] border border-[#E8EDF4] bg-white p-[18px] shadow-[0_8px_28px_rgba(17,45,78,0.06)] transition-transform duration-300 ease-out will-change-transform"
              >
                <div
                  onClick={() => setIsPlayingPreview((v) => !v)}
                  className="group relative mb-4 aspect-video w-full cursor-pointer overflow-hidden rounded-[16px]"
                  style={{ background: activeTeacher.gradient }}
                >
                  <VideoThumbnailImg
                    videoUrl={activeTeacher.introVideoUrl}
                    fallbackSrc={activeTeacher.imageSrc}
                    alt={`فيديو تعريفي — ${activeTeacher.name}`}
                    className="block h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  />

                  <button
                    type="button"
                    aria-label="تشغيل الفيديو التعريفي"
                    className="absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#112D4E] shadow-lg transition-transform duration-200 group-hover:scale-105"
                  >
                    <svg
                      aria-hidden="true"
                      className="h-5 w-5 translate-x-[1px] fill-current"
                      viewBox="0 0 24 24"
                    >
                      <polygon points="6 4 20 12 6 20 6 4" />
                    </svg>
                  </button>
                  <span
                    className="absolute bottom-2.5 left-2.5 rounded-full bg-[#112D4E]/80 px-2.5 py-1 text-[12px] font-bold tabular-nums text-white backdrop-blur-sm"
                    dir="ltr"
                  >
                    ▶ {activeTeacher.duration}
                  </span>
                </div>

                <h3 className="mb-1 text-[16px] font-bold text-[#112D4E]">
                  فيديو تعريفي · {activeTeacher.name}
                </h3>
                <p className="mb-4 text-[13px] text-[#5A6B82]">
                  {activeTeacher.previewSubjectLine}
                </p>

                <div className="flex flex-col gap-2.5">
                  <Link
                    href={`/teachers/${encodeURIComponent(activeTeacher.code)}`}
                    className="inline-flex h-[44px] w-full items-center justify-center rounded-full bg-[#3F72AF] text-[14px] font-bold text-white transition-colors hover:bg-[#112D4E]"
                  >
                    عرض ملف {activeTeacher.shortName} الكامل ←
                  </Link>
                  <Link
                    href={
                      isAuthenticated
                        ? `/parent/messages?teacher=${encodeURIComponent(activeTeacher.id)}`
                        : "/login"
                    }
                    className="inline-flex h-[42px] w-full items-center justify-center rounded-full bg-[#EBF3FA] text-[13.5px] font-semibold text-[#112D4E] transition-colors hover:bg-[#DBE2EF]"
                  >
                    {activeTeacher.ctaMessageLabel}
                  </Link>
                </div>
              </aside>
            )}
          </div>
        </div>
      </main>

      <FooterSection />

      {activeTeacher && (
        <TeacherVideoModal
          isOpen={isPlayingPreview}
          onClose={() => setIsPlayingPreview(false)}
          teacherName={activeTeacher.name}
          subjectLine={activeTeacher.previewSubjectLine}
          duration={activeTeacher.duration}
          posterSrc={activeTeacher.imageSrc}
          posterGradient={activeTeacher.gradient}
          videoUrl={activeTeacher.introVideoUrl}
        />
      )}
    </div>
  );
}
