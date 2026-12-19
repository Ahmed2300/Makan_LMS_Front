"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminNotificationBell } from "@/components/admin/AdminWidgets";
import {
  downloadAuditLogsCsv,
  getAdminAuditLogs,
  getArabicMonogram,
  type AuditLogItem,
  type PaginatedMeta,
} from "@/lib/api/admin";

const ACTION_DETAILS_AR: Record<string, string> = {
  "admin.profile.avatar_updated": "تم تحديث صورة الملف الشخصي لمدير النظام",
  "admin.profile.cover_updated": "تم تحديث صورة الغلاف لمدير النظام",
  "admin.profile.updated": "تم تحديث بيانات الملف الشخصي لمدير النظام",
  "agent.profile.avatar_updated": "تم تحديث صورة الملف الشخصي للوكيل",
  "agent.profile.cover_updated": "تم تحديث صورة الغلاف للوكيل",
  "agent.profile.updated": "تم تحديث بيانات الملف الشخصي للوكيل",
  "teacher.profile.updated": "تم تحديث بيانات الملف الشخصي للمدرس",
  "teacher.profile.avatar_updated": "تم تحديث صورة الملف الشخصي للمدرس",
  "auth.lockout_triggered": "إيقاف مؤقت للحساب بعد تكرار محاولات الدخول الخاطئة",
  "auth.login": "تم تسجيل الدخول بنجاح",
  "auth.login.success": "تم تسجيل الدخول بنجاح",
  "auth.login.failed": "محاولة تسجيل دخول ببيانات غير صحيحة",
  "auth.register.student": "تم إنشاء حساب طالب جديد",
  "auth.register.parent": "تم إنشاء حساب ولي أمر جديد",
  "auth.register.teacher": "تم تسجيل حساب مدرس جديد عبر رابط إحالة",
  "auth.register.agent": "تم تسجيل حساب وكيل تعليمي جديد",
  "teacher.approved": "تم اعتماد وتفعيل حساب المدرس",
  "agent.approved": "تم اعتماد وتفعيل حساب الوكيل",
  "account.activated": "تم اعتماد وتفعيل الحساب",
  "teacher.rejected": "تم رفض طلب تسجيل المدرس",
  "agent.rejected": "تم رفض طلب تسجيل الوكيل",
  "account.rejected": "تم رفض طلب الحساب",
  "account.suspended": "تم إيقاف الحساب مؤقتاً",
  "account.deleted": "تم حذف الحساب مؤقتاً",
  "account.soft_deleted": "تم حذف الحساب مؤقتاً",
  "student.password_reset_by_parent": "إعادة تعيين كلمة مرور الطالب بواسطة ولي الأمر",
  "account.password_updated": "تم تحديث كلمة مرور الحساب",
  "account.password_reset_by_admin": "تمت إعادة تعيين كلمة مرور المستخدم بواسطة الإدارة",
  "account.logout": "تم تسجيل الخروج من الحساب",
  "admin.created": "تمت إضافة مدير نظام جديد",
  "admin.user.created": "تمت إضافة مستخدم جديد بواسطة الإدارة",
  "admin.user.updated": "تم تعديل بيانات المستخدم بواسطة الإدارة",
  "admin.password_reset_by_admin": "تمت إعادة تعيين كلمة مرور مدير نظام",
  "admin.roles.synced": "تم تحديث صلاحيات ودور مدير النظام",
  "admin.settings.updated": "تم تحديث إعدادات المنصة",
};

const PAYOUT_MODE_AR: Record<string, string> = {
  DIRECT_TO_TEACHERS: "مباشرة للمدرسين",
  VIA_AGENT: "عبر الوكيل",
};

function formatActionDetailAr(log: AuditLogItem): string {
  if (typeof log.meta_json?.reason === "string" && log.meta_json.reason.trim()) {
    return `السبب: ${log.meta_json.reason.trim()}`;
  }
  if (typeof log.meta_json?.payout_mode === "string" && log.meta_json.payout_mode.trim()) {
    const mode = PAYOUT_MODE_AR[log.meta_json.payout_mode] ?? log.meta_json.payout_mode;
    return `نظام الصرف: ${mode}`;
  }
  const exact = ACTION_DETAILS_AR[log.action.toLowerCase()];
  if (exact) return exact;
  const info = classifyAction(log.action);
  return info.labelAr;
}

