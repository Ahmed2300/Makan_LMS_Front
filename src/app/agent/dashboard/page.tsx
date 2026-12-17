"use client";

import { useMemo, useState } from "react";
import { useAgentData } from "@/components/agent/AgentShell";
import {
  AgentNotificationBell,
  AgentQrBadge,
} from "@/components/agent/AgentWidgets";
import {
  buildLocalReferralLink,
  downloadAgentQrPassSvg,
  formatDateSlash,
  formatPayoutModeAr,
} from "@/lib/api/agent";

const PAGE_SIZE = 6;

const STATUS_BADGES: Record<
  string,
  { label: string; bg: string; text: string; dot: string }
> = {
  ACTIVE: {
    label: "مفعّل",
    bg: "bg-[#ECF8F2]",
    text: "text-[#15803D]",
    dot: "bg-[#15803D]",
  },
  PENDING_APPROVAL: {
    label: "بانتظار الموافقة",
    bg: "bg-[#FEF7E6]",
    text: "text-[#B45309]",
    dot: "bg-[#B45309]",
  },
  REJECTED: {
    label: "مرفوض",
    bg: "bg-[#FEF2F2]",
    text: "text-[#B91C1C]",
    dot: "bg-[#B91C1C]",
  },
  SUSPENDED: {
    label: "موقوف",
    bg: "bg-[#FEF2F2]",
    text: "text-[#B91C1C]",
    dot: "bg-[#B91C1C]",
  },
};

