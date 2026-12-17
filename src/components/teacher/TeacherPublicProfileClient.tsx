"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MakanLogo } from "@/components/landing/MakanLogo";
import { FooterSection } from "@/components/landing/FooterSection";
import { VideoThumbnailImg } from "@/components/shared/VideoThumbnailImg";
import { TeacherVideoModal } from "@/components/teacher/TeacherVideoModal";
import { getAccessToken, setTokens } from "@/lib/api/client";
import { getMe } from "@/lib/api/auth";

export interface TeacherPackageOption {
  id: string;
  title: string;
  perLessonText: string;
  totalPriceText: string;
}

export interface TeacherPublicData {
  id: string;
  code: string;
  name: string;
  roleSubtitle: string;
  avatarSrc: string;
  avatarGradient: string;
  coverUrl?: string | null;
  coverGradient: string;
  curriculaChip: string;
  stagesChip: string;
  languageChip: string;
  videoDuration: string;
  videoUrl?: string | null;
  bio: string;
  subjectsTile: string;
  curriculaTile: string;
  stagesTile: string;
  teachingPoints: {
    title: string;
    description: string;
    icon: "screen" | "file" | "shield";
  }[];
  packages: TeacherPackageOption[];
}

function TeachingIcon({ icon }: { icon: "screen" | "file" | "shield" }) {
  switch (icon) {
    case "screen":
      return (
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="20" height="14" x="2" y="3" rx="2" />
          <line x1="8" x2="16" y1="21" y2="21" />
          <line x1="12" x2="12" y1="17" y2="21" />
        </svg>
      );
    case "file":
      return (
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" x2="16" y1="13" y2="13" />
          <line x1="8" x2="16" y1="17" y2="17" />
        </svg>
      );
    case "shield":
      return (
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
  }
}

export function TeacherPublicProfileClient({
  teacher,
  priceHidden = false,
}: {
  teacher: TeacherPublicData;
  priceHidden?: boolean;
}) {
  const [viewMode, setViewMode] = useState<"visitor" | "logged_in">(
    priceHidden ? "visitor" : "logged_in",
  );

  useEffect(() => {
    if (priceHidden || !getAccessToken()) {
      setViewMode("visitor");
      return;
    }
    getMe()
      .then(() => setViewMode("logged_in"))
      .catch(() => {
        setViewMode("visitor");
      });
  }, [priceHidden]);
  const [selectedPackageId, setSelectedPackageId] = useState(
    teacher.packages[0]?.id ?? "",
  );
  const [copied, setCopied] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  function handleShare() {
    const shareUrl =
      typeof window !== "undefined"
        ? window.location.href
        : `https://makanedu.com/teachers/${teacher.id}`;
    const markCopied = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    };
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).then(markCopied).catch(markCopied);
    } else {
      markCopied();
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#F9F7F7] text-[#112D4E]">
      {/* Subtle Top Grid Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[620px]"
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
            className="hidden h-[50px] items-center gap-6 rounded-full border border-[#112D4E]/[0.06] bg-white px-5 py-2 shadow-[0_10px_28px_rgba(17,45,78,0.05)] md:inline-flex"
          >
            <Link
              href="/#directory"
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
            {viewMode === "logged_in" ? (
              <>
                <Link
                  href="/notifications"
                  className="inline-flex h-[40px] items-center justify-center px-4 text-[14px] font-semibold whitespace-nowrap text-[#112D4E] transition-colors hover:text-[#3F72AF]"
                >
                  الإشعارات
                </Link>
                <Link
                  href="/teachers"
                  className="inline-flex h-[40px] items-center justify-center rounded-full bg-[#3F72AF] px-5 text-[14px] font-bold whitespace-nowrap text-white transition-colors hover:bg-[#112D4E]"
                >
                  دليل المدرسين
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

      <main className="relative z-10 mx-auto max-w-[1200px] px-5 py-7 sm:px-8">
        {/* Breadcrumb + UI State Preview Switch */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="مسار التنقل">
            <p className="text-[13px] font-medium text-[#4B607F]">
              <Link href="/" className="hover:text-[#112D4E]">
                الرئيسية
              </Link>
              <span className="mx-1.5">/</span>
              <Link href="/teachers" className="hover:text-[#112D4E]">
                دليل المدرسين
              </Link>
              <span className="mx-1.5">/</span>
              <span className="font-semibold text-[#112D4E]">{teacher.name}</span>
            </p>
          </nav>
        </div>

        {/* Editorial Profile Hero Card */}
        <section
          aria-label="بطاقة تعريف المعلم"
          className="mb-6 overflow-hidden rounded-[28px] border border-[#112D4E]/[0.06] bg-white shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
        >
          {/* Editorial Cover Banner */}
          <div
            className="relative h-[148px] w-full overflow-hidden"
            style={{
              background: teacher.coverUrl ? "#EBF3FA" : teacher.coverGradient,
            }}
          >
            {teacher.coverUrl ? (
              <img
                src={teacher.coverUrl}
                alt={`غلاف ${teacher.name}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 h-full w-auto text-[#112D4E] opacity-[0.08]"
                viewBox="0 0 360 148"
                fill="none"
              >
                <path
                  d="M-20 132 C 40 90, 95 72, 165 82 C 215 89, 255 112, 305 138"
                  stroke="currentColor"
                  strokeWidth="1.25"
                />
                <path
                  d="M-10 108 C 55 58, 125 42, 200 58 C 245 68, 280 90, 325 118"
                  stroke="currentColor"
                  strokeWidth="1.25"
                />
                <circle cx="48" cy="36" r="88" stroke="currentColor" strokeWidth="1" />
                <circle cx="104" cy="18" r="56" stroke="currentColor" strokeWidth="1" />
              </svg>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-white to-transparent"
            />
          </div>

          {/* Lower White Half */}
          <div className="flex flex-col justify-between gap-6 bg-white px-7 pb-7 md:flex-row md:items-center">
            <div className="flex min-w-0 flex-col gap-6 sm:flex-row sm:items-end">
              <div
                className="relative z-10 -mt-[56px] box-content flex h-[140px] w-[128px] shrink-0 items-end justify-center overflow-hidden rounded-[22px] border-4 border-white shadow-[0_14px_28px_-8px_rgba(17,45,78,0.16),0_4px_10px_rgba(17,45,78,0.06)]"
                style={{ background: teacher.avatarGradient }}
              >
                <img
                  src={teacher.avatarSrc}
                  alt={teacher.name}
                  onError={(e) => {
                    e.currentTarget.src = "/images/agent_register_cutout.png";
                  }}
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="min-w-0 pt-2 sm:pt-4">
                <div className="flex items-center gap-2">
                  <h1 className="text-[24px] font-bold leading-[1.25] text-[#112D4E] sm:text-[26px]">
                    {teacher.name}
                  </h1>
                  <span
                    title="معلم معتمد في مكان"
                    aria-label="معلم معتمد"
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
                        d="M8.5 12.25l2.3 2.3 4.7-4.85"
                        stroke="#FFFFFF"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>

                <p className="mt-1.5 text-[15px] font-normal leading-[1.5] text-[#52657A]">
                  {teacher.roleSubtitle}
                </p>

                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#F4F6FA] px-3.5 py-1.5 text-[13px] font-medium text-[#112D4E]">
                    {teacher.curriculaChip}
                  </span>
                  <span className="rounded-full bg-[#F4F6FA] px-3.5 py-1.5 text-[13px] font-medium text-[#112D4E]">
                    {teacher.stagesChip}
                  </span>
                  <span className="rounded-full bg-[#F4F6FA] px-3.5 py-1.5 text-[13px] font-medium text-[#112D4E]">
                    {teacher.languageChip}
                  </span>
                </div>
              </div>
            </div>

            {/* Utility Actions */}
            <div className="flex shrink-0 items-center gap-2.5 self-start pt-1 md:self-center md:pt-4">
              <span
                dir="ltr"
                className="rounded-full bg-[#F4F6FA] px-3 py-1.5 font-mono text-[12px] font-medium tabular-nums text-[#52657A]"
              >
                {teacher.code}
              </span>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex h-[44px] items-center justify-center gap-2 rounded-full border border-[#DBE2EF] bg-white px-5 text-[13.5px] font-semibold text-[#112D4E] transition-colors hover:bg-[#EEF2F7]"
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
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
                  <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
                </svg>
                <span>{copied ? "تم نسخ الرابط" : "مشاركة الملف"}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Main 2-Column Grid */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,65fr)_minmax(0,35fr)]">
          {/* RIGHT COLUMN (65%) */}
          <div className="flex min-w-0 flex-col gap-6">
            {/* Card A: Intro Video */}
            <section
              aria-labelledby="intro-video-title"
              className="rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2
                  id="intro-video-title"
                  className="text-[18px] font-bold leading-[1.4] text-[#112D4E]"
                >
                  الفيديو التعريفي
                </h2>
                <span className="text-[12.5px] font-medium tabular-nums text-[#52657A]">
                  {teacher.videoDuration === "فيديو تعريفي"
                    ? "فيديو تعريفي"
                    : teacher.videoDuration !== "—"
                      ? `${teacher.videoDuration} دقيقة`
                      : "غير متاح"}
                </span>
              </div>

              <div
                className="relative aspect-video w-full overflow-hidden rounded-[18px]"
                style={{ background: teacher.avatarGradient }}
              >
                <VideoThumbnailImg
                  videoUrl={teacher.videoUrl}
                  fallbackSrc={teacher.avatarSrc}
                  alt={`الفيديو التعريفي ${teacher.name}`}
                  className="block h-full w-full object-cover object-center"
                />

                <div className="absolute inset-0 flex items-center justify-center bg-[#112D4E]/10">
                  <button
                    type="button"
                    onClick={() => setIsVideoOpen(true)}
                    aria-label="تشغيل الفيديو"
                    className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-white text-[#112D4E] shadow-lg transition-transform hover:scale-105"
                  >
                    <svg
                      aria-hidden="true"
                      className="h-7 w-7"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <polygon points="6 4 20 12 6 20 6 4" />
                    </svg>
                  </button>
                </div>
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-[#112D4E]/85 px-4 py-2.5 text-white">
                  <span className="text-[12.5px] font-medium tabular-nums">
                    00:00
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/30">
                    <div className="h-full w-1/3 rounded-full bg-[#E8C86A]" />
                  </div>
                  <span className="text-[12.5px] font-medium tabular-nums">
                    {teacher.videoDuration}
                  </span>
                </div>
              </div>
            </section>

            {/* Card B: About & Teaching Details */}
            <section
              aria-labelledby="about-teacher-title"
              className="rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-7 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
            >
              <h2
                id="about-teacher-title"
                className="text-[18px] font-bold leading-[1.4] text-[#112D4E]"
              >
                نبذة عن المعلم
              </h2>

              <p className="mt-3 text-[15px] font-normal leading-[1.75] text-[#475569]">
                {teacher.bio}
              </p>

              {/* 3 Soft Pastel Bento Info Tiles */}
              <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div className="rounded-[18px] border border-[#112D4E]/[0.06] bg-[#EBF3FA] p-4">
                  <div className="mb-1.5 flex items-center gap-2">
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
                      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
                    </svg>
                    <p className="text-[12.5px] font-semibold text-[#52657A]">
                      المواد
                    </p>
                  </div>
                  <p className="text-[14px] font-bold leading-[1.45] text-[#112D4E]">
                    {teacher.subjectsTile}
                  </p>
                </div>

                <div className="rounded-[18px] border border-[#112D4E]/[0.06] bg-[#ECF8F2] p-4">
                  <div className="mb-1.5 flex items-center gap-2">
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#14532D]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                    </svg>
                    <p className="text-[12.5px] font-semibold text-[#14532D]">
                      المناهج
                    </p>
                  </div>
                  <p className="text-[14px] font-bold leading-[1.45] text-[#112D4E]">
                    {teacher.curriculaTile}
                  </p>
                </div>

                <div className="rounded-[18px] border border-[#112D4E]/[0.06] bg-[#FDF2F5] p-4">
                  <div className="mb-1.5 flex items-center gap-2">
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#9D174D]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                      <path d="M6 12v5c3 3 9 3 12 0v-5" />
                    </svg>
                    <p className="text-[12.5px] font-semibold text-[#9D174D]">
                      المراحل
                    </p>
                  </div>
                  <p className="text-[14px] font-bold leading-[1.45] text-[#112D4E]">
                    {teacher.stagesTile}
                  </p>
                </div>
              </div>

              {/* Teaching Style Rows */}
              <h3 className="mt-7 mb-3.5 text-[16px] font-bold leading-[1.4] text-[#112D4E]">
                أسلوب الشرح
              </h3>

              <div className="flex flex-col gap-3">
                {teacher.teachingPoints.map((point) => (
                  <div
                    key={point.title}
                    className="flex items-start gap-3.5 rounded-[16px] bg-[#F9F7F7] p-4"
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#112D4E]/[0.06] bg-white text-[#3F72AF]"
                      aria-hidden="true"
                    >
                      <TeachingIcon icon={point.icon} />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[14.5px] font-bold leading-[1.4] text-[#112D4E]">
                        {point.title}
                      </h4>
                      <p className="mt-0.5 text-[13.5px] font-normal leading-[1.6] text-[#52657A]">
                        {point.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* LEFT COLUMN (35%): Sticky Price Gate (Visitor) or Packages (Logged In) */}
          <div className="flex flex-col gap-3.5 lg:sticky lg:top-6">
            {viewMode === "visitor" ? (
              <aside
                aria-label="بوابة عرض الأسعار"
                className="rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
              >
                <div className="rounded-[18px] bg-[#F4F7FB] p-[18px]">
                  <div className="mb-2 flex items-center gap-2.5">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#112D4E]/[0.06] bg-white text-[#112D4E]"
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
                        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </span>
                    <h2 className="text-[17px] font-bold leading-[1.35] text-[#112D4E]">
                      أسعار الحصص
                    </h2>
                  </div>
                  <p className="text-[14px] font-normal leading-[1.6] text-[#52657A]">
                    سجّل دخولك لعرض أسعار الحصص المعتمدة.
                  </p>
                </div>

                <div className="mt-5 flex flex-col gap-2.5">
                  <Link
                    href="/login"
                    className="inline-flex h-[52px] w-full items-center justify-between gap-3 rounded-full bg-[#112D4E] pr-5 pl-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#112D4E]/90"
                  >
                    <span>تسجيل الدخول لعرض الأسعار</span>
                    <span
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/16"
                      aria-hidden="true"
                    >
                      ←
                    </span>
                  </Link>

                  <Link
                    href="/register"
                    className="inline-flex h-[48px] w-full items-center justify-center rounded-full border border-[#DBE2EF] bg-white px-5 text-[14px] font-semibold text-[#112D4E] transition-colors hover:bg-[#EEF2F7]"
                  >
                    <span>إنشاء حساب</span>
                  </Link>
                </div>

                <ul className="mt-5 flex flex-col gap-2.5 border-t border-[#E2E7F0] pt-4 text-[13px] text-[#52657A]">
                  <li className="flex items-center gap-2">
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#3F72AF]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>ملف مُراجع ومعتمد من إدارة مكان</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#3F72AF]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>أسعار واضحة ومعتمدة دون رسوم خفية</span>
                  </li>
                </ul>
              </aside>
            ) : (
              <>
                <aside
                  aria-label="باقة الحصص المعتمدة"
                  className="rounded-[24px] border border-[#E8EDF4] bg-white p-[22px] shadow-[0_2px_6px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.07)]"
                >
                  <h2 className="text-right text-[18px] font-bold leading-[1.35] text-[#112D4E]">
                    باقة الحصص المعتمدة
                  </h2>

                  <div
                    className="mt-4 flex flex-col gap-[10px]"
                    role="radiogroup"
                    aria-label="اختر باقة الحصص"
                  >
                    {teacher.packages.length === 0 ? (
                      <div className="rounded-[14px] border border-[#E8EDF4] bg-[#F4F6FA] px-4 py-3 text-center text-[13px] font-medium text-[#5A6B82]">
                        لم يحدد المدرس باقات حصص بعد.
                      </div>
                    ) : (
                      teacher.packages.map((pkg) => {
                        const selected = selectedPackageId === pkg.id;
                        return (
                          <button
                            key={pkg.id}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => setSelectedPackageId(pkg.id)}
                            className={
                              selected
                                ? "flex w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] border-[1.5px] border-[#3F72AF] bg-[#F4F8FD] px-4 py-3.5 text-right transition-colors"
                                : "flex w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] border border-[#E8EDF4] bg-[#F4F6FA] px-4 py-3.5 text-right transition-colors hover:border-[#3F72AF]/40"
                            }
                          >
                            <div className="flex min-w-0 items-start gap-2.5">
                              <span
                                className={
                                  selected
                                    ? "mt-1 h-4 w-4 shrink-0 rounded-full border-[5px] border-[#3F72AF] bg-white"
                                    : "mt-1 h-4 w-4 shrink-0 rounded-full border-[1.5px] border-[#CBD5E1] bg-white"
                                }
                              />
                              <div className="flex min-w-0 flex-col">
                                <span className="text-[14px] font-bold leading-[1.4] text-[#112D4E]">
                                  {pkg.title}
                                </span>
                                <span className="mt-0.5 text-[12px] font-normal tabular-nums text-[#5A6B82]">
                                  {pkg.perLessonText}
                                </span>
                              </div>
                            </div>
                            <span className="shrink-0 text-[18px] font-bold tabular-nums text-[#112D4E]">
                              {pkg.totalPriceText}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-[#5A6B82]">
                    <svg
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-[#5A6B82]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    <p className="text-[12px] font-normal leading-[1.5] text-[#5A6B82]">
                      دفع مقدم لكل 4 حصص · تنبيه قبل الحصة الرابعة للتجديد.
                    </p>
                  </div>

                  <div className="mt-4 flex flex-col gap-[10px]">
                    <div className="rounded-[14px] border border-[#DBE2EF] bg-[#F4F8FD] p-3.5 text-center">
                      <p className="text-[12.5px] font-bold text-[#112D4E]">
                        قريباً — يتم تجهيز نظام الاشتراك والدفع الإلكتروني
                      </p>
                      <Link
                        href="/notifications"
                        className="mt-1 inline-block text-[12px] font-semibold text-[#3F72AF] hover:underline"
                      >
                        تواصل مع فريق مكان ←
                      </Link>
                    </div>

                    <Link
                      href={`/parent/messages?teacher=${encodeURIComponent(teacher.id)}`}
                      className="inline-flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D8E6F5] bg-[#EBF3FA] text-[13.5px] font-bold text-[#112D4E] transition-colors hover:bg-[#DFECF8]"
                    >
                      <svg
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-[#112D4E]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                      </svg>
                      <span>إرسال رسالة للمعلم</span>
                    </Link>
                  </div>

                  <ul className="mt-4 flex flex-col gap-1.5 border-t border-[#F0F3F8] pt-3 text-[12px] leading-[1.5] text-[#5A6B82]">
                    <li className="flex items-center gap-2">
                      <svg
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-[#3F72AF]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>ملف مراجَع ومعتمد من إدارة مكان</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <svg
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-[#3F72AF]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>أسعار واضحة دون رسوم خفية</span>
                    </li>
                  </ul>
                </aside>

                <div
                  aria-label="دعم فريق مكان"
                  className="flex items-center justify-between gap-3 rounded-[20px] border border-[#E2ECF7] bg-[#F4F8FD] px-[18px] py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-white text-[#3F72AF]"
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
                        <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
                      </svg>
                    </span>
                    <span className="text-[12.5px] font-semibold leading-[1.4] text-[#4A5D75]">
                      تحتاج مساعدة قبل الاشتراك؟
                    </span>
                  </div>
                  <Link
                    href="/#support"
                    className="shrink-0 text-[12.5px] font-bold whitespace-nowrap text-[#3F72AF] transition-colors hover:text-[#112D4E]"
                  >
                    فريق مكان ←
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      <div className="mt-10">
        <FooterSection />
      </div>

      <TeacherVideoModal
        isOpen={isVideoOpen}
        onClose={() => setIsVideoOpen(false)}
        teacherName={teacher.name}
        subjectLine={teacher.roleSubtitle}
        duration={teacher.videoDuration}
        posterSrc={teacher.avatarSrc}
        posterGradient={teacher.avatarGradient}
        videoUrl={teacher.videoUrl}
      />
    </div>
  );
}