function classifyAction(action: string): {
  category: "approve" | "reject" | "update" | "disable" | "login" | "other";
  labelAr: string;
  pillBg: string;
  pillText: string;
  dotBg: string;
} {
  const a = action.toLowerCase();
  if (a.includes("approve") || a.includes("activate")) {
    return {
      category: "approve",
      labelAr: "اعتماد حساب",
      pillBg: "bg-[#EEF8F1]",
      pillText: "text-[#15803D]",
      dotBg: "bg-[#15803D]",
    };
  }
  if (a.includes("reject")) {
    return {
      category: "reject",
      labelAr: "رفض طلب",
      pillBg: "bg-[#FFF1F2]",
      pillText: "text-[#BE123C]",
      dotBg: "bg-[#E11D48]",
    };
  }
  if (a.includes("lockout")) {
    return {
      category: "disable",
      labelAr: "إيقاف مؤقت",
      pillBg: "bg-[#FEF7E6]",
      pillText: "text-[#B45309]",
      dotBg: "bg-[#B45309]",
    };
  }
  if (a.includes("suspend") || a.includes("delete") || a.includes("revoke")) {
    return {
      category: "disable",
      labelAr: "تعطيل حساب",
      pillBg: "bg-[#FEF7E6]",
      pillText: "text-[#B45309]",
      dotBg: "bg-[#B45309]",
    };
  }
  if (a.includes("avatar") || a.includes("cover")) {
    return {
      category: "update",
      labelAr: "تحديث صورة الحساب",
      pillBg: "bg-[#EEF2F7]",
      pillText: "text-[#2B5B94]",
      dotBg: "bg-[#3F72AF]",
    };
  }
  if (
    a.includes("setting") ||
    a.includes("subject") ||
    a.includes("curriculum") ||
    a.includes("password") ||
    a.includes("profile") ||
    a.includes("updated")
  ) {
    return {
      category: "update",
      labelAr: a.includes("profile") ? "تحديث الملف الشخصي" : "تعديل إعدادات",
      pillBg: "bg-[#EEF2F7]",
      pillText: "text-[#2B5B94]",
      dotBg: "bg-[#3F72AF]",
    };
  }
  if (a.includes("login") || a.includes("register")) {
    return {
      category: "login",
      labelAr: a.includes("register") ? "تسجيل حساب" : "تسجيل دخول آمن",
      pillBg: "bg-[#EEF3FA]",
      pillText: "text-[#112D4E]",
      dotBg: "bg-[#112D4E]",
    };
  }
  if (a.includes("create") || a.includes("add")) {
    return {
      category: "approve",
      labelAr: "إضافة حساب",
      pillBg: "bg-[#EEF8F1]",
      pillText: "text-[#15803D]",
      dotBg: "bg-[#15803D]",
    };
  }
  return {
    category: "other",
    labelAr: "إجراء نظام",
    pillBg: "bg-[#F4F6FA]",
    pillText: "text-[#4B607F]",
    dotBg: "bg-[#4B607F]",
  };
}

const TARGET_LABELS: Record<string, string> = {
  agent: "حساب وكيل",
  teacher: "حساب مدرس",
  student: "حساب طالب",
  parent: "حساب ولي أمر",
  admin: "بوابة الإدارة",
  subject: "قائمة المواد الدراسية",
  curriculum: "قائمة المناهج",
  platform_setting: "إعدادات المنصة",
};

