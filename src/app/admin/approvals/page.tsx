"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAdminShell } from "@/components/admin/AdminShell";
import {
  approveAgent,
  approveTeacher,
  formatRelativeOrDateAr,
  getAdminApprovals,
  getAdminUsers,
  getArabicMonogram,
  rejectAgent,
  rejectTeacher,
  type AdminUserRecord,
  type ApprovalRequestItem,
} from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";
import type { PayoutMode } from "@/lib/api/types";

const PAGE_SIZE = 5;

function ApprovalsQueueContent() {
  const searchParams = useSearchParams();
  const initialSelectedId = searchParams.get("selected");
  const { refreshStats } = useAdminShell();

  const [filterType, setFilterType] = useState<"all" | "teacher" | "agent">(
    "all",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [approvals, setApprovals] = useState<ApprovalRequestItem[]>([]);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId,
  );
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [page, setPage] = useState(1);

  const [payoutMode, setPayoutMode] =
    useState<PayoutMode>("DIRECT_TO_TEACHERS");
  const [rejectionReason, setRejectionReason] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isActing, setIsActing] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadQueue = useCallback(async () => {
    setIsLoading(true);
    try {
      const [aRes, uRes] = await Promise.all([
        getAdminApprovals(),
        getAdminUsers(),
      ]);
      const items = (aRes.items ?? []).filter(
        (i) => !i.status || i.status.toUpperCase().startsWith("PENDING"),
      );
      setApprovals(items);
      setUsers(uRes ?? []);
      setSelectedId((prev) => {
        if (prev && items.some((i) => i.id === prev)) return prev;
        return items[0]?.id ?? null;
      });
    } catch {
      setFeedback({
        type: "error",
        text: "تعذر تحميل طابور الموافقات.",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const userMap = useMemo(() => {
    const map = new Map<string, AdminUserRecord>();
    for (const u of users) {
      map.set(`${u.guard}:${u.id}`, u);
    }
    return map;
  }, [users]);

  const counts = useMemo(() => {
    const teachers = approvals.filter((i) => i.target_type === "teacher").length;
    const agents = approvals.filter((i) => i.target_type === "agent").length;
    return { all: approvals.length, teachers, agents };
  }, [approvals]);

  const filteredApprovals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return approvals.filter((item) => {
      if (filterType !== "all" && item.target_type !== filterType) return false;
      if (!q) return true;
      const person = userMap.get(`${item.target_type}:${item.target_id}`);
      const hay = [
        person?.name,
        person?.email_normalized,
        person?.phone_e164,
        person?.agent_code,
        person?.teacher_code,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [approvals, filterType, searchQuery, userMap]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredApprovals.length / PAGE_SIZE),
  );
  const safePage = Math.min(page, totalPages);
  const pagedApprovals = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredApprovals.slice(start, start + PAGE_SIZE);
  }, [filteredApprovals, safePage]);

  const selectedItem = useMemo(() => {
    if (!drawerOpen || filteredApprovals.length === 0) return null;
    return (
      filteredApprovals.find((i) => i.id === selectedId) ??
      filteredApprovals[0] ??
      null
    );
  }, [drawerOpen, filteredApprovals, selectedId]);

  const selectedPerson = selectedItem
    ? userMap.get(`${selectedItem.target_type}:${selectedItem.target_id}`)
    : undefined;

  async function handleApprove() {
    if (!selectedItem) return;
    setFeedback(null);
    setIsActing(true);
    try {
      if (selectedItem.target_type === "agent") {
        await approveAgent(selectedItem.target_id, payoutMode);
        setFeedback({
          type: "success",
          text: `تم اعتماد وتفعيل حساب الوكيل (${selectedPerson?.name ?? ""}) وإصدار كود الإحالة بنجاح.`,
        });
      } else {
        await approveTeacher(selectedItem.target_id);
        setFeedback({
          type: "success",
          text: `تم اعتماد وتفعيل المدرس (${selectedPerson?.name ?? ""}) ونشره في الدليل.`,
        });
      }
      setRejectionReason("");
      await Promise.all([loadQueue(), refreshStats()]);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "تعذر تنفيذ الاعتماد.",
      });
    } finally {
      setIsActing(false);
    }
  }

  async function handleReject() {
    if (!selectedItem) return;
    const reason = rejectionReason.trim();
    if (reason.length < 3) {
      setFeedback({
        type: "error",
        text: "سبب الرفض إلزامي (3 أحرف على الأقل).",
      });
      return;
    }

    setFeedback(null);
    setIsActing(true);
    try {
      if (selectedItem.target_type === "agent") {
        await rejectAgent(selectedItem.target_id, reason);
      } else {
        await rejectTeacher(selectedItem.target_id, reason);
      }
      setFeedback({
        type: "success",
        text: `تم رفض طلب (${selectedPerson?.name ?? ""}).`,
      });
      setRejectionReason("");
      await Promise.all([loadQueue(), refreshStats()]);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "تعذر تنفيذ الرفض.",
      });
    } finally {
      setIsActing(false);
    }
  }

  const tabs = [
    { id: "all" as const, label: `الكل (${counts.all})` },
    { id: "teacher" as const, label: `المدرسون (${counts.teachers})` },
    { id: "agent" as const, label: `الوكلاء (${counts.agents})` },
  ];

  return (
    <div className="flex min-h-full flex-col lg:flex-row">
      {/* 1. CENTER QUEUE AREA */}
      <div className="min-w-0 flex-1 p-5 sm:p-6 lg:p-7">
        <div className="mx-auto flex max-w-[1140px] flex-col gap-5">
          {/* Minimal Top Header (26px bold #112D4E) */}
          <header>
            <h1 className="text-[26px] leading-[1.3] font-bold text-[#112D4E]">
              طابور الموافقات
            </h1>
          </header>

          {feedback && (
            <div
              role="alert"
              className={`rounded-2xl border px-4 py-3 text-[13.5px] font-semibold ${
                feedback.type === "success"
                  ? "border-[#CBE0D5] bg-[#EEF8F1] text-[#15803D]"
                  : "border-[#FECDD3] bg-[#FDF2F5] text-[#BE123C]"
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Filter & Search Bar (RTL flex, space-between) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Right: Segmented filter pills */}
            <div
              role="tablist"
              aria-label="تصفية الطلبات حسب الدور"
              className="inline-flex items-center gap-1 rounded-full border border-[#E2E7F0] bg-white p-1"
            >
              {tabs.map((tab) => {
                const active = filterType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setFilterType(tab.id);
                      setPage(1);
                    }}
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-[13px] tabular-nums transition-colors ${
                      active
                        ? "bg-[#112D4E] font-bold text-white"
                        : "font-semibold text-[#52657A] hover:bg-[#EEF2F7]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Left: Soft #F4F6FA rounded-pill search input */}
            <div className="relative w-full sm:w-60">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="ابحث بالاسم أو الكود..."
                aria-label="ابحث بالاسم أو الكود"
                className="h-[40px] w-full rounded-full border border-transparent bg-[#F4F6FA] pr-10 pl-4 text-right text-[13px] text-[#112D4E] transition-colors placeholder:text-[#5A6B7C] focus:border-[#3F72AF] focus:bg-white focus:ring-3 focus:ring-[#3F72AF]/15 focus:outline-none"
              />
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#5A6B7C]"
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
            </div>
          </div>

          {/* Clean RTL Modern SaaS Table Card (#FFFFFF, 24px radius) */}
          <div className="rounded-[24px] border border-[#112D4E]/[0.07] bg-white p-5 shadow-[0_1px_3px_rgba(17,45,78,0.04),0_16px_40px_-12px_rgba(17,45,78,0.07)]">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-right">
                <thead>
                  <tr className="bg-[#F8FAFC]">
                    <th className="rounded-r-[12px] px-3.5 py-3 text-[12.5px] font-semibold text-[#475569]">
                      المتقدم
                    </th>
                    <th className="px-3.5 py-3 text-[12.5px] font-semibold text-[#475569]">
                      الدور
                    </th>
                    <th className="px-3.5 py-3 text-[12.5px] font-semibold text-[#475569]">
                      الكود
                    </th>
                    <th className="rounded-l-[12px] px-3.5 py-3 text-[12.5px] font-semibold text-[#475569]">
                      تاريخ الطلب
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {isLoading ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-14 text-center text-[13.5px] text-[#5A6B7C]"
                      >
                        جاري تحميل طابور الموافقات...
                      </td>
                    </tr>
                  ) : pagedApprovals.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-14 text-center">
                        <p className="text-[15px] font-bold text-[#112D4E]">
                          {approvals.length === 0
                            ? "لا توجد طلبات معلّقة حالياً"
                            : "لا توجد طلبات مطابقة للبحث"}
                        </p>
                        <p className="mt-1 text-[13px] text-[#5A6B7C]">
                          {approvals.length === 0
                            ? "عند تسجيل وكيل أو مدرس جديد سيظهر طلبه هنا فوراً للمراجعة."
                            : "جرّب تغيير فلتر الدور أو كلمة البحث."}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    pagedApprovals.map((item) => {
                      const person = userMap.get(
                        `${item.target_type}:${item.target_id}`,
                      );
                      const isSelected = selectedItem?.id === item.id;
                      const isAgent = item.target_type === "agent";
                      const code =
                        person?.agent_code ??
                        person?.teacher_code ??
                        "قيد الإصدار";
                      const monogram = getArabicMonogram(person?.name);

                      return (
                        <tr
                          key={item.id}
                          onClick={() => {
                            setSelectedId(item.id);
                            setDrawerOpen(true);
                            setRejectionReason("");
                            setFeedback(null);
                          }}
                          className={`h-[60px] cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-[#EBF3FA] shadow-[inset_-3px_0_0_#3F72AF]"
                              : "hover:bg-[#F9F7F7]/60"
                          }`}
                        >
                          <td className="px-3.5 whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                                  isAgent
                                    ? "bg-[#EEF0FC] text-[#5562B5]"
                                    : "bg-[#DDEAF7] text-[#2C5A8F]"
                                }`}
                              >
                                {monogram}
                              </span>
                              <span className="text-[14px] font-bold text-[#112D4E]">
                                {person?.name ?? "طلب مسجّل"}
                              </span>
                            </div>
                          </td>

                          <td className="px-3.5 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold ${
                                isSelected
                                  ? isAgent
                                    ? "bg-white text-[#5562B5]"
                                    : "bg-white text-[#2C5A8F]"
                                  : isAgent
                                    ? "bg-[#EEF0FC] text-[#5562B5]"
                                    : "bg-[#EBF3FA] text-[#2C5A8F]"
                              }`}
                            >
                              {isAgent ? "وكيل" : "مدرس"}
                            </span>
                          </td>

                          <td className="px-3.5 whitespace-nowrap">
                            <span
                              dir="ltr"
                              className={`inline-block rounded-lg px-2.5 py-1 font-mono text-[12.5px] font-semibold tabular-nums text-[#112D4E] ${
                                isSelected ? "bg-white" : "bg-[#F4F6FA]"
                              }`}
                            >
                              {code}
                            </span>
                          </td>

                          <td className="px-3.5 text-[13px] font-normal whitespace-nowrap text-[#5A6B7C]">
                            {formatRelativeOrDateAr(item.created_at)}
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
                {filteredApprovals.length === 0
                  ? "عرض 0 من أصل 0 طلبات"
                  : `عرض ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(
                      safePage * PAGE_SIZE,
                      filteredApprovals.length,
                    )} من أصل ${filteredApprovals.length} طلبات`}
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
                          : "border border-[#E2E7F0] bg-white font-medium text-[#112D4E] hover:bg-[#EEF2F7]"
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
                  className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[10px] border border-[#E2E7F0] bg-white text-[#112D4E] hover:bg-[#EEF2F7] disabled:cursor-not-allowed disabled:opacity-60"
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
          </div>
        </div>
      </div>

      {/* 2. LEFT FLOATING REVIEW DRAWER (420px, #FFFFFF, 26px radius on #F9F7F7 canvas) */}
      {selectedItem && (
        <div className="flex w-full shrink-0 items-stretch p-5 lg:w-[444px] lg:py-6 lg:pr-0 lg:pl-6">
          <aside
            aria-label="تفاصيل مراجعة الطلب"
            className="flex w-full flex-col justify-between overflow-hidden rounded-[26px] border border-[#112D4E]/[0.07] bg-white shadow-[0_12px_36px_-10px_rgba(17,45,78,0.08)] lg:w-[420px]"
          >
            <div>
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-3 border-b border-[#EEF2F6] px-[22px] py-5">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center text-[15px] font-bold ${
                      selectedItem.target_type === "agent"
                        ? "rounded-[14px] bg-[#EEF0FC] text-[#5562B5]"
                        : "rounded-full bg-[#EBF3FA] text-[#2C5A8F]"
                    }`}
                    aria-hidden="true"
                  >
                    {getArabicMonogram(selectedPerson?.name)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-[17px] leading-[1.35] font-bold text-[#112D4E]">
                        {selectedPerson?.name ?? "تفاصيل الطلب"}
                      </h2>
                      <span
                        className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
                          selectedItem.target_type === "agent"
                            ? "bg-[#EEF0FC] text-[#5562B5]"
                            : "bg-[#EBF3FA] text-[#2C5A8F]"
                        }`}
                      >
                        {selectedItem.target_type === "agent" ? "وكيل" : "مدرس"}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span
                        dir="ltr"
                        className="font-mono text-[12px] font-semibold tabular-nums text-[#112D4E]"
                      >
                        {selectedPerson?.agent_code ??
                          selectedPerson?.teacher_code ??
                          "بانتظار إصدار الكود"}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="إغلاق لوحة المراجعة"
                  className="flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F4F6FA] text-[#52657A] transition-colors hover:bg-[#EEF2F7]"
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
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex flex-col gap-[18px] px-[22px] py-[18px]">
                {/* Teacher Specialty Section */}
                {selectedItem.target_type === "teacher" && (
                  <section aria-labelledby="drawer-specs-label">
                    <h3
                      id="drawer-specs-label"
                      className="mb-2 text-[13.5px] font-bold text-[#112D4E]"
                    >
                      التخصص والمناهج
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-[#EBF3FA] px-3 py-1.5 text-[12.5px] font-semibold text-[#112D4E]">
                        {selectedPerson?.specialty ?? "مدرس عام"}
                      </span>
                      <span className="rounded-full bg-[#ECF8F2] px-3 py-1.5 text-[12.5px] font-semibold text-[#14532D]">
                        منصة مكان
                      </span>
                    </div>
                  </section>
                )}

                {/* Contact Info Section */}
                <section aria-labelledby="drawer-contact-label">
                  <h3
                    id="drawer-contact-label"
                    className="mb-2 text-[13.5px] font-bold text-[#112D4E]"
                  >
                    بيانات التواصل
                  </h3>
                  <div className="flex flex-col gap-3 rounded-[18px] bg-[#F9F7F7] p-4">
                    <div>
                      <p className="text-[12px] font-normal text-[#5A6B7C]">
                        البريد الإلكتروني
                      </p>
                      <p
                        dir="ltr"
                        className="mt-0.5 text-right text-[13.5px] font-bold text-[#112D4E]"
                      >
                        {selectedPerson?.email_normalized ?? "—"}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 border-t border-[#E2E7F0] pt-2.5">
                      <div>
                        <p className="text-[12px] font-normal text-[#5A6B7C]">
                          واتساب
                        </p>
                        <p
                          dir="ltr"
                          className="mt-0.5 text-right text-[13.5px] font-bold tabular-nums text-[#112D4E]"
                        >
                          {selectedPerson?.phone_e164 ?? "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[12px] font-normal text-[#5A6B7C]">
                          {selectedItem.target_type === "agent"
                            ? "العدد المتوقع للمدرسين"
                            : "تاريخ الطلب"}
                        </p>
                        <p className="mt-0.5 text-[13.5px] font-bold tabular-nums text-[#112D4E]">
                          {selectedItem.target_type === "agent"
                            ? (selectedPerson?.expected_teachers_count ?? "—")
                            : formatRelativeOrDateAr(selectedItem.created_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Agent Payout Mode Selector */}
                {selectedItem.target_type === "agent" && (
                  <section aria-labelledby="payout-mode-label">
                    <label
                      id="payout-mode-label"
                      htmlFor="payout-mode-select"
                      className="mb-2 block text-[14px] font-bold text-[#112D4E]"
                    >
                      نظام الصرف (مطلوب عند الاعتماد)
                    </label>
                    <div className="relative">
                      <select
                        id="payout-mode-select"
                        value={payoutMode}
                        onChange={(e) =>
                          setPayoutMode(e.target.value as PayoutMode)
                        }
                        className="h-[50px] w-full cursor-pointer appearance-none rounded-[16px] border border-[#112D4E]/[0.07] bg-[#F4F6FA] pr-4 pl-10 text-right text-[13.5px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:ring-3 focus:ring-[#3F72AF]/15 focus:outline-none"
                      >
                        <option value="DIRECT_TO_TEACHERS">
                          مباشرة للمدرسين
                        </option>
                        <option value="VIA_AGENT">
                          عبر الوكيل / الأكاديمية
                        </option>
                      </select>
                      <svg
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52657A]"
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
                  </section>
                )}

                {/* Rejection Reason Box (Blush #FDF2F5 per Stitch) */}
                <section
                  aria-labelledby="rejection-reason-label"
                  className="rounded-[18px] border border-[#FECDD3] bg-[#FDF2F5] p-4"
                >
                  <label
                    id="rejection-reason-label"
                    htmlFor="rejection-reason-input"
                    className="mb-2 block text-right text-[13px] font-bold text-[#BE123C]"
                  >
                    سبب الرفض (إلزامي عند الرفض)
                  </label>
                  <textarea
                    id="rejection-reason-input"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="اكتب سبباً واضحاً يُرسل للمتقدم..."
                    className="h-[76px] w-full resize-none rounded-[12px] border border-[#FECDD3] bg-white px-3.5 py-2.5 text-right text-[13px] leading-[1.55] text-[#112D4E] placeholder:text-[#5A6B7C] focus:border-[#BE123C] focus:ring-3 focus:ring-[#BE123C]/12 focus:outline-none"
                  />
                </section>
              </div>
            </div>

            {/* Sticky Bottom Decision Bar */}
            <div className="flex items-center gap-[10px] border-t border-[#EEF2F6] bg-white px-[22px] py-4">
              <button
                type="button"
                disabled={isActing}
                onClick={handleApprove}
                className="inline-flex h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0F766E] text-[13.5px] font-bold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                <span>
                  {selectedItem.target_type === "agent"
                    ? "اعتماد وتفعيل الوكيل"
                    : "اعتماد وتفعيل الحساب"}
                </span>
              </button>

              <button
                type="button"
                disabled={isActing}
                onClick={handleReject}
                className="inline-flex h-[48px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#FECDD3] bg-[#FDF2F5] px-5 text-[13.5px] font-semibold text-[#BE123C] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                رفض الطلب
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function AdminApprovalsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-7">
          <div className="h-64 animate-pulse rounded-3xl border border-[#E5ECF4] bg-white" />
        </div>
      }
    >
      <ApprovalsQueueContent />
    </Suspense>
  );
}
