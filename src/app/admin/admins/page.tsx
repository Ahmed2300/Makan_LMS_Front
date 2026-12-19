"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AdminNotificationBell } from "@/components/admin/AdminWidgets";
import {
  activateAdminUser,
  createAdmin,
  getArabicMonogram,
  listAdmins,
  resetAdminAccountPassword,
  suspendAdminUser,
  syncAdminRoles,
  type AdminAccountRecord,
  type AdminRbacRole,
} from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";

const ROLE_META: Record<
  string,
  { label: string; pillClass: string; avatarClass: string }
> = {
  super_admin: {
    label: "مدير عام",
    pillClass: "bg-[#112D4E]/10 text-[#112D4E]",
    avatarClass: "bg-[#EBF3FA] text-[#112D4E]",
  },
  operations_manager: {
    label: "مدير عمليات",
    pillClass: "bg-[#EEF0FC] text-[#4F56B0]",
    avatarClass: "bg-[#EEF0FC] text-[#4F56B0]",
  },
  moderator: {
    label: "مدير عمليات",
    pillClass: "bg-[#EEF0FC] text-[#4F56B0]",
    avatarClass: "bg-[#EEF0FC] text-[#4F56B0]",
  },
  support_agent: {
    label: "دعم فني",
    pillClass: "bg-[#EAF7F0] text-[#15803D]",
    avatarClass: "bg-[#EAF7F0] text-[#15803D]",
  },
  support: {
    label: "دعم فني",
    pillClass: "bg-[#EAF7F0] text-[#15803D]",
    avatarClass: "bg-[#EAF7F0] text-[#15803D]",
  },
};