const ACTOR_LABELS: Record<string, string> = {
  admin: "مدير النظام",
  agent: "وكيل معتمد",
  teacher: "مدرس",
  parent: "ولي أمر",
  student: "طالب",
  system: "النظام التلقائي",
};

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [meta, setMeta] = useState<PaginatedMeta | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [actionType, setActionType] = useState("all");
  const [actorFilter, setActorFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("all");

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    getAdminAuditLogs(page)
      .then((res) => {
        if (!active) return;
        setLogs(res.items ?? []);
        setMeta(res.meta);
      })
      .catch(() => {
        if (active) setError("تعذر تحميل سجل التدقيق.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page]);

  const actorOptions = useMemo(() => {
    const set = new Set<string>();
    for (const l of logs) {
      if (l.actor_type) set.add(l.actor_type);
    }
    return Array.from(set);
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const now = Date.now();
    return logs.filter((l) => {
      const info = classifyAction(l.action);
      if (actionType !== "all" && info.category !== actionType) return false;
      if (actorFilter !== "all" && l.actor_type !== actorFilter) return false;

      if (periodFilter !== "all" && l.created_at) {
        const ts = new Date(l.created_at).getTime();
        if (!Number.isNaN(ts)) {
          const days = (now - ts) / 86_400_000;
          if (periodFilter === "today" && days > 1) return false;
          if (periodFilter === "7d" && days > 7) return false;
          if (periodFilter === "30d" && days > 30) return false;
        }
      }

      if (!q) return true;
      return [
        l.action,
        info.labelAr,
        l.actor_type,
        l.actor_id,
        l.target_type,
        l.target_id,
        l.ip,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [logs, searchQuery, actionType, actorFilter, periodFilter]);

  function formatDateAndTime(iso?: string | null): {
    date: string;
    time: string;
  } {
    if (!iso) return { date: "—", time: "" };
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return { date: "—", time: "" };
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    const time = d.toLocaleTimeString("ar-EG", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return { date: `${day}/${month}/${year}`, time };
  }

  const lastPage = meta?.last_page ?? 1;
  const totalItems = meta?.total ?? filteredLogs.length;

  return (
    <>
      {/* 1. Header Row */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] leading-[1.35] font-bold text-[#112D4E]">
            سجل التدقيق
          </h1>
          <p className="mt-1 text-[14px] font-normal text-[#64748B]">
            سجل غير قابل للتعديل لجميع الإجراءات الإدارية والأمنية.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <AdminNotificationBell />

          <button
            type="button"
            onClick={() => downloadAuditLogsCsv(filteredLogs)}
            className="inline-flex h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-[12px] border border-[#DBE2EF] bg-white px-4 text-[13.5px] font-semibold text-[#112D4E] transition-colors hover:bg-[#F4F6FA]"
          >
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
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>
            <span>تصدير CSV</span>
          </button>
        </div>
      </header>

      {error && (
        <div className="rounded-2xl border border-[#FECDD3] bg-[#FDF2F5] px-4 py-3 text-[13.5px] font-semibold text-[#BE123C]">
          {error}
        </div>
      )}

      {/* 2. Single-Row Filter Bar (Search + 3 Dropdowns) */}
      <section
        aria-label="تصفية سجل التدقيق"
        className="grid grid-cols-1 items-center gap-3 rounded-[20px] border border-[#112D4E]/[0.08] bg-white px-[18px] py-[14px] shadow-[0_1px_3px_rgba(17,45,78,0.03),0_8px_24px_-10px_rgba(17,45,78,0.05)] lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]"
      >
        {/* Search input */}
        <div className="relative w-full">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث باسم المسؤول، الكود، أو العملية..."
            aria-label="ابحث باسم المسؤول، الكود، أو العملية"
            className="h-[42px] w-full rounded-[12px] border border-[#112D4E]/[0.08] bg-[#F4F6FA] pr-9 pl-3 text-right text-[13px] text-[#112D4E] transition-colors placeholder:text-[#5A6B7C] focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/15 focus:outline-none"
          />
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#5A6B7C]"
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

        {/* Dropdown 1: نوع العملية */}
        <div className="relative w-full">
          <select
            aria-label="نوع العملية"
            value={actionType}
            onChange={(e) => setActionType(e.target.value)}
            className="h-[42px] w-full cursor-pointer appearance-none rounded-[12px] border border-[#112D4E]/[0.08] bg-[#F4F6FA] pr-3.5 pl-9 text-right text-[13px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/15 focus:outline-none"
          >
            <option value="all">نوع العملية: الكل</option>
            <option value="approve">اعتماد حساب</option>
            <option value="reject">رفض طلب</option>
            <option value="update">تعديل إعدادات</option>
            <option value="disable">تعطيل حساب</option>
            <option value="login">تسجيل دخول</option>
          </select>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5A6B7C]"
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

        {/* Dropdown 2: المسؤول */}
        <div className="relative w-full">
          <select
            aria-label="المسؤول"
            value={actorFilter}
            onChange={(e) => setActorFilter(e.target.value)}
            className="h-[42px] w-full cursor-pointer appearance-none rounded-[12px] border border-[#112D4E]/[0.08] bg-[#F4F6FA] pr-3.5 pl-9 text-right text-[13px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/15 focus:outline-none"
          >
            <option value="all">المسؤول: الجميع</option>
            {actorOptions.map((actor) => (
              <option key={actor} value={actor}>
                {ACTOR_LABELS[actor] ?? actor}
              </option>
            ))}
          </select>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5A6B7C]"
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

        {/* Dropdown 3: الفترة الزمنية */}
        <div className="relative w-full">
          <select
            aria-label="الفترة الزمنية"
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value)}
            className="h-[42px] w-full cursor-pointer appearance-none rounded-[12px] border border-[#112D4E]/[0.08] bg-[#F4F6FA] pr-3.5 pl-9 text-right text-[13px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/15 focus:outline-none"
          >
            <option value="all">الفترة: كل السجل</option>
            <option value="today">اليوم</option>
            <option value="7d">آخر 7 أيام</option>
            <option value="30d">آخر 30 يوماً</option>
          </select>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5A6B7C]"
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

      {/* 3. Elevated 5-Column Audit Log Table */}
      <section
        aria-label="جدول سجل التدقيق"
        className="overflow-hidden rounded-[20px] border border-[#112D4E]/[0.08] bg-white shadow-[0_1px_3px_rgba(17,45,78,0.04),0_16px_40px_-12px_rgba(17,45,78,0.07)]"
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-right">
            <thead>
              <tr className="border-b border-[#112D4E]/[0.08] bg-[#F8FAFC]">
                <th className="px-5 py-4 text-[13px] font-bold whitespace-nowrap text-[#112D4E]">
                  التاريخ والوقت
                </th>
                <th className="px-5 py-4 text-[13px] font-bold whitespace-nowrap text-[#112D4E]">
                  المسؤول
                </th>
                <th className="px-5 py-4 text-[13px] font-bold whitespace-nowrap text-[#112D4E]">
                  نوع العملية
                </th>
                <th className="px-5 py-4 text-[13px] font-bold whitespace-nowrap text-[#112D4E]">
                  الهدف / الحساب
                </th>
                <th className="px-5 py-4 text-[13px] font-bold whitespace-nowrap text-[#112D4E]">
                  التفاصيل وعنوان IP
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#112D4E]/[0.06]">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-14 text-center text-[14px] text-[#5A6B7C]"
                  >
                    جاري تحميل سجل التدقيق...
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-14 text-center text-[14.5px] font-semibold text-[#5A6B7C]"
                  >
                    لا توجد عمليات مطابقة في سجل التدقيق.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const dt = formatDateAndTime(log.created_at);
                  const info = classifyAction(log.action);
                  const actorTitle =
                    ACTOR_LABELS[log.actor_type] ?? log.actor_type;
                  const targetTitle = log.target_type
                    ? (TARGET_LABELS[log.target_type] ?? log.target_type)
                    : "النظام";
                  const reasonDetail = formatActionDetailAr(log);

                  return (
                    <tr
                      key={log.id}
                      className="transition-colors hover:bg-[#F9FBFD]"
                    >
                      <td className="px-5 py-4 text-[13px] whitespace-nowrap tabular-nums text-[#112D4E]">
                        <div dir="ltr" className="text-right font-semibold">
                          {dt.date}
                        </div>
                        <div className="mt-0.5 text-xs text-[#5A6B7C]">
                          {dt.time}
                        </div>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EBF3FA] text-[12px] font-bold text-[#112D4E]">
                            {getArabicMonogram(actorTitle)}
                          </span>
                          <div>
                            <div className="text-[13.5px] font-bold text-[#112D4E]">
                              {actorTitle}
                            </div>
                            <div
                              dir="ltr"
                              className="text-right font-mono text-[12px] tabular-nums text-[#5A6B7C]"
                            >
                              {log.actor_id ? log.actor_id.slice(0, 8) : "SYS"}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-semibold ${info.pillBg} ${info.pillText}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${info.dotBg}`}
                          />
                          <span>{info.labelAr}</span>
                        </span>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="text-[13.5px] font-semibold text-[#112D4E]">
                          {targetTitle}
                        </div>
                        <div
                          dir="ltr"
                          className="mt-0.5 text-right font-mono text-[12px] tabular-nums text-[#3F72AF]"
                        >
                          {log.target_id ? log.target_id.slice(0, 12) : "—"}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-[13px] text-[#4B607F]">
                        <div className="text-right font-medium">
                          {reasonDetail}
                        </div>
                        <div
                          dir="ltr"
                          className="mt-0.5 text-right text-[12px] tabular-nums text-[#5A6B7C]"
                        >
                          IP: {log.ip ?? "127.0.0.1"}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 4. Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#112D4E]/[0.08] bg-white px-6 py-4">
          <p className="text-[13px] font-medium tabular-nums text-[#5A6B7C]">
            عرض{" "}
            <span className="font-bold text-[#112D4E]">
              {filteredLogs.length === 0 ? 0 : `1–${filteredLogs.length}`}
            </span>{" "}
            من أصل <span className="font-bold text-[#112D4E]">{totalItems}</span>{" "}
            عملية
          </p>

          <nav
            aria-label="ترقيم صفحات سجل التدقيق"
            className="flex items-center gap-1.5 tabular-nums"
          >
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-[36px] items-center justify-center rounded-[10px] bg-[#F4F6FA] px-3 text-[13px] font-semibold text-[#5A6B7C] disabled:cursor-not-allowed disabled:opacity-60"
            >
              السابق
            </button>
            <span className="inline-flex h-[36px] w-9 items-center justify-center rounded-[10px] bg-[#112D4E] text-[13px] font-bold text-white">
              {page}
            </span>
            <button
              type="button"
              disabled={page >= lastPage}
              onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
              className="inline-flex h-[36px] items-center justify-center rounded-[10px] bg-[#F4F6FA] px-3 text-[13px] font-semibold text-[#112D4E] transition-colors hover:bg-[#EEF2F7] disabled:cursor-not-allowed disabled:opacity-60"
            >
              التالي
            </button>
          </nav>
        </div>
      </section>
    </>
  );
}
