"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AdminNotificationBell } from "@/components/admin/AdminWidgets";
import {
  downloadAuditLogsCsv,
  formatRelativeOrDateAr,
  getAdminApprovals,
  getAdminAuditLogs,
  getAdminDashboardStats,
  getAdminUsers,
  getArabicMonogram,
  type AdminDashboardStats,
  type AdminUserRecord,
  type ApprovalRequestItem,
  type AuditLogItem,
} from "@/lib/api/admin";

const PAGE_SIZE = 4;

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [approvals, setApprovals] = useState<ApprovalRequestItem[]>([]);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [queueSearch, setQueueSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "teacher" | "agent">(
    "all",
  );
  const [page, setPage] = useState(1);
  const [exportedCsv, setExportedCsv] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      getAdminDashboardStats(),
      getAdminApprovals(),
      getAdminUsers(),
      getAdminAuditLogs(1).catch(() => ({ items: [] })),
    ])
      .then(([s, a, u, logs]) => {
        if (!active) return;
        setStats(s);
        setApprovals(a.items ?? []);
        setUsers(u ?? []);
        setAuditLogs(logs.items ?? []);
      })
      .catch(() => {
        if (active) setError("تعذر تحميل إحصائيات لوحة الإدارة.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const userMap = useMemo(() => {
    const map = new Map<string, AdminUserRecord>();
    for (const u of users) {
      map.set(`${u.guard}:${u.id}`, u);
    }
    return map;
  }, [users]);

  const pendingApprovals = useMemo(
    () =>
      approvals.filter(
        (a) => !a.status || a.status.toUpperCase().startsWith("PENDING"),
      ),
    [approvals],
  );

  const pendingTeachersCount = useMemo(
    () => pendingApprovals.filter((a) => a.target_type === "teacher").length,
    [pendingApprovals],
  );
  const pendingAgentsCount = useMemo(
    () => pendingApprovals.filter((a) => a.target_type === "agent").length,
    [pendingApprovals],
  );

  const activeTeachersCount = useMemo(() => {
    const activeInUsers = users.filter(
      (u) =>
        u.guard === "teacher" &&
        u.approval_status?.toUpperCase() === "ACTIVE",
    ).length;
    return activeInUsers || (stats?.teachers_count ?? 0);
  }, [users, stats]);

  const activeAgentsCount = useMemo(() => {
    const activeInUsers = users.filter(
      (u) =>
        u.guard === "agent" && u.approval_status?.toUpperCase() === "ACTIVE",
    ).length;
    return activeInUsers || (stats?.agents_count ?? 0);
  }, [users, stats]);

  const filteredQueue = useMemo(() => {
    const q = queueSearch.trim().toLowerCase();
    return pendingApprovals.filter((item) => {
      if (roleFilter !== "all" && item.target_type !== roleFilter) return false;
      if (!q) return true;
      const person = userMap.get(`${item.target_type}:${item.target_id}`);
      const code = person?.teacher_code ?? person?.agent_code ?? "";
      return [person?.name, code, person?.email_normalized, person?.phone_e164]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [pendingApprovals, roleFilter, queueSearch, userMap]);

  const totalPages = Math.max(1, Math.ceil(filteredQueue.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedQueue = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredQueue.slice(start, start + PAGE_SIZE);
  }, [filteredQueue, safePage]);

  const todayFormatted = useMemo(() => {
    try {
      return new Intl.DateTimeFormat("ar-EG-u-nu-latn", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date());
    } catch {
      return "";
    }
  }, []);

  function handleExportCsv() {
    downloadAuditLogsCsv(auditLogs);
    setExportedCsv(true);
    setTimeout(() => setExportedCsv(false), 2000);
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <div className="flex items-center justify-between">
          <div className="h-12 w-52 animate-pulse rounded-xl bg-[#E8EDF4]" />
          <div className="h-11 w-40 animate-pulse rounded-full bg-[#DCE4F0]" />
        </div>
        <div className="grid grid-cols-1 gap-[18px] lg:grid-cols-[42fr_58fr]">
          <div className="h-[210px] animate-pulse rounded-[26px] bg-white" />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="h-[100px] animate-pulse rounded-[22px] bg-[#FDF2F5]" />
            <div className="h-[100px] animate-pulse rounded-[22px] bg-white" />
            <div className="h-[100px] animate-pulse rounded-[22px] bg-[#ECF8F2]" />
            <div className="h-[100px] animate-pulse rounded-[22px] bg-[#112D4E]/85" />
          </div>
        </div>
        <div className="h-[290px] animate-pulse rounded-[26px] bg-white" />
      </div>
    );
  }

  const totalPending =
    stats?.pending_approvals_count ?? pendingApprovals.length;
  const studentsCount = stats?.students_count ?? 0;
  const parentsCount = stats?.parents_count ?? 0;

  return (
    <>
      {/* 1. MINIMAL TOP HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] leading-[1.3] font-bold text-[#112D4E]">
            نظرة عامة
          </h1>
          <p className="mt-1 text-[13.5px] font-normal text-[#5A6B7C]">
            {todayFormatted}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <AdminNotificationBell />

          <Link
            href="/admin/settings"
            className="inline-flex h-[46px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#112D4E] px-5 text-[14px] font-bold text-white shadow-[0_8px_20px_-8px_rgba(17,45,78,0.32)] transition-colors hover:bg-[#193d68]"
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
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <span>إعدادات المنصة</span>
          </Link>
        </div>
      </header>

      {error && (
        <div className="rounded-2xl border border-[#FECDD3] bg-[#FDF2F5] px-4 py-3 text-[13.5px] font-semibold text-[#BE123C]">
          {error}
        </div>
      )}

      {/* 2. TOP HERO ASYMMETRIC BENTO MOSAIC (42% Right Spotlight | 58% Left 2x2 Grid, 18px gap) */}
      <section
        aria-label="ملخص الإدارة والمؤشرات"
        className="grid grid-cols-1 items-stretch gap-[18px] lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]"
      >
        {/* RIGHT 42%: Full-Height Spotlight Card */}
        <article
          className="flex flex-col items-center gap-5 rounded-[26px] border border-[#112D4E]/[0.06] p-6 shadow-[0_12px_32px_-10px_rgba(17,45,78,0.07)] sm:flex-row sm:items-stretch"
          style={{
            background: "linear-gradient(180deg, #F3F6FA 0%, #FFFFFF 100%)",
          }}
        >
          {/* Visual Accent Block (132px x 156px, Cream-Amber gradient) */}
          <div
            className="flex min-h-[156px] w-[132px] shrink-0 flex-col items-center justify-center self-center rounded-[20px] border border-[#F59E0B]/[0.22] p-3 text-center sm:h-auto sm:self-stretch"
            style={{
              background: "linear-gradient(155deg, #FEF3C7 0%, #FFFDF5 100%)",
            }}
          >
            <div
              className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl"
              style={{
                background: "linear-gradient(145deg, #FFFFFF 0%, #FEF3C7 100%)",
                boxShadow:
                  "0 6px 14px -4px rgba(180, 83, 9, 0.22), inset 0 1px 1px #FFFFFF",
              }}
              aria-hidden="true"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#B45309"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <polyline points="12 7 12 12 15.5 14" />
              </svg>
            </div>
            <span className="text-[38px] leading-[1.05] font-bold tabular-nums text-[#112D4E]">
              {totalPending}
            </span>
            <span className="mt-1.5 text-[12px] font-semibold text-[#92400E]">
              طلبات معلّقة
            </span>
          </div>

          {/* Left Content Stack */}
          <div className="flex w-full min-w-0 flex-1 flex-col justify-center py-1 text-center sm:text-right">
            <h2 className="text-[22px] leading-[1.3] font-bold text-[#112D4E]">
              طلبات بانتظار قرارك
            </h2>
            <p className="mt-2 text-[14px] leading-[1.55] font-normal text-[#5A6B7C]">
              {totalPending === 0
                ? "لا توجد طلبات تفعيل معلّقة حالياً"
                : `${pendingTeachersCount} مدرسين · ${pendingAgentsCount} وكلاء جاهزون للمراجعة`}
            </p>

            <div className="mt-5 flex items-center justify-center sm:justify-start">
              <Link
                href="/admin/approvals"
                className="inline-flex h-[44px] items-center justify-center gap-2 rounded-full bg-[#112D4E] px-5 text-[13.5px] font-bold text-white transition-opacity hover:opacity-95"
              >
                <span>فتح طابور الموافقات</span>
                <span aria-hidden="true">←</span>
              </Link>
            </div>
          </div>
        </article>

        {/* LEFT 58%: 2x2 Pastel & Deep Navy Bento Grid */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {/* Top-Right Tile: Soft Blush-Pink #FDF2F5 */}
          <article className="flex flex-col justify-between gap-3 rounded-[22px] bg-[#FDF2F5] p-5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[13.5px] font-semibold text-[#5A6B7C]">
                المدرسون المفعّلون
              </p>
              <div
                className="flex h-5 shrink-0 items-end gap-1"
                aria-hidden="true"
              >
                <span className="h-[8px] w-1.5 rounded-full bg-[#E8B4C6]" />
                <span className="h-[12px] w-1.5 rounded-full bg-[#E8B4C6]" />
                <span className="h-[10px] w-1.5 rounded-full bg-[#E8B4C6]" />
                <span className="h-[15px] w-1.5 rounded-full bg-[#D88EA7]" />
                <span className="h-[13px] w-1.5 rounded-full bg-[#D88EA7]" />
                <span className="h-[20px] w-1.5 rounded-full bg-[#112D4E]" />
              </div>
            </div>
            <div>
              <p className="text-[26px] leading-[1.2] font-bold tabular-nums text-[#112D4E]">
                {activeTeachersCount} مدرس
              </p>
              <p className="mt-1 text-[12.5px] font-semibold tabular-nums text-[#14532D]">
                إجمالي المدرسين: {stats?.teachers_count ?? 0}
              </p>
            </div>
          </article>

          {/* Top-Left Tile: Crisp White #FFFFFF */}
          <article className="flex flex-col justify-between gap-3 rounded-[22px] border border-[#E2E7F0] bg-white p-5 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_10px_28px_-10px_rgba(17,45,78,0.05)]">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[13.5px] font-semibold text-[#5A6B7C]">
                الوكلاء المفعّلون
              </p>
              <span
                className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#EBF3FA] text-[#3F72AF]"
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
                  <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                  <rect width="20" height="14" x="2" y="6" rx="2" />
                </svg>
              </span>
            </div>
            <div>
              <p className="text-[26px] leading-[1.2] font-bold tabular-nums text-[#112D4E]">
                {activeAgentsCount} وكيل
              </p>
              <p className="mt-1 text-[12.5px] font-normal text-[#5A6B7C]">
                حسابات نشطة
              </p>
            </div>
          </article>

          {/* Bottom-Right Tile: Soft Mint-Green #ECF8F2 */}
          <article className="flex flex-col justify-between gap-3 rounded-[22px] bg-[#ECF8F2] p-5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[13.5px] font-semibold text-[#14532D]">
                الطلاب وأولياء الأمور
              </p>
              <span
                className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-white text-[#15803D]"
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
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </span>
            </div>
            <div>
              <p className="text-[26px] leading-[1.2] font-bold tabular-nums text-[#112D4E]">
                {studentsCount + parentsCount} حساب
              </p>
              <p className="mt-1 text-[12.5px] font-normal tabular-nums text-[#14532D]">
                {studentsCount} طالب · {parentsCount} ولي أمر
              </p>
            </div>
          </article>

          {/* Bottom-Left Tile: Matte Deep Navy #112D4E Dark Anchor Card */}
          <article
            className="flex flex-col justify-between gap-3 rounded-[22px] p-5 text-white shadow-[0_14px_28px_-10px_rgba(17,45,78,0.28)]"
            style={{
              backgroundColor: "#112D4E",
              backgroundImage:
                "linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-[#9FB4CC]">
                  حالة الأمان والتدقيق
                </p>
                <p className="mt-1.5 text-[18px] leading-[1.3] font-bold text-white">
                  سجل العمليات محمي ومفعّل
                </p>
              </div>
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white/[0.12] text-white"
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
                  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link
                href="/admin/audit-logs"
                className="inline-flex h-[32px] items-center justify-center gap-1.5 rounded-full bg-white/[0.12] px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-white/20"
              >
                <span>سجل التدقيق</span>
              </Link>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex h-[32px] cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-white/[0.12] px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-white/20"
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
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" x2="12" y1="15" y2="3" />
                </svg>
                <span>{exportedCsv ? "تم التصدير ✓" : "تصدير CSV"}</span>
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* 3. MODERN SAAS TABLE CARD BELOW (طلبات بانتظار المراجعة) */}
      <section
        aria-labelledby="pending-queue-heading"
        className="rounded-[26px] border border-[#112D4E]/[0.07] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.04),0_16px_40px_-12px_rgba(17,45,78,0.07)]"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2
            id="pending-queue-heading"
            className="text-[18px] leading-[1.35] font-bold text-[#112D4E]"
          >
            طلبات بانتظار المراجعة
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
                value={queueSearch}
                onChange={(e) => {
                  setQueueSearch(e.target.value);
                  setPage(1);
                }}
                aria-label="ابحث بالاسم أو الكود"
                placeholder="ابحث بالاسم أو الكود..."
                className="h-[38px] w-[230px] rounded-full border border-transparent bg-[#F4F6FA] pr-10 pl-4 text-right text-[13px] text-[#112D4E] transition-colors placeholder:text-[#5A6B7C] focus:border-[#3F72AF] focus:bg-white focus:ring-3 focus:ring-[#3F72AF]/15 focus:outline-none"
              />
            </div>

            <div className="relative flex items-center">
              <select
                aria-label="تصفية حسب الدور"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value as "all" | "teacher" | "agent");
                  setPage(1);
                }}
                className="h-[38px] cursor-pointer appearance-none rounded-full border border-[#E2E7F0] bg-white pr-4 pl-9 text-right text-[13px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:ring-3 focus:ring-[#3F72AF]/15 focus:outline-none"
              >
                <option value="all">كل الأدوار</option>
                <option value="teacher">مدرس</option>
                <option value="agent">وكيل</option>
              </select>
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#5A6B7C]"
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
        </div>

        {/* Clean 5-column RTL Modern SaaS Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-right">
            <thead>
              <tr className="bg-[#F8FAFC]">
                <th className="rounded-r-[12px] px-4 py-3 text-[12.5px] font-semibold text-[#475569]">
                  الاسم
                </th>
                <th className="px-4 py-3 text-[12.5px] font-semibold text-[#475569]">
                  الدور
                </th>
                <th className="px-4 py-3 text-[12.5px] font-semibold text-[#475569]">
                  الكود
                </th>
                <th className="px-4 py-3 text-[12.5px] font-semibold text-[#475569]">
                  تاريخ الطلب
                </th>
                <th className="rounded-l-[12px] px-4 py-3 text-left text-[12.5px] font-semibold text-[#475569]">
                  الإجراء
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {pagedQueue.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-12 text-center text-[14px] font-semibold text-[#5A6B7C]"
                  >
                    {pendingApprovals.length === 0
                      ? "لا توجد طلبات معلّقة حالياً."
                      : "لا توجد طلبات مطابقة للبحث الحالي."}
                  </td>
                </tr>
              ) : (
                pagedQueue.map((item) => {
                  const person = userMap.get(
                    `${item.target_type}:${item.target_id}`,
                  );
                  const isAgent = item.target_type === "agent";
                  const code =
                    person?.agent_code ??
                    person?.teacher_code ??
                    "قيد الإصدار";
                  const monogram = getArabicMonogram(person?.name);

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[#F9FBFD]"
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                              isAgent
                                ? "bg-[#EEF0FC] text-[#5562B5]"
                                : "bg-[#EBF3FA] text-[#3F72AF]"
                            }`}
                          >
                            {monogram}
                          </span>
                          <span className="text-[14px] font-bold text-[#112D4E]">
                            {person?.name ?? "طلب مسجّل"}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold ${
                            isAgent
                              ? "bg-[#EEF0FC] text-[#5562B5]"
                              : "bg-[#EBF3FA] text-[#3F72AF]"
                          }`}
                        >
                          {isAgent ? "وكيل" : "مدرس"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          dir="ltr"
                          className="inline-block rounded-lg bg-[#F4F6FA] px-2.5 py-1 font-mono text-[12.5px] font-semibold tabular-nums text-[#112D4E]"
                        >
                          {code}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-[13.5px] font-normal whitespace-nowrap text-[#5A6B7C]">
                        {formatRelativeOrDateAr(item.created_at)}
                      </td>

                      <td className="px-4 py-3.5 text-left whitespace-nowrap">
                        <Link
                          href={`/admin/approvals?selected=${item.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF3FA] px-4 py-1.5 text-[13px] font-semibold text-[#112D4E] transition-colors hover:bg-[#DCE8F5]"
                        >
                          <span>مراجعة</span>
                          <span aria-hidden="true">←</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Clean RTL Pagination Footer */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF2F6] pt-4">
          <p className="text-[13px] font-normal tabular-nums text-[#5A6B7C]">
            {filteredQueue.length === 0
              ? "عرض 0 من أصل 0 طلبات"
              : `عرض ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(
                  safePage * PAGE_SIZE,
                  filteredQueue.length,
                )} من أصل ${filteredQueue.length} طلبات`}
          </p>

          <nav
            aria-label="ترقيم صفحات الطلبات"
            className="flex items-center gap-1.5"
          >
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="الصفحة السابقة"
              className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-[#F4F6FA] text-[#5A6B7C] disabled:cursor-not-allowed disabled:opacity-60"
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

            {Array.from({ length: totalPages }).map((_, idx) => {
              const p = idx + 1;
              const active = p === safePage;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-[10px] text-[13px] tabular-nums transition-colors ${
                    active
                      ? "bg-[#112D4E] font-bold text-white"
                      : "border border-[#E2E7F0] bg-white font-medium text-[#112D4E] hover:bg-[#F4F6FA]"
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="الصفحة التالية"
              className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[10px] border border-[#E2E7F0] bg-white text-[#112D4E] hover:bg-[#F4F6FA] disabled:cursor-not-allowed disabled:opacity-60"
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
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
          </nav>
        </div>
      </section>
    </>
  );
}