export default function AdminAdminsPage() {
  const [admins, setAdmins] = useState<AdminAccountRecord[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Create Admin Modal
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [rbacRole, setRbacRole] = useState<AdminRbacRole>("operations_manager");
  const [creating, setCreating] = useState(false);

  // Change Role Modal
  const [roleTarget, setRoleTarget] = useState<AdminAccountRecord | null>(null);
  const [nextRole, setNextRole] = useState<
    "super_admin" | "operations_manager" | "support_agent"
  >("operations_manager");
  const [savingRole, setSavingRole] = useState(false);

  // Reset Admin Password Modal
  const [resetTarget, setResetTarget] = useState<AdminAccountRecord | null>(
    null,
  );
  const [resetPassword, setResetPassword] = useState("");
  const [resetPasswordConfirm, setResetPasswordConfirm] = useState("");
  const [resetShowPassword, setResetShowPassword] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  // Row Actions Floating Menu
  const [openMenu, setOpenMenu] = useState<{
    admin: AdminAccountRecord;
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const close = () => setOpenMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("click", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [openMenu]);

  const loadAdmins = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await listAdmins();
      setAdmins(res?.items ?? []);
      setNextCursor(res?.meta?.next_cursor ?? null);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError && err.status === 403
            ? "ليس لديك صلاحية عرض وإدارة مديري النظام."
            : "تعذر تحميل قائمة مديري النظام.",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  async function handleLoadMore() {
    if (!nextCursor || isLoadingMore) return;
    setIsLoadingMore(true);
    try {
      const res = await listAdmins(nextCursor);
      const incoming = res?.items ?? [];
      setAdmins((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        return [...prev, ...incoming.filter((item) => !seen.has(item.id))];
      });
      setNextCursor(res?.meta?.next_cursor ?? null);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "تعذر تحميل المزيد من مديري النظام.",
      });
    } finally {
      setIsLoadingMore(false);
    }
  }

  const closeResetModal = useCallback(() => {
    if (isResettingPassword) return;
    setResetTarget(null);
    setResetPassword("");
    setResetPasswordConfirm("");
    setResetShowPassword(false);
    setResetError(null);
  }, [isResettingPassword]);

  useEffect(() => {
    if (!resetTarget || isResettingPassword) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeResetModal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [resetTarget, isResettingPassword, closeResetModal]);

  function openResetModal(target: AdminAccountRecord) {
    setResetTarget(target);
    setResetPassword("");
    setResetPasswordConfirm("");
    setResetShowPassword(false);
    setResetError(null);
  }

  async function handleResetPassword() {
    if (!resetTarget) return;
    if (resetPassword.length < 8) {
      setResetError("يجب أن لا تقل كلمة المرور الجديدة عن 8 أحرف.");
      return;
    }
    if (resetPassword.length > 120) {
      setResetError("يجب أن لا تزيد كلمة المرور الجديدة عن 120 حرفاً.");
      return;
    }
    if (resetPassword !== resetPasswordConfirm) {
      setResetError("كلمتا المرور غير متطابقتين.");
      return;
    }

    setIsResettingPassword(true);
    setResetError(null);
    setFeedback(null);
    try {
      await resetAdminAccountPassword(
        resetTarget.id,
        resetPassword,
        resetPasswordConfirm,
      );
      const targetName = resetTarget.name;
      setResetTarget(null);
      setResetPassword("");
      setResetPasswordConfirm("");
      setResetShowPassword(false);
      setResetError(null);
      setFeedback({
        type: "success",
        text: `تم تغيير كلمة مرور (${targetName}) وإنهاء جلساته النشطة بنجاح.`,
      });
    } catch (err) {
      setResetError(
        err instanceof ApiError
          ? err.message
          : "تعذر تغيير كلمة المرور حالياً. حاول مرة أخرى.",
      );
    } finally {
      setIsResettingPassword(false);
    }
  }

  useEffect(() => {
    let active = true;
    listAdmins()
      .then((res) => {
        if (!active) return;
        setAdmins(res?.items ?? []);
        setNextCursor(res?.meta?.next_cursor ?? null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setFeedback({
          type: "error",
          text:
            err instanceof ApiError && err.status === 403
              ? "ليس لديك صلاحية عرض وإدارة مديري النظام."
              : "تعذر تحميل قائمة مديري النظام.",
        });
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredAdmins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return admins.filter((a) => {
      const normalizedRole =
        a.rbac_role === "moderator"
          ? "operations_manager"
          : a.rbac_role === "support"
            ? "support_agent"
            : a.rbac_role;
      if (roleFilter !== "all" && normalizedRole !== roleFilter) return false;
      if (statusFilter === "active" && !a.is_active) return false;
      if (statusFilter === "suspended" && a.is_active) return false;
      if (q) {
        const hay = `${a.name} ${a.email_normalized} ${a.phone_e164}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [admins, roleFilter, statusFilter, searchQuery]);

  async function handleCreateAdmin() {
    if (
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      password.length < 8
    ) {
      setFeedback({
        type: "error",
        text: "يرجى إكمال جميع بيانات مدير النظام وكلمة مرور لا تقل عن 8 أحرف.",
      });
      return;
    }
    setCreating(true);
    setFeedback(null);
    try {
      await createAdmin({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        rbac_role: rbacRole,
      });
      setFeedback({
        type: "success",
        text: `تم إضافة مدير النظام (${name.trim()}) بنجاح.`,
      });
      setShowCreate(false);
      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setRbacRole("operations_manager");
      await loadAdmins();
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "تعذر إضافة مدير النظام حالياً.",
      });
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveRole() {
    if (!roleTarget) return;
    setSavingRole(true);
    setFeedback(null);
    try {
      await syncAdminRoles(roleTarget.id, [nextRole]);
      setFeedback({
        type: "success",
        text: `تم تحديث دور (${roleTarget.name}) بنجاح.`,
      });
      setRoleTarget(null);
      await loadAdmins();
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError ? err.message : "تعذر تحديث دور مدير النظام.",
      });
    } finally {
      setSavingRole(false);
    }
  }

  async function handleToggleActive(target: AdminAccountRecord) {
    setFeedback(null);
    try {
      if (target.is_active) {
        await suspendAdminUser("admin", target.id, "تعليق إداري من لوحة مديري النظام");
        setFeedback({
          type: "success",
          text: `تم تعليق حساب (${target.name}) بنجاح.`,
        });
      } else {
        await activateAdminUser("admin", target.id);
        setFeedback({
          type: "success",
          text: `تم تفعيل حساب (${target.name}) بنجاح.`,
        });
      }
      await loadAdmins();
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError ? err.message : "تعذر تحديث حالة الحساب.",
      });
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-6 px-5 py-7 sm:px-8">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[24px] font-extrabold text-[#112D4E] sm:text-[26px]">
          مديرو النظام
        </h1>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#112D4E] px-5 text-[13.5px] font-bold text-white shadow-[0_8px_20px_rgba(17,45,78,0.16)] transition-colors hover:bg-[#1C3F6E]"
          >
            <span>+ إضافة مدير نظام</span>
          </button>
          <AdminNotificationBell />
        </div>
      </header>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="alert"
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-[13px] font-semibold ${
            feedback.type === "success"
              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
              : "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="cursor-pointer text-current opacity-70 hover:opacity-100"
          >
            ×
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[#E6ECF3] bg-white p-3.5 shadow-[0_8px_24px_rgba(17,45,78,0.03)]">
        <div className="relative min-w-[240px] flex-1">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث بالاسم أو البريد أو الهاتف..."
            className="h-[42px] w-full rounded-full border border-[#E6ECF3] bg-[#F6F8FB] pr-4 pl-4 text-[13px] text-[#112D4E] placeholder:text-[#7A8CA3] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "all", label: "الكل" },
            { key: "super_admin", label: "مدير عام" },
            { key: "operations_manager", label: "مدير عمليات" },
            { key: "support_agent", label: "دعم فني" },
          ].map((tab) => {
            const active = roleFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setRoleFilter(tab.key)}
                className={`h-[38px] cursor-pointer rounded-full px-4 text-[12.5px] font-bold transition-colors ${
                  active
                    ? "bg-[#112D4E] text-white"
                    : "bg-[#F4F6FA] text-[#4B607F] hover:bg-[#EBF0F7] hover:text-[#112D4E]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <select
          aria-label="تصفية حسب الحالة"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-[38px] rounded-full border border-[#E6ECF3] bg-[#F4F6FA] px-4 text-[12.5px] font-semibold text-[#112D4E] focus:outline-none"
        >
          <option value="all">الحالة: الكل</option>
          <option value="active">نشط</option>
          <option value="suspended">معلّق</option>
        </select>
      </div>

      {/* Admins Table */}
      <section className="overflow-hidden rounded-[24px] border border-[#E6ECF3] bg-white shadow-[0_10px_30px_rgba(17,45,78,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-right">
            <thead>
              <tr className="border-b border-[#EEF2F7] bg-[#F8FAFC] text-[12px] font-bold text-[#64748B]">
                <th className="px-6 py-4">المدير</th>
                <th className="px-4 py-4">الدور</th>
                <th className="px-4 py-4">البريد الإلكتروني</th>
                <th className="px-4 py-4">الهاتف</th>
                <th className="px-4 py-4">الحالة</th>
                <th className="px-4 py-4 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7] text-[13.5px]">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-[#64748B]"
                  >
                    جاري تحميل مديري النظام...
                  </td>
                </tr>
              ) : filteredAdmins.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-[#64748B]"
                  >
                    لا يوجد مديرون مطابقون لمعايير البحث.
                  </td>
                </tr>
              ) : (
                filteredAdmins.map((admin) => {
                  const meta =
                    ROLE_META[admin.rbac_role] ?? ROLE_META.super_admin;
                  return (
                    <tr
                      key={admin.id}
                      className="transition-colors hover:bg-[#FAFBFD]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-extrabold ${meta.avatarClass}`}
                          >
                            {getArabicMonogram(admin.name)}
                          </span>
                          <span className="inline-flex items-center gap-2 font-bold text-[#112D4E]">
                            <span>{admin.name}</span>
                            {admin.is_self && (
                              <span className="rounded-full bg-[#EBF3FA] px-2 py-0.5 text-[10.5px] font-bold text-[#3F72AF]">
                                أنت
                              </span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-[11.5px] font-bold ${meta.pillClass}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td
                        dir="ltr"
                        className="px-4 py-4 text-right text-[13px] text-[#4B607F]"
                      >
                        {admin.email_normalized}
                      </td>
                      <td
                        dir="ltr"
                        className="px-4 py-4 text-right text-[13px] tabular-nums text-[#4B607F]"
                      >
                        {admin.phone_e164}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-bold ${
                            admin.is_active
                              ? "bg-[#EAF7F0] text-[#15803D]"
                              : "bg-[#FEF2F2] text-[#B91C1C]"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              admin.is_active ? "bg-[#15803D]" : "bg-[#B91C1C]"
                            }`}
                          />
                          {admin.is_active ? "مفعّل" : "معلّق"}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <button
                          type="button"
                          aria-label={`إجراءات ${admin.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            const r = e.currentTarget.getBoundingClientRect();
                            setOpenMenu({
                              admin,
                              top: r.bottom + 6,
                              left: Math.max(16, r.left - 130),
                            });
                          }}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#4B607F] hover:bg-[#EEF2F7] hover:text-[#112D4E]"
                        >
                          ⋮
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {nextCursor && (
          <div className="flex justify-center border-t border-[#EEF2F7] bg-[#FAFBFD] px-6 py-4">
            <button
              type="button"
              disabled={isLoadingMore}
              onClick={() => void handleLoadMore()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#DBE2EF] bg-white px-6 text-[13px] font-bold text-[#112D4E] transition-colors hover:bg-[#F4F6FA] disabled:opacity-60"
            >
              {isLoadingMore ? "جاري التحميل..." : "عرض المزيد"}
            </button>
          </div>
        )}
      </section>

      {/* Floating Row Menu */}
      {openMenu && (
        <div
          style={{ top: openMenu.top, left: openMenu.left }}
          className="fixed z-50 w-52 rounded-2xl border border-[#E2E7F0] bg-white p-1.5 shadow-[0_14px_32px_rgba(17,45,78,0.14)]"
          onClick={(e) => e.stopPropagation()}
        >
          {openMenu.admin.is_self ? (
            <Link
              href="/admin/profile"
              onClick={() => setOpenMenu(null)}
              className="flex w-full cursor-pointer items-center rounded-xl px-3 py-2 text-right text-[12.5px] font-semibold text-[#112D4E] hover:bg-[#F4F6FA]"
            >
              تعديل من ملفي الشخصي
            </Link>
          ) : !openMenu.admin.can_manage &&
            !openMenu.admin.can_reset_password ? (
            <div className="px-3 py-2 text-right text-[12px] font-medium text-[#7A8CA3]">
              لا توجد صلاحية لإدارة هذا الحساب
            </div>
          ) : (
            <>
              {openMenu.admin.can_reset_password && (
                <button
                  type="button"
                  onClick={() => {
                    const target = openMenu.admin;
                    setOpenMenu(null);
                    openResetModal(target);
                  }}
                  className="flex w-full cursor-pointer items-center rounded-xl px-3 py-2 text-right text-[12.5px] font-semibold text-[#112D4E] hover:bg-[#F4F6FA]"
                >
                  تغيير كلمة المرور
                </button>
              )}
              {openMenu.admin.can_manage && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const target = openMenu.admin;
                      const current =
                        target.rbac_role === "moderator"
                          ? "operations_manager"
                          : target.rbac_role === "support"
                            ? "support_agent"
                            : target.rbac_role;
                      setNextRole(
                        current as
                          | "super_admin"
                          | "operations_manager"
                          | "support_agent",
                      );
                      setRoleTarget(target);
                      setOpenMenu(null);
                    }}
                    className="flex w-full cursor-pointer items-center rounded-xl px-3 py-2 text-right text-[12.5px] font-semibold text-[#112D4E] hover:bg-[#F4F6FA]"
                  >
                    تغيير الدور
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const target = openMenu.admin;
                      setOpenMenu(null);
                      void handleToggleActive(target);
                    }}
                    className={`flex w-full cursor-pointer items-center rounded-xl px-3 py-2 text-right text-[12.5px] font-semibold ${
                      openMenu.admin.is_active
                        ? "text-[#B91C1C] hover:bg-[#FEF2F2]"
                        : "text-[#15803D] hover:bg-[#F0FDF4]"
                    }`}
                  >
                    {openMenu.admin.is_active ? "تعليق الحساب" : "تفعيل الحساب"}
                  </button>
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* Create Admin Modal */}
      {showCreate && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/35 p-4 backdrop-blur-[2px]"
          onClick={() => setShowCreate(false)}
        >
          <div
            className="w-full max-w-[460px] rounded-[26px] border border-[#E2E7F0] bg-white p-7 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-extrabold text-[#112D4E]">
                إضافة مدير نظام جديد
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="cursor-pointer text-lg text-[#64748B] hover:text-[#112D4E]"
              >
                ×
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                  الاسم الكامل
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: أ. كريم محمود"
                  className="h-11 w-full rounded-xl border border-[#E2E7F0] bg-[#F8FAFC] px-3.5 text-sm text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin2@makanedu.com"
                  className="h-11 w-full rounded-xl border border-[#E2E7F0] bg-[#F8FAFC] px-3.5 text-right text-sm text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                  رقم الهاتف
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01012345678"
                  className="h-11 w-full rounded-xl border border-[#E2E7F0] bg-[#F8FAFC] px-3.5 text-right text-sm text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                  كلمة المرور (8 أحرف على الأقل)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-xl border border-[#E2E7F0] bg-[#F8FAFC] px-3.5 text-sm text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                  الدور الإداري
                </label>
                <select
                  value={rbacRole}
                  onChange={(e) => setRbacRole(e.target.value as AdminRbacRole)}
                  className="h-11 w-full rounded-xl border border-[#E2E7F0] bg-[#F8FAFC] px-3.5 text-sm font-semibold text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                >
                  <option value="super_admin">مدير عام (Super Admin)</option>
                  <option value="operations_manager">
                    مدير عمليات (Operations Manager)
                  </option>
                  <option value="support_agent">دعم فني (Support Agent)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="h-10 cursor-pointer rounded-full border border-[#E2E7F0] px-5 text-xs font-bold text-[#4B607F] hover:bg-[#F4F6FA]"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={creating}
                onClick={() => void handleCreateAdmin()}
                className="h-10 cursor-pointer rounded-full bg-[#112D4E] px-6 text-xs font-bold text-white hover:bg-[#1C3F6E] disabled:opacity-60"
              >
                {creating ? "جاري الإضافة..." : "إضافة المدير"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Role Modal */}
      {roleTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/35 p-4 backdrop-blur-[2px]"
          onClick={() => setRoleTarget(null)}
        >
          <div
            className="w-full max-w-[400px] rounded-[26px] border border-[#E2E7F0] bg-white p-7 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-[17px] font-extrabold text-[#112D4E]">
              تغيير دور {roleTarget.name}
            </h2>
            <select
              value={nextRole}
              onChange={(e) =>
                setNextRole(
                  e.target.value as
                    | "super_admin"
                    | "operations_manager"
                    | "support_agent",
                )
              }
              className="h-11 w-full rounded-xl border border-[#E2E7F0] bg-[#F8FAFC] px-3.5 text-sm font-semibold text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
            >
              <option value="super_admin">مدير عام (Super Admin)</option>
              <option value="operations_manager">
                مدير عمليات (Operations Manager)
              </option>
              <option value="support_agent">دعم فني (Support Agent)</option>
            </select>
            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setRoleTarget(null)}
                className="h-10 cursor-pointer rounded-full border border-[#E2E7F0] px-5 text-xs font-bold text-[#4B607F] hover:bg-[#F4F6FA]"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={savingRole}
                onClick={() => void handleSaveRole()}
                className="h-10 cursor-pointer rounded-full bg-[#112D4E] px-6 text-xs font-bold text-white hover:bg-[#1C3F6E] disabled:opacity-60"
              >
                {savingRole ? "جاري الحفظ..." : "حفظ الدور"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Admin Password Modal */}
      {resetTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-admin-password-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/35 p-4 backdrop-blur-[2px]"
          onClick={closeResetModal}
        >
          <div
            className="w-full max-w-[440px] space-y-4 rounded-[26px] border border-[#E2E7F0] bg-white p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="reset-admin-password-title"
                  className="text-[18px] font-extrabold text-[#112D4E]"
                >
                  تغيير كلمة مرور المدير
                </h2>
                <p className="mt-1 text-[12.5px] text-[#52657A]">
                  {resetTarget.name} ·{" "}
                  {(ROLE_META[resetTarget.rbac_role] ?? ROLE_META.super_admin)
                    .label}
                </p>
              </div>
              <button
                type="button"
                disabled={isResettingPassword}
                onClick={closeResetModal}
                aria-label="إغلاق"
                className="cursor-pointer text-lg text-[#64748B] hover:text-[#112D4E] disabled:opacity-40"
              >
                ×
              </button>
            </div>

            <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-[12px] font-semibold leading-relaxed text-[#92400E]">
              سيتم إنهاء جميع الجلسات النشطة لهذا المدير فوراً بعد تغيير كلمة
              المرور.
            </div>

            {resetError && (
              <div
                role="alert"
                className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#991B1B]"
              >
                {resetError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label
                    htmlFor="admin-new-password"
                    className="text-xs font-bold text-[#112D4E]"
                  >
                    كلمة المرور الجديدة
                  </label>
                  <button
                    type="button"
                    onClick={() => setResetShowPassword((prev) => !prev)}
                    className="cursor-pointer text-[11.5px] font-semibold text-[#3F72AF] hover:underline"
                  >
                    {resetShowPassword ? "إخفاء" : "إظهار"}
                  </button>
                </div>
                <input
                  id="admin-new-password"
                  type={resetShowPassword ? "text" : "password"}
                  dir="ltr"
                  value={resetPassword}
                  maxLength={120}
                  onChange={(e) => setResetPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-xl border border-[#E2E7F0] bg-[#F8FAFC] px-3.5 text-right text-sm text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-new-password-confirm"
                  className="mb-1 block text-xs font-bold text-[#112D4E]"
                >
                  تأكيد كلمة المرور الجديدة
                </label>
                <input
                  id="admin-new-password-confirm"
                  type={resetShowPassword ? "text" : "password"}
                  dir="ltr"
                  value={resetPasswordConfirm}
                  maxLength={120}
                  onChange={(e) => setResetPasswordConfirm(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-xl border border-[#E2E7F0] bg-[#F8FAFC] px-3.5 text-right text-sm text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={isResettingPassword}
                onClick={closeResetModal}
                className="h-10 cursor-pointer rounded-full border border-[#E2E7F0] px-5 text-xs font-bold text-[#4B607F] hover:bg-[#F4F6FA] disabled:opacity-50"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={isResettingPassword}
                onClick={() => void handleResetPassword()}
                className="h-10 cursor-pointer rounded-full bg-[#112D4E] px-6 text-xs font-bold text-white hover:bg-[#1C3F6E] disabled:opacity-60"
              >
                {isResettingPassword ? "جارٍ التحديث..." : "حفظ كلمة المرور"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
