"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useAgentData } from "@/components/agent/AgentShell";
import { AgentNotificationBell } from "@/components/agent/AgentWidgets";
import {
  buildLocalReferralLink,
  formatDateSlash,
  type AgentReferredTeacher,
} from "@/lib/api/agent";

const PAGE_SIZE = 6;

const DEFAULT_SUBJECTS = [
  "الرياضيات",
  "اللغة العربية",
  "الفيزياء",
  "اللغة الإنجليزية",
  "الكيمياء",
  "الأحياء",
];

const STATUS_BADGES: Record<string, { label: string; className: string }> = {
  ACTIVE: {
    label: "مفعّل",
    className: "bg-[#E8F7F0] text-[#1D8A56]",
  },
  PENDING_APPROVAL: {
    label: "قيد المراجعة",
    className: "bg-[#FEF6DC] text-[#9A6B12]",
  },
  REJECTED: {
    label: "مرفوض",
    className: "bg-[#FDF2F5] text-[#BE123C]",
  },
  SUSPENDED: {
    label: "موقوف",
    className: "bg-[#FDF2F5] text-[#BE123C]",
  },
};

export default function AgentTeachersPage() {
  const { data, isLoading } = useAgentData();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [copied, setCopied] = useState<boolean>(false);
  const [selectedTeacher, setSelectedTeacher] =
    useState<AgentReferredTeacher | null>(null);

  const teachers = useMemo(() => data?.teachers ?? [], [data?.teachers]);
  const referralUrl = buildLocalReferralLink(
    data?.display_code,
    data?.referral_link,
  );

  const subjectOptions = useMemo(() => {
    const set = new Set<string>(DEFAULT_SUBJECTS);
    for (const t of teachers) {
      if (t.specialty?.trim()) {
        set.add(t.specialty.trim());
      }
    }
    return Array.from(set);
  }, [teachers]);

  const counts = useMemo(
    () => ({
      all: teachers.length,
      ACTIVE: teachers.filter(
        (t) => t.approval_status?.toUpperCase() === "ACTIVE",
      ).length,
      PENDING_APPROVAL: teachers.filter(
        (t) => t.approval_status?.toUpperCase() === "PENDING_APPROVAL",
      ).length,
      REJECTED: teachers.filter(
        (t) => t.approval_status?.toUpperCase() === "REJECTED",
      ).length,
    }),
    [teachers],
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return teachers.filter((t) => {
      const st = t.approval_status?.toUpperCase() ?? "";
      if (statusFilter !== "all" && st !== statusFilter) return false;
      if (subjectFilter !== "all" && (t.specialty ?? "") !== subjectFilter) {
        return false;
      }
      if (!q) return true;
      return [t.name, t.teacher_code, t.specialty]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [teachers, statusFilter, subjectFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paged = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  function handleCopyLink() {
    if (!referralUrl) return;
    navigator.clipboard?.writeText(referralUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const filterTabs = [
    { id: "all", label: "الكل", count: counts.all },
    { id: "ACTIVE", label: "مفعّل", count: counts.ACTIVE },
    {
      id: "PENDING_APPROVAL",
      label: "قيد المراجعة",
      count: counts.PENDING_APPROVAL,
    },
    { id: "REJECTED", label: "مرفوض", count: counts.REJECTED },
  ];

  const isUnfiltered =
    statusFilter === "all" &&
    subjectFilter === "all" &&
    searchQuery.trim() === "";

  return (
    <>
      {/* Page Header Row */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col items-start gap-1">
          <div className="text-[13px] font-normal text-[#8A9BB0]">
            <Link
              href="/agent/dashboard"
              className="transition-colors hover:text-[#112D4E]"
            >
              لوحة التحكم
            </Link>{" "}
            / المدرسون المسجّلون
          </div>
          <h1 className="m-0 text-[28px] leading-tight font-bold text-[#112D4E]">
            المدرسون المسجّلون
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <AgentNotificationBell />

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#112D4E] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#193d68]"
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
            <span>{copied ? "تم نسخ رابط الإحالة ✓" : "نسخ رابط الإحالة"}</span>
          </button>
        </div>
      </header>

      {/* Main SaaS Table Card */}
      <section className="overflow-hidden rounded-[24px] border border-[#E8EDF4] bg-white shadow-[0_8px_24px_-12px_rgba(17,45,78,0.06)]">
        {/* Toolbar: Status Filter Pills (Right) + Search & Subject Filter (Left) */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EDF1F7] px-6 py-5">
          {/* Status Filter Pills */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="تصفية حسب الحالة"
          >
            {filterTabs.map((tab) => {
              const selected = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setStatusFilter(tab.id);
                    setCurrentPage(1);
                  }}
                  className={`inline-flex h-[36px] cursor-pointer items-center gap-2 rounded-full px-4 text-[13px] font-semibold transition-colors ${
                    selected
                      ? "bg-[#112D4E] text-white"
                      : "bg-[#F4F6FA] text-[#5A6B82] hover:bg-[#EBF3FA] hover:text-[#112D4E]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[12px] tabular-nums ${
                      selected
                        ? "bg-white/15 text-white"
                        : "bg-white text-[#5A6B82]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Subject Dropdown */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-[250px]">
              <svg
                className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#8A9BB0]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="ابحث باسم المدرس أو كوده..."
                className="h-[40px] w-full rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] pr-10 pl-3.5 text-[13px] text-[#112D4E] transition-colors placeholder:text-[#8A9BB0] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="relative">
              <select
                aria-label="تصفية حسب المادة الدراسية"
                value={subjectFilter}
                onChange={(e) => {
                  setSubjectFilter(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ WebkitAppearance: "none", appearance: "none", backgroundImage: "none" }}
                className="h-[40px] cursor-pointer appearance-none rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] pr-4 pl-9 text-[13px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
              >
                <option value="all">كل المواد</option>
                {subjectOptions.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
              <svg
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5A6B82]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-right">
            <thead>
              <tr className="border-b border-[#EDF1F7] bg-[#F8FAFC] text-[12.5px] font-semibold text-[#5A6B82]">
                <th className="px-6 py-3.5 font-semibold">المدرس</th>
                <th className="px-4 py-3.5 font-semibold">كود المدرس</th>
                <th className="px-4 py-3.5 font-semibold">المادة الدراسية</th>
                <th className="px-4 py-3.5 font-semibold">تاريخ التسجيل</th>
                <th className="px-4 py-3.5 font-semibold">الحالة</th>
                <th className="px-6 py-3.5 text-left font-semibold">الإجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1F7]">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-14 text-center text-[13.5px] text-[#5A6B82]"
                  >
                    جاري تحميل قائمة المدرسين...
                  </td>
                </tr>
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-14 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF1FC] text-[#5B6AD0]">
                        <svg
                          className="h-5 w-5"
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
                      <span className="text-[15px] font-bold text-[#112D4E]">
                        {teachers.length === 0
                          ? "لم يسجّل أي مدرس عبر رابط الإحالة بعد"
                          : "لا توجد نتائج مطابقة"}
                      </span>
                      <span className="text-[13px] text-[#5A6B82]">
                        {teachers.length === 0
                          ? "شارك رابط الإحالة الخاص بك ليظهر المدرسون المسجّلون هنا فور انضمامهم."
                          : "جرّب تعديل كلمة البحث أو اختيار حالة أخرى."}
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                paged.map((t) => {
                  const statusKey = t.approval_status?.toUpperCase() ?? "";
                  const badge = STATUS_BADGES[statusKey] ?? {
                    label: t.approval_status,
                    className: "bg-[#F4F6FA] text-[#5A6B82]",
                  };
                  const initial = t.name?.trim().charAt(0) || "م";

                  return (
                    <tr
                      key={t.id}
                      className="transition-colors hover:bg-[#FAFBFD]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E8EDF4] bg-[#EBF3FA] text-[14px] font-bold text-[#112D4E]">
                            {initial}
                          </div>
                          <div className="flex min-w-0 flex-col">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[14px] font-bold text-[#112D4E]">
                                {t.name}
                              </span>
                              {statusKey === "ACTIVE" && (
                                <svg
                                  className="h-4 w-4 shrink-0 text-[#3F72AF]"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-label="حساب موثّق"
                                >
                                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                  <polyline points="22 4 12 14.01 9 11.01" />
                                </svg>
                              )}
                            </div>
                            <span className="text-[12px] text-[#8A9BB0]">
                              مصر
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          dir="ltr"
                          className="inline-block rounded-[8px] bg-[#F4F6FA] px-2.5 py-1 text-[13.5px] font-semibold tabular-nums text-[#112D4E]"
                        >
                          {t.teacher_code ?? "—"}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-[13.5px] font-semibold text-[#5A6B82]">
                        {t.specialty ?? "—"}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          dir="ltr"
                          className="inline-block text-[13.5px] tabular-nums text-[#5A6B82]"
                        >
                          {formatDateSlash(t.created_at)}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-left">
                        <button
                          type="button"
                          onClick={() => setSelectedTeacher(t)}
                          className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-[13px] font-semibold text-[#3F72AF] transition-colors hover:text-[#112D4E]"
                        >
                          <span>عرض الملف</span>
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.75}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="15 18 9 12 15 6" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* RTL Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EDF1F7] px-6 py-4">
          <div className="text-[13px] tabular-nums text-[#5A6B82]">
            {filtered.length === 0 ? (
              <>
                عرض <span className="font-bold text-[#112D4E]">0</span> من أصل{" "}
                <span className="font-bold text-[#112D4E]">
                  {teachers.length}
                </span>{" "}
                مدرساً
              </>
            ) : isUnfiltered ? (
              <>
                عرض{" "}
                <span className="font-bold text-[#112D4E]">
                  {(safePage - 1) * PAGE_SIZE + 1}–
                  {Math.min(safePage * PAGE_SIZE, filtered.length)}
                </span>{" "}
                من أصل{" "}
                <span className="font-bold text-[#112D4E]">
                  {teachers.length}
                </span>{" "}
                مدرساً
              </>
            ) : (
              <>
                عرض{" "}
                <span className="font-bold text-[#112D4E]">
                  {filtered.length}
                </span>{" "}
                من النتائج المطابقة
              </>
            )}
          </div>

          <nav className="flex items-center gap-1.5" aria-label="تصفح الصفحات">
            <button
              type="button"
              aria-label="الصفحة السابقة"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#E8EDF4] bg-white text-[#5A6B82] transition-colors hover:bg-[#F4F6FA] hover:text-[#112D4E] disabled:cursor-not-allowed disabled:text-[#8A9BB0]"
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
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const p = idx + 1;
              const active = p === safePage;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCurrentPage(p)}
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] text-[13px] tabular-nums transition-colors ${
                    active
                      ? "bg-[#112D4E] font-bold text-white"
                      : "border border-[#E8EDF4] bg-white font-semibold text-[#5A6B82] hover:bg-[#F4F6FA] hover:text-[#112D4E]"
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              type="button"
              aria-label="الصفحة التالية"
              disabled={safePage >= totalPages}
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#E8EDF4] bg-white text-[#5A6B82] transition-colors hover:bg-[#F4F6FA] hover:text-[#112D4E] disabled:cursor-not-allowed disabled:text-[#8A9BB0]"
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
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          </nav>
        </div>
      </section>

      {/* Teacher Summary Modal */}
      {selectedTeacher && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/35 p-4 backdrop-blur-xs"
          onClick={() => setSelectedTeacher(null)}
        >
          <div
            className="w-full max-w-[420px] rounded-[24px] border border-[#E8EDF4] bg-white p-6 shadow-[0_20px_48px_-12px_rgba(17,45,78,0.22)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-bold text-[#112D4E]">
                ملخص ملف المدرس
              </h3>
              <button
                type="button"
                onClick={() => setSelectedTeacher(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#8A9BB0] hover:bg-[#F4F6FA] hover:text-[#112D4E]"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-[13.5px]">
              <div className="rounded-[14px] bg-[#F4F6FA] p-3">
                <div className="text-[12px] text-[#5A6B82]">الاسم</div>
                <div className="mt-0.5 font-bold text-[#112D4E]">
                  {selectedTeacher.name}
                </div>
              </div>
              <div className="rounded-[14px] bg-[#F4F6FA] p-3">
                <div className="text-[12px] text-[#5A6B82]">كود المدرس</div>
                <div
                  dir="ltr"
                  className="mt-0.5 text-right font-bold text-[#112D4E]"
                >
                  {selectedTeacher.teacher_code ?? "—"}
                </div>
              </div>
              <div className="rounded-[14px] bg-[#F4F6FA] p-3">
                <div className="text-[12px] text-[#5A6B82]">المادة الدراسية</div>
                <div className="mt-0.5 font-semibold text-[#112D4E]">
                  {selectedTeacher.specialty ?? "—"}
                </div>
              </div>
              <div className="rounded-[14px] bg-[#F4F6FA] p-3">
                <div className="text-[12px] text-[#5A6B82]">تاريخ التسجيل</div>
                <div
                  dir="ltr"
                  className="mt-0.5 text-right font-semibold text-[#112D4E]"
                >
                  {formatDateSlash(selectedTeacher.created_at)}
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedTeacher(null)}
                className="h-[40px] cursor-pointer rounded-full bg-[#112D4E] px-6 text-[13.5px] font-bold text-white hover:bg-[#193d68]"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