export default function AgentDashboardPage() {
  const { data, isLoading } = useAgentData();
  const [copiedTopLink, setCopiedTopLink] = useState(false);
  const [copiedEmptyLink, setCopiedEmptyLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);

  const teachers = useMemo(() => data?.teachers ?? [], [data?.teachers]);
  const referralUrl = buildLocalReferralLink(
    data?.display_code,
    data?.referral_link,
  );
  const displayReferralUrl = referralUrl.replace(/^https?:\/\//, "");

  const filteredTeachers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return teachers.filter((t) => {
      const status = t.approval_status?.toUpperCase() ?? "";
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (!q) return true;
      return [t.name, t.teacher_code, t.specialty]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [teachers, statusFilter, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTeachers.length / PAGE_SIZE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const pagedTeachers = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredTeachers.slice(start, start + PAGE_SIZE);
  }, [filteredTeachers, safePage]);

  function copyLink(which: "top" | "empty") {
    if (!referralUrl) return;
    navigator.clipboard?.writeText(referralUrl).catch(() => {});
    if (which === "top") {
      setCopiedTopLink(true);
      setTimeout(() => setCopiedTopLink(false), 1800);
    } else {
      setCopiedEmptyLink(true);
      setTimeout(() => setCopiedEmptyLink(false), 1800);
    }
  }

  function handleCopyCode() {
    if (!data?.display_code) return;
    navigator.clipboard?.writeText(data.display_code).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  }

  function handleDownloadQrCard() {
    if (!data?.display_code) return;
    downloadAgentQrPassSvg({
      agentName: data.name,
      agentCode: data.display_code,
      referralUrl,
    });
  }

  if (isLoading || !data) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <div className="flex items-center justify-between">
          <div className="h-9 w-44 animate-pulse rounded-xl bg-[#E8EDF4]" />
          <div className="h-11 w-11 animate-pulse rounded-full bg-white" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[42fr_58fr]">
          <div className="h-[296px] animate-pulse rounded-[24px] border border-[#E8EDF4] bg-white" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-[140px] animate-pulse rounded-[24px] bg-[#112D4E]/80" />
            <div className="h-[140px] animate-pulse rounded-[24px] bg-[#EEF1FC]" />
            <div className="h-[140px] animate-pulse rounded-[24px] bg-[#ECF8F2]" />
            <div className="h-[140px] animate-pulse rounded-[24px] bg-[#FFFBF2]" />
          </div>
        </div>
        <div className="h-[280px] animate-pulse rounded-[24px] border border-[#E8EDF4] bg-white" />
      </div>
    );
  }

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `سجّل كمدرس في منصة مكان التعليمية عبر رابط الإحالة الخاص بي:\n${referralUrl}`,
  )}`;

  const totalCount = data.followers_count ?? teachers.length;
  const activeCount =
    data.active_teachers_count ??
    teachers.filter((t) => t.approval_status?.toUpperCase() === "ACTIVE")
      .length;
  const pendingCount =
    data.pending_teachers_count ??
    teachers.filter(
      (t) => t.approval_status?.toUpperCase() === "PENDING_APPROVAL",
    ).length;

  return (
    <>
      {/* Compact Page Header */}
      <header className="flex items-center justify-between gap-4">
        <h1 className="m-0 text-[28px] leading-tight font-bold text-[#112D4E]">
          لوحة الوكيل
        </h1>
        <AgentNotificationBell />
      </header>

      {/* Top Asymmetric Bento Row (42% Right Spotlight / 58% Left 2x2 Mosaic, gap 24px) */}
      <section
        aria-label="ملخص الوكيل ورابط الإحالة"
        className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[42fr_58fr]"
      >
        {/* Right Column (42%): Referral & Agent Spotlight Card */}
        <div className="flex min-w-0 flex-col justify-between rounded-[24px] border border-[#E8EDF4] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(17,45,78,0.04),0_1px_3px_0_rgba(17,45,78,0.02)]">
          <div>
            {/* Top Identity Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[17px] font-bold text-[#112D4E]">
                  {data.name}
                </span>
                <span className="inline-flex items-center rounded-full bg-[#EEF1FC] px-2.5 py-0.5 text-[12px] font-semibold text-[#5B6AD0]">
                  وكيل
                </span>
              </div>
              <span className="inline-flex items-center rounded-full bg-[#F4F6FA] px-3 py-1 text-[12px] font-semibold text-[#5A6B82]">
                نظام الصرف: {formatPayoutModeAr(data.payout_mode)}
              </span>
            </div>

            {/* Hairline Divider */}
            <div className="my-5 h-px bg-[#F0F3F8]" />

            {/* Referral Module */}
            <div>
              <h2 className="m-0 text-[15.5px] font-bold text-[#112D4E]">
                رابط الإحالة
              </h2>
              <p className="mt-1 mb-0 text-[13px] text-[#5A6B82]">
                شارك الرابط لربط المدرسين بحسابك تلقائياً
              </p>

              {/* Tactile LTR Box */}
              <div
                dir="ltr"
                className="mt-3.5 flex h-[48px] items-center justify-between rounded-[14px] border border-[#EDF1F7] bg-[#F4F6FA] px-4"
              >
                <span className="truncate text-[13px] font-semibold tracking-tight text-[#112D4E] select-all">
                  {displayReferralUrl || "—"}
                </span>
              </div>
            </div>
          </div>

          {/* Split Action Row (gap 12px) */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => copyLink("top")}
              className="inline-flex h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#112D4E] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1a3d66]"
            >
              <svg
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <span>{copiedTopLink ? "تم النسخ ✓" : "نسخ الرابط"}</span>
            </button>

            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[44px] items-center justify-center gap-2 rounded-full bg-[#ECF8F2] px-4 text-[13.5px] font-semibold text-[#14532D] transition-colors hover:bg-[#dff3e9]"
            >
              <svg
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>مشاركة عبر واتساب</span>
            </a>
          </div>
        </div>

        {/* Left Column (58%): 2x2 Pastel & Deep Navy Mosaic (16px gap) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Tile 1 (Top-Right): Deep Navy (#112D4E) Agent Identity & QR Anchor Card */}
          <div className="flex items-center justify-between gap-3 rounded-[24px] bg-[#112D4E] p-5 text-white shadow-[0_6px_24px_-4px_rgba(17,45,78,0.18)]">
            <div className="flex h-full min-w-0 flex-col justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#E8C86A]" />
                <span className="text-[12.5px] font-semibold text-[#CBD5E1]">
                  كود الوكيل
                </span>
              </div>

              <div className="my-2 flex items-center gap-2">
                <span
                  dir="ltr"
                  className="text-[22px] font-bold tracking-wide tabular-nums text-white"
                >
                  {data.display_code ?? "—"}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  title="نسخ كود الوكيل"
                  aria-label="نسخ كود الوكيل"
                  className={`cursor-pointer rounded-lg border-0 bg-transparent p-1.5 transition-colors hover:bg-white/10 ${
                    copiedCode ? "text-[#86EFAC]" : "text-white/70 hover:text-white"
                  }`}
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
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                onClick={handleDownloadQrCard}
                className="inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[12.5px] font-semibold text-[#E8C86A] transition-colors hover:text-[#f3d989]"
              >
                <svg
                  className="h-3.5 w-3.5 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>تحميل بطاقة QR</span>
              </button>
            </div>

            <AgentQrBadge
              seed={referralUrl || data.display_code || data.id}
              sizeClass="h-[72px] w-[72px] rounded-[14px] p-1.5"
            />
          </div>

          {/* Tile 2 (Top-Left): Soft Periwinkle (#EEF1FC) */}
          <div className="flex flex-col justify-between rounded-[24px] border border-[#E2E7FA] bg-[#EEF1FC] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-[0_1px_2px_rgba(17,45,78,0.04)]">
              <svg
                className="h-5 w-5 text-[#5B6AD0]"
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
            </div>
            <div className="mt-3">
              <div
                dir="ltr"
                className="text-right text-[28px] leading-none font-bold tabular-nums text-[#112D4E]"
              >
                {totalCount}
              </div>
              <div className="mt-1.5 text-[14px] font-bold text-[#112D4E]">
                إجمالي المدرسين
              </div>
              <div className="mt-0.5 text-[12px] font-normal text-[#5A6B82]">
                عبر رابط الإحالة
              </div>
            </div>
          </div>

          {/* Tile 3 (Bottom-Right): Soft Mint (#ECF8F2) */}
          <div className="flex flex-col justify-between rounded-[24px] border border-[#D8F0E3] bg-[#ECF8F2] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-[0_1px_2px_rgba(17,45,78,0.04)]">
              <svg
                className="h-5 w-5 text-[#15803D]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <div className="mt-3">
              <div
                dir="ltr"
                className="text-right text-[28px] leading-none font-bold tabular-nums text-[#112D4E]"
              >
                {activeCount}
              </div>
              <div className="mt-1.5 text-[14px] font-bold text-[#112D4E]">
                مدرسون مفعّلون
              </div>
              <div className="mt-0.5 text-[12px] font-normal text-[#5A6B82]">
                حسابات نشطة في الدليل
              </div>
            </div>
          </div>

          {/* Tile 4 (Bottom-Left): Soft Butter-Amber (#FFFBF2) */}
          <div className="flex flex-col justify-between rounded-[24px] border border-[#F7EAD0] bg-[#FFFBF2] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-[0_1px_2px_rgba(17,45,78,0.04)]">
              <svg
                className="h-5 w-5 text-[#B45309]"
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
            <div className="mt-3">
              <div
                dir="ltr"
                className="text-right text-[28px] leading-none font-bold tabular-nums text-[#112D4E]"
              >
                {pendingCount}
              </div>
              <div className="mt-1.5 text-[14px] font-bold text-[#112D4E]">
                بانتظار الموافقة
              </div>
              <div className="mt-0.5 text-[12px] font-normal text-[#5A6B82]">
                قيد مراجعة الإدارة
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Full-Width Modern SaaS Table / Empty State Card */}
      {teachers.length === 0 ? (
        <section className="rounded-[24px] border border-[#E8EDF4] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(17,45,78,0.04),0_1px_3px_0_rgba(17,45,78,0.02)]">
          <div className="flex items-center justify-start">
            <h2 className="m-0 text-[18px] font-bold text-[#112D4E]">
              المدرسون المسجّلون عبر رابطك
            </h2>
          </div>

          <div className="flex flex-col items-center justify-center py-[44px] text-center">
            <div className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#EEF1FC]">
              <svg
                className="h-6 w-6 text-[#5B6AD0]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <line x1="19" y1="8" x2="19" y2="14" />
                <line x1="22" y1="11" x2="16" y2="11" />
              </svg>
            </div>

            <h3 className="mt-4 mb-0 text-[17px] font-bold text-[#112D4E]">
              لم يسجّل أي مدرس عبر رابط الإحالة بعد
            </h3>
            <p className="mt-[6px] mb-0 text-[13.5px] font-normal text-[#5A6B82]">
              شارك رابط الإحالة أو بطاقة QR مع المدرسين ليظهروا هنا فور تسجيلهم.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => copyLink("empty")}
                className="inline-flex h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#112D4E] px-6 text-[14px] font-bold text-white transition-colors hover:bg-[#1a3d66]"
              >
                <svg
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>
                  {copiedEmptyLink ? "تم النسخ ✓" : "نسخ رابط الإحالة"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleDownloadQrCard}
                className="inline-flex h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#EBF3FA] px-6 text-[14px] font-bold text-[#112D4E] transition-colors hover:bg-[#dfeaf5]"
              >
                <svg
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>تحميل بطاقة QR</span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section
          aria-labelledby="teachers-table-title"
          className="overflow-hidden rounded-[24px] border border-[#E8EDF4] bg-white shadow-[0_4px_20px_-2px_rgba(17,45,78,0.04),0_1px_3px_0_rgba(17,45,78,0.02)]"
        >
          {/* Toolbar */}
          <div className="flex flex-col justify-between gap-4 p-6 pb-5 lg:flex-row lg:items-center">
            <h2
              id="teachers-table-title"
              className="m-0 text-[18px] font-bold text-[#112D4E]"
            >
              المدرسون المسجّلون عبر رابطك
            </h2>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div
                role="group"
                aria-label="تصفية حسب الحالة"
                className="flex flex-wrap items-center gap-1.5"
              >
                {[
                  { id: "all", label: "الكل" },
                  { id: "ACTIVE", label: "مفعّل" },
                  { id: "PENDING_APPROVAL", label: "بانتظار الموافقة" },
                  { id: "REJECTED", label: "مرفوض" },
                ].map((tab) => {
                  const active = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setStatusFilter(tab.id);
                        setCurrentPage(1);
                      }}
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                        active
                          ? "bg-[#112D4E] text-white"
                          : "bg-[#F4F6FA] text-[#52657A] hover:bg-[#EBF3FA] hover:text-[#112D4E]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-[230px]">
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#52657A]">
                  <svg
                    className="h-4 w-4"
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
                </span>
                <input
                  type="search"
                  dir="rtl"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="ابحث بالاسم أو الكود"
                  placeholder="ابحث بالاسم أو الكود"
                  className="h-[38px] w-full rounded-[12px] border border-[#E2E8F0] bg-[#F4F6FA] pr-9 pl-3 text-[13px] text-[#112D4E] placeholder:text-[#52657A] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Flush 5-Column RTL Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right">
              <thead>
                <tr className="border-y border-[#EDF1F7] bg-[#F8FAFC]">
                  <th className="px-6 py-3 text-[12.5px] font-bold text-[#52657A]">
                    المدرس
                  </th>
                  <th className="px-4 py-3 text-[12.5px] font-bold text-[#52657A]">
                    الكود
                  </th>
                  <th className="px-4 py-3 text-[12.5px] font-bold text-[#52657A]">
                    المادة
                  </th>
                  <th className="px-4 py-3 text-[12.5px] font-bold text-[#52657A]">
                    الحالة
                  </th>
                  <th className="px-6 py-3 text-[12.5px] font-bold text-[#52657A]">
                    تاريخ التسجيل
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F7]">
                {pagedTeachers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-[13.5px] text-[#5A6B82]"
                    >
                      لا توجد نتائج مطابقة للبحث أو التصفية الحالية.
                    </td>
                  </tr>
                ) : (
                  pagedTeachers.map((teacher) => {
                    const statusKey =
                      teacher.approval_status?.toUpperCase() ?? "";
                    const badge = STATUS_BADGES[statusKey] ?? {
                      label: teacher.approval_status,
                      bg: "bg-[#F4F6FA]",
                      text: "text-[#52657A]",
                      dot: "bg-[#52657A]",
                    };
                    const initial = teacher.name?.trim().charAt(0) || "م";

                    return (
                      <tr
                        key={teacher.id}
                        className="h-16 transition-colors hover:bg-[#F9FBFE]"
                      >
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E8EDF4] bg-[#EBF3FA] text-[14px] font-bold text-[#112D4E]">
                              {initial}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[14px] font-bold text-[#112D4E]">
                                {teacher.name}
                              </span>
                              {statusKey === "ACTIVE" && (
                                <svg
                                  aria-label="حساب موثّق"
                                  className="h-4 w-4 shrink-0 text-[#3F72AF]"
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                >
                                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.9-4.9 1.4 1.4-6.3 6.3z" />
                                </svg>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            dir="ltr"
                            className="inline-block text-[13.5px] font-semibold tabular-nums text-[#52657A]"
                          >
                            {teacher.teacher_code ?? "—"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[14px] font-medium text-[#52657A]">
                          {teacher.specialty ?? "—"}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-bold ${badge.bg} ${badge.text}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${badge.dot}`}
                              aria-hidden="true"
                            />
                            <span>{badge.label}</span>
                          </span>
                        </td>
                        <td className="px-6 py-3">
                          <span
                            dir="ltr"
                            className="inline-block text-[13.5px] font-medium tabular-nums text-[#52657A]"
                          >
                            {formatDateSlash(teacher.created_at)}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* RTL Pagination Footer */}
          <div className="flex flex-col justify-between gap-3 border-t border-[#EDF1F7] px-6 py-4 sm:flex-row sm:items-center">
            <p className="m-0 text-[13px] font-medium tabular-nums text-[#5A6B82]">
              {filteredTeachers.length === 0
                ? "عرض 0 من النتائج"
                : `عرض ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(
                    safePage * PAGE_SIZE,
                    filteredTeachers.length,
                  )} من ${filteredTeachers.length} مدرسين`}
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="rounded-lg bg-[#F4F6FA] px-3 py-1.5 text-[12.5px] font-semibold text-[#52657A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                السابق
              </button>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#112D4E] text-[12.5px] font-bold tabular-nums text-white">
                {safePage}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="rounded-lg bg-[#F4F6FA] px-3 py-1.5 text-[12.5px] font-semibold text-[#52657A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                التالي
              </button>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
