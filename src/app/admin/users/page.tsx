"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminNotificationBell } from "@/components/admin/AdminWidgets";
import {
  activateAdminUser,
  createPlatformUser,
  getAdminCurricula,
  getAdminPlatformUser,
  getAdminSubjects,
  getAdminUsers,
  getArabicMonogram,
  resetAdminUserPassword,
  suspendAdminUser,
  updateAdminPlatformUser,
  type AdminLookupItem,
  type AdminPlatformUserDetail,
  type AdminUserRecord,
} from "@/lib/api/admin";
import type { PayoutMode } from "@/lib/api/types";
import { ApiError } from "@/lib/api/client";

const PAGE_SIZE = 7;

const ROLE_STYLES: Record<
  string,
  { label: string; avatarBg: string; pillBg: string; text: string }
> = {
  teacher: {
    label: "مدرس",
    avatarBg: "bg-[#FCEEF3] text-[#9F2B52]",
    pillBg: "bg-[#EBF3FA] text-[#2C5A8F]",
    text: "text-[#2C5A8F]",
  },
  agent: {
    label: "وكيل",
    avatarBg: "bg-[#EEF0FC] text-[#5562B5]",
    pillBg: "bg-[#EEF0FC] text-[#5562B5]",
    text: "text-[#5562B5]",
  },
  student: {
    label: "طالب",
    avatarBg: "bg-[#E6F3FA] text-[#1E5B88]",
    pillBg: "bg-[#E6F3FA] text-[#1E5B88]",
    text: "text-[#1E5B88]",
  },
  parent: {
    label: "ولي أمر",
    avatarBg: "bg-[#FFF1E6] text-[#9A4A12]",
    pillBg: "bg-[#FFF1E6] text-[#9A4A12]",
    text: "text-[#9A4A12]",
  },
};

export default function AdminUsersPage() {
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Suspension Modal State (exact Stitch users_v2 modal)
  const [suspendTarget, setSuspendTarget] = useState<AdminUserRecord | null>(
    null,
  );
  const [suspendReason, setSuspendReason] = useState("");
  const [isSuspending, setIsSuspending] = useState(false);

  // Reset Password Modal State
  const [resetTarget, setResetTarget] = useState<AdminUserRecord | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState("");
  const [isResetting, setIsResetting] = useState(false);

  // Create Platform User Modal State
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [newUserGuard, setNewUserGuard] = useState<
    "teacher" | "agent" | "parent" | "student"
  >("teacher");
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPhone, setNewUserPhone] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserSpecialty, setNewUserSpecialty] = useState("");
  const [newUserGrade, setNewUserGrade] = useState("");
  const [newUserAutoApprove, setNewUserAutoApprove] = useState(true);
  const [creatingUser, setCreatingUser] = useState(false);

  // Edit Platform User Modal State
  const [editTarget, setEditTarget] = useState<AdminUserRecord | null>(null);
  const [editDetail, setEditDetail] = useState<AdminPlatformUserDetail | null>(
    null,
  );
  const [editLoading, setEditLoading] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [subjectOptions, setSubjectOptions] = useState<AdminLookupItem[]>([]);
  const [curriculumOptions, setCurriculumOptions] = useState<AdminLookupItem[]>(
    [],
  );
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editPayoutMode, setEditPayoutMode] =
    useState<PayoutMode>("DIRECT_TO_TEACHERS");
  const [editExpectedTeachers, setEditExpectedTeachers] = useState("");
  const [editGender, setEditGender] = useState<"male" | "female">("male");
  const [editSpecialty, setEditSpecialty] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editYearsExp, setEditYearsExp] = useState("");
  const [editPricePerSession, setEditPricePerSession] = useState("");
  const [editInstapay, setEditInstapay] = useState("");
  const [editStagesText, setEditStagesText] = useState("");
  const [editLangsText, setEditLangsText] = useState("");
  const [editIsVisible, setEditIsVisible] = useState(true);
  const [editSubjectIds, setEditSubjectIds] = useState<string[]>([]);
  const [editCurriculumIds, setEditCurriculumIds] = useState<string[]>([]);
  const [editPreferredChannel, setEditPreferredChannel] = useState<
    "whatsapp" | "email" | "both"
  >("whatsapp");
  const [editGradeLevel, setEditGradeLevel] = useState("");
  const [editBirthDate, setEditBirthDate] = useState("");
  const [editCurriculumId, setEditCurriculumId] = useState("");

  // Row Actions Floating Menu State
  const [openMenu, setOpenMenu] = useState<{
    user: AdminUserRecord;
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const close = () => setOpenMenu(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("click", close);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", close, true);
    };
  }, [openMenu]);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await getAdminUsers();
      setUsers(list ?? []);
    } catch {
      setFeedback({
        type: "error",
        text: "تعذر تحميل قائمة المستخدمين.",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.guard !== roleFilter) return false;
      const st = (u.approval_status ?? "ACTIVE").toUpperCase();
      if (statusFilter === "active" && st !== "ACTIVE") return false;
      if (
        statusFilter === "disabled" &&
        st !== "SUSPENDED" &&
        st !== "REJECTED"
      ) {
        return false;
      }
      if (statusFilter === "pending" && st !== "PENDING_APPROVAL") return false;
      if (!q) return true;
      return [
        u.name,
        u.email_normalized,
        u.phone_e164,
        u.agent_code,
        u.teacher_code,
        u.student_code,
        u.parent_code,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [users, roleFilter, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedUsers = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredUsers.slice(start, start + PAGE_SIZE);
  }, [filteredUsers, safePage]);

  function getUserCode(u: AdminUserRecord): string {
    return (
      u.agent_code ??
      u.teacher_code ??
      u.student_code ??
      u.parent_code ??
      "—"
    );
  }

  async function handleConfirmSuspend() {
    if (!suspendTarget) return;
    const reason = suspendReason.trim();
    if (reason.length < 3) {
      setFeedback({
        type: "error",
        text: "يرجى كتابة سبب التعطيل (3 أحرف على الأقل).",
      });
      return;
    }
    setIsSuspending(true);
    setFeedback(null);
    try {
      await suspendAdminUser(suspendTarget.guard, suspendTarget.id, reason);
      setFeedback({
        type: "success",
        text: `تم تعطيل حساب (${suspendTarget.name}) وحفظ السبب في سجل التدقيق.`,
      });
      setSuspendTarget(null);
      setSuspendReason("");
      await loadUsers();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "تعذر تعطيل الحساب.",
      });
    } finally {
      setIsSuspending(false);
    }
  }

  async function handleActivate(user: AdminUserRecord) {
    setFeedback(null);
    try {
      await activateAdminUser(user.guard, user.id);
      setFeedback({
        type: "success",
        text: `تم إعادة تفعيل حساب (${user.name}) بنجاح.`,
      });
      await loadUsers();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "تعذر تفعيل الحساب.",
      });
    }
  }

  async function handleConfirmResetPassword() {
    if (!resetTarget) return;
    if (resetPasswordVal.length < 8) {
      setFeedback({
        type: "error",
        text: "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل.",
      });
      return;
    }
    setIsResetting(true);
    setFeedback(null);
    try {
      await resetAdminUserPassword(
        resetTarget.guard,
        resetTarget.id,
        resetPasswordVal,
      );
      setFeedback({
        type: "success",
        text: `تم إعادة تعيين كلمة مرور (${resetTarget.name}) وإلغاء الجلسات السابقة.`,
      });
      setResetTarget(null);
      setResetPasswordVal("");
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "تعذر إعادة تعيين كلمة المرور.",
      });
    } finally {
      setIsResetting(false);
    }
  }

  async function handleCreateUser() {
    if (
      !newUserName.trim() ||
      !newUserEmail.trim() ||
      !newUserPhone.trim() ||
      newUserPassword.length < 8
    ) {
      setFeedback({
        type: "error",
        text: "يرجى إكمال جميع بيانات المستخدم وكلمة مرور لا تقل عن 8 أحرف.",
      });
      return;
    }
    setCreatingUser(true);
    setFeedback(null);
    try {
      const created = await createPlatformUser({
        guard: newUserGuard,
        name: newUserName.trim(),
        email: newUserEmail.trim(),
        phone: newUserPhone.trim(),
        password: newUserPassword,
        specialty:
          newUserGuard === "teacher" && newUserSpecialty.trim()
            ? newUserSpecialty.trim()
            : undefined,
        grade_level:
          newUserGuard === "student" && newUserGrade.trim()
            ? newUserGrade.trim()
            : undefined,
        auto_approve:
          newUserGuard === "teacher" || newUserGuard === "agent"
            ? newUserAutoApprove
            : true,
      });
      const roleLabel = ROLE_STYLES[newUserGuard]?.label ?? "المستخدم";
      const displayCode =
        created.display_code ??
        created.teacher_code ??
        created.agent_code ??
        created.parent_code ??
        created.student_code;
      setFeedback({
        type: "success",
        text: `تم إضافة ${roleLabel} (${created.name})${displayCode ? ` بالكود ${displayCode}` : ""} بنجاح.`,
      });
      setShowCreateUser(false);
      setNewUserName("");
      setNewUserEmail("");
      setNewUserPhone("");
      setNewUserPassword("");
      setNewUserSpecialty("");
      setNewUserGrade("");
      setNewUserAutoApprove(true);
      setPage(1);
      await loadUsers();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "تعذر إضافة المستخدم.",
      });
    } finally {
      setCreatingUser(false);
    }
  }

  async function openEditModal(target: AdminUserRecord) {
    setEditTarget(target);
    setEditDetail(null);
    setEditError(null);
    setEditLoading(true);
    try {
      const [detail, subjects, curricula] = await Promise.all([
        getAdminPlatformUser(target.guard, target.id),
        target.guard === "teacher"
          ? getAdminSubjects().catch(() => [])
          : Promise.resolve([]),
        target.guard === "teacher" || target.guard === "student"
          ? getAdminCurricula().catch(() => [])
          : Promise.resolve([]),
      ]);
      setEditDetail(detail);
      setSubjectOptions(subjects);
      setCurriculumOptions(curricula);
      setEditName(detail.name ?? "");
      setEditEmail(detail.email_normalized ?? "");
      setEditPhone(detail.phone_e164 ?? "");
      setEditPayoutMode(detail.payout_mode ?? "DIRECT_TO_TEACHERS");
      setEditExpectedTeachers(
        detail.expected_teachers_count != null
          ? String(detail.expected_teachers_count)
          : "",
      );
      setEditGender(detail.gender === "female" ? "female" : "male");
      setEditSpecialty(detail.specialty ?? "");
      setEditBio(detail.bio ?? "");
      setEditYearsExp(
        detail.years_of_experience != null
          ? String(detail.years_of_experience)
          : "",
      );
      setEditPricePerSession(
        detail.price_per_session != null
          ? String(detail.price_per_session)
          : "",
      );
      setEditInstapay(detail.instapay_handle ?? "");
      setEditStagesText((detail.stages ?? []).join("، "));
      setEditLangsText((detail.teaching_languages ?? []).join("، "));
      setEditIsVisible(Boolean(detail.is_public_visible ?? true));
      setEditSubjectIds(detail.subject_ids ?? []);
      setEditCurriculumIds(detail.curriculum_ids ?? []);
      setEditPreferredChannel(detail.preferred_channel ?? "whatsapp");
      setEditGradeLevel(detail.grade_level ?? "");
      setEditBirthDate(detail.birth_date ?? "");
      setEditCurriculumId(detail.curriculum_id ?? "");
    } catch (err) {
      setEditError(
        err instanceof ApiError
          ? err.message
          : "تعذر تحميل بيانات المستخدم حالياً.",
      );
    } finally {
      setEditLoading(false);
    }
  }

  function closeEditModal() {
    if (editSaving) return;
    setEditTarget(null);
    setEditDetail(null);
    setEditError(null);
  }

  function toggleEditId(
    list: string[],
    id: string,
    setter: (next: string[]) => void,
  ) {
    setter(
      list.includes(id) ? list.filter((item) => item !== id) : [...list, id],
    );
  }

  async function handleSaveEdit() {
    if (!editTarget || !editDetail) return;
    if (editName.trim().length < 2) {
      setEditError("يرجى إدخال الاسم الكامل.");
      return;
    }
    if (
      editTarget.guard !== "student" &&
      (!editEmail.trim() || !editPhone.trim())
    ) {
      setEditError("البريد الإلكتروني ورقم الهاتف مطلوبان لهذا الحساب.");
      return;
    }

    setEditSaving(true);
    setEditError(null);
    setFeedback(null);

    try {
      const splitList = (raw: string) =>
        raw
          .split(/[,،]+/)
          .map((s) => s.trim())
          .filter(Boolean);

      const base = {
        name: editName.trim(),
        email: editEmail.trim() || null,
        phone: editPhone.trim() || null,
      };

      let payload: Parameters<typeof updateAdminPlatformUser>[2] = base;

      if (editTarget.guard === "agent") {
        payload = {
          ...base,
          payout_mode: editPayoutMode,
          expected_teachers_count: editExpectedTeachers.trim()
            ? Number(editExpectedTeachers)
            : null,
        };
      } else if (editTarget.guard === "teacher") {
        payload = {
          ...base,
          gender: editGender,
          specialty: editSpecialty.trim() || null,
          bio: editBio.trim() || null,
          years_of_experience: editYearsExp.trim()
            ? Number(editYearsExp)
            : null,
          price_per_session: editPricePerSession.trim()
            ? Number(editPricePerSession)
            : null,
          instapay_handle: editInstapay.trim() || null,
          stages: splitList(editStagesText),
          teaching_languages: splitList(editLangsText),
          is_public_visible: editIsVisible,
          subject_ids: editSubjectIds,
          curriculum_ids: editCurriculumIds,
        };
      } else if (editTarget.guard === "parent") {
        payload = {
          ...base,
          preferred_channel: editPreferredChannel,
        };
      } else {
        payload = {
          ...base,
          grade_level: editGradeLevel.trim() || null,
          birth_date: editBirthDate.trim() || null,
          curriculum_id: editCurriculumId || null,
        };
      }

      await updateAdminPlatformUser(editTarget.guard, editTarget.id, payload);
      const updatedName = editName.trim();
      setEditTarget(null);
      setEditDetail(null);
      setFeedback({
        type: "success",
        text: `تم تحديث بيانات (${updatedName}) بنجاح.`,
      });
      await loadUsers();
    } catch (err) {
      setEditError(
        err instanceof ApiError
          ? err.message
          : "تعذر حفظ التعديلات حالياً. يرجى المحاولة مرة أخرى.",
      );
    } finally {
      setEditSaving(false);
    }
  }

  return (
    <>
      {/* 1. Clean Top Header Row */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[26px] leading-[1.35] font-bold text-[#112D4E]">
          المستخدمون
        </h1>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setShowCreateUser(true)}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#112D4E] px-4 text-[13px] font-bold text-white transition hover:bg-[#193d68]"
          >
            + إضافة مستخدم
          </button>
          <AdminNotificationBell />
        </div>
      </header>

      {feedback && (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-[13.5px] font-semibold ${
            feedback.type === "success"
              ? "border-[#CBE0D5] bg-[#EEF8F1] text-[#15803D]"
              : "border-[#FECDD3] bg-[#FDF2F5] text-[#BE123C]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* 2. Tactile Filter Bar (#FFFFFF, 20px radius, 12px padding) */}
      <section
        aria-label="تصفية وبحث المستخدمين"
        className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[#112D4E]/[0.06] bg-white p-3 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_10px_28px_-10px_rgba(17,45,78,0.06)]"
      >
        {/* Right: Tactile search input */}
        <div className="relative w-full shrink-0 lg:w-[280px]">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="ابحث بالاسم، الكود، البريد أو الهاتف..."
            aria-label="ابحث بالاسم، الكود، البريد أو الهاتف"
            className="h-[42px] w-full rounded-[14px] border border-transparent bg-[#F4F6FA] pr-9 pl-3 text-right text-[13px] text-[#112D4E] transition-colors placeholder:text-[#5A6B7C] focus:border-[#3F72AF] focus:bg-white focus:ring-3 focus:ring-[#3F72AF]/15 focus:outline-none"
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

        {/* Center: Role filter pills */}
        <div
          role="tablist"
          aria-label="تصفية حسب الدور"
          className="flex flex-wrap items-center gap-2"
        >
          {[
            { id: "all", label: "الكل" },
            { id: "teacher", label: "المدرسون" },
            { id: "agent", label: "الوكلاء" },
            { id: "student", label: "الطلاب" },
            { id: "parent", label: "أولياء الأمور" },
          ].map((tab) => {
            const active = roleFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setRoleFilter(tab.id);
                  setPage(1);
                }}
                className={`cursor-pointer rounded-full px-3.5 py-2 text-[13px] whitespace-nowrap transition-colors ${
                  active
                    ? "bg-[#112D4E] font-semibold text-white"
                    : "bg-[#F4F6FA] font-medium text-[#52657A] hover:bg-[#DBE2EF]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Left: Compact status dropdown */}
        <div className="relative shrink-0">
          <select
            aria-label="تصفية حسب الحالة"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-[42px] min-w-[144px] cursor-pointer appearance-none rounded-[14px] border border-transparent bg-[#F4F6FA] pr-3.5 pl-9 text-right text-[13px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:ring-3 focus:ring-[#3F72AF]/15 focus:outline-none"
          >
            <option value="all">الحالة: الكل</option>
            <option value="active">الحالة: مفعّل</option>
            <option value="pending">الحالة: قيد المراجعة</option>
            <option value="disabled">الحالة: معطّل</option>
          </select>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#52657A]"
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

      {/* 3. Modern SaaS Users Table Card (#FFFFFF, 24px radius, 24px padding) */}
      <section
        aria-label="قائمة مستخدمي المنصة"
        className="min-w-0 overflow-hidden rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.04),0_16px_40px_-12px_rgba(17,45,78,0.07)]"
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-right">
            <thead>
              <tr className="bg-[#F8FAFC]">
                <th className="rounded-r-xl px-4 py-3 text-[12.5px] font-semibold text-[#5A6B7C]">
                  المستخدم
                </th>
                <th className="px-4 py-3 text-[12.5px] font-semibold text-[#5A6B7C]">
                  الدور
                </th>
                <th className="px-4 py-3 text-[12.5px] font-semibold text-[#5A6B7C]">
                  الكود
                </th>
                <th className="px-4 py-3 text-[12.5px] font-semibold text-[#5A6B7C]">
                  التواصل
                </th>
                <th className="px-4 py-3 text-[12.5px] font-semibold text-[#5A6B7C]">
                  الإحالات
                </th>
                <th className="px-4 py-3 text-[12.5px] font-semibold text-[#5A6B7C]">
                  الحالة
                </th>
                <th className="rounded-l-xl px-4 py-3 text-left text-[12.5px] font-semibold text-[#5A6B7C]">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-14 text-center text-[14px] text-[#5A6B7C]"
                  >
                    جاري تحميل المستخدمين...
                  </td>
                </tr>
              ) : pagedUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-14 text-center text-[14.5px] font-semibold text-[#5A6B7C]"
                  >
                    لا توجد حسابات مطابقة للبحث الحالي.
                  </td>
                </tr>
              ) : (
                pagedUsers.map((u) => {
                  const roleStyle = ROLE_STYLES[u.guard] ?? ROLE_STYLES.student;
                  const code = getUserCode(u);
                  const rawStatus = (
                    u.approval_status ?? "ACTIVE"
                  ).toUpperCase();
                  const isSuspended =
                    rawStatus === "SUSPENDED" || rawStatus === "REJECTED";
                  const isPending = rawStatus === "PENDING_APPROVAL";
                  const monogram = getArabicMonogram(u.name);

                  return (
                    <tr
                      key={`${u.guard}-${u.id}`}
                      className="h-[60px] transition-colors hover:bg-[#EEF2F7]/40"
                    >
                      <td className="px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                              isSuspended
                                ? "bg-[#FDF2F5] text-[#BE123C]"
                                : roleStyle.avatarBg
                            }`}
                            aria-hidden="true"
                          >
                            {monogram}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#112D4E]">
                            <span>{u.name}</span>
                            {u.guard === "teacher" &&
                              rawStatus === "ACTIVE" && (
                                <span
                                  className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#3F72AF] text-white"
                                  title="مدرس معتمد"
                                  aria-hidden="true"
                                >
                                  <svg
                                    className="h-2.5 w-2.5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={2.75}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <polyline points="20 6 9 17 4 12" />
                                  </svg>
                                </span>
                              )}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold ${roleStyle.pillBg}`}
                        >
                          {roleStyle.label}
                        </span>
                      </td>

                      <td className="px-4 whitespace-nowrap">
                        <span
                          dir="ltr"
                          className="inline-flex items-center rounded-lg bg-[#F4F6FA] px-2.5 py-1 font-mono text-[12.5px] font-semibold tabular-nums text-[#112D4E]"
                        >
                          {code}
                        </span>
                      </td>

                      <td className="px-4 whitespace-nowrap">
                        <span
                          dir="ltr"
                          className="inline-block text-[13px] font-normal tabular-nums text-[#52657A]"
                        >
                          {u.email_normalized ?? u.phone_e164 ?? "—"}
                        </span>
                      </td>

                      <td className="px-4 whitespace-nowrap">
                        {u.guard === "agent" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF0FC] px-2.5 py-1 text-[12px] font-semibold tabular-nums text-[#4F56B0]">
                            <span>{u.referred_teachers_count ?? 0}</span>
                            <span>
                              {(u.referred_teachers_count ?? 0) === 1
                                ? "مدرس"
                                : "مدرسين"}
                            </span>
                          </span>
                        ) : u.guard === "teacher" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF3FA] px-2.5 py-1 text-[12px] font-semibold tabular-nums text-[#2C5A8F]">
                            <span>{u.referred_students_count ?? 0}</span>
                            <span>
                              {(u.referred_students_count ?? 0) === 1
                                ? "طالب"
                                : "طلاب"}
                            </span>
                          </span>
                        ) : u.guard === "parent" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF1E6] px-2.5 py-1 text-[12px] font-semibold tabular-nums text-[#9A4A12]">
                            <span>{u.linked_children_count ?? 0}</span>
                            <span>
                              {(u.linked_children_count ?? 0) === 1
                                ? "ابن"
                                : "أبناء"}
                            </span>
                          </span>
                        ) : (
                          <span className="text-[12.5px] text-[#94A3B8]">
                            —
                          </span>
                        )}
                      </td>

                      <td className="px-4 whitespace-nowrap">
                        {isSuspended ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F5] px-2.5 py-1 text-[12px] font-semibold text-[#BE123C]">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#BE123C]" />
                            <span>
                              {rawStatus === "REJECTED" ? "مرفوض" : "معطّل"}
                            </span>
                          </span>
                        ) : isPending ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF7E6] px-2.5 py-1 text-[12px] font-semibold text-[#B45309]">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B45309]" />
                            <span>قيد المراجعة</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECF8F2] px-2.5 py-1 text-[12px] font-semibold text-[#15803D]">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#15803D]" />
                            <span>مفعّل</span>
                          </span>
                        )}
                      </td>

                      <td className="px-4 text-left whitespace-nowrap">
                        <button
                          type="button"
                          aria-label={`إجراءات ${u.name}`}
                          aria-expanded={
                            openMenu?.user.id === u.id &&
                            openMenu?.user.guard === u.guard
                          }
                          aria-haspopup="menu"
                          onClick={(e) => {
                            e.stopPropagation();
                            const isSame =
                              openMenu?.user.id === u.id &&
                              openMenu?.user.guard === u.guard;
                            if (isSame) {
                              setOpenMenu(null);
                              return;
                            }
                            const rect =
                              e.currentTarget.getBoundingClientRect();
                            const openUp =
                              window.innerHeight - rect.bottom < 140;
                            setOpenMenu({
                              user: u,
                              top: openUp ? rect.top - 6 : rect.bottom + 6,
                              left: Math.max(12, rect.left),
                              openUp,
                            });
                          }}
                          className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors ${
                            openMenu?.user.id === u.id &&
                            openMenu?.user.guard === u.guard
                              ? "bg-[#EEF3FA] text-[#112D4E]"
                              : "text-[#64748B] hover:bg-[#F4F6FA] hover:text-[#112D4E]"
                          }`}
                        >
                          <svg
                            aria-hidden="true"
                            className="h-[18px] w-[18px]"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <circle cx="12" cy="5" r="1.75" />
                            <circle cx="12" cy="12" r="1.75" />
                            <circle cx="12" cy="19" r="1.75" />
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

        {/* Clean RTL Pagination Footer */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#EEF2F6] pt-4">
          <p className="text-[13px] font-normal tabular-nums text-[#5A6B7C]">
            {filteredUsers.length === 0
              ? "عرض 0 من 0 مستخدم"
              : `عرض ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(
                  safePage * PAGE_SIZE,
                  filteredUsers.length,
                )} من ${filteredUsers.length} مستخدم`}
          </p>

          <nav
            aria-label="ترقيم صفحات المستخدمين"
            className="flex items-center gap-1.5"
          >
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg bg-[#F4F6FA] px-3 py-1.5 text-[13px] font-medium text-[#5A6B7C] transition-colors hover:bg-[#EEF2F7] disabled:cursor-not-allowed disabled:opacity-60"
            >
              السابق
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
                  className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[13px] tabular-nums transition-colors ${
                    active
                      ? "bg-[#112D4E] font-bold text-white"
                      : "bg-[#F4F6FA] font-semibold text-[#52657A] hover:bg-[#EEF2F7]"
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
              className="rounded-lg bg-[#F4F6FA] px-3 py-1.5 text-[13px] font-semibold text-[#112D4E] transition-colors hover:bg-[#EEF2F7] disabled:cursor-not-allowed disabled:opacity-60"
            >
              التالي
            </button>
          </nav>
        </div>
      </section>

      {/* Soft-Delete / Account Suspension Confirmation Modal (Exact Stitch v2) */}
      {suspendTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="suspend-modal-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/[0.28] p-4 backdrop-blur-[6px]"
          onClick={() => setSuspendTarget(null)}
        >
          <div
            className="w-full max-w-[480px] rounded-[28px] border border-[#112D4E]/[0.08] bg-white p-7 shadow-[0_24px_60px_-14px_rgba(17,45,78,0.22)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-[#FDF2F5] text-[#BE123C]"
                  aria-hidden="true"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
                    <path d="M12 9v4" />
                    <path d="M12 17h.01" />
                  </svg>
                </span>
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <h2
                    id="suspend-modal-heading"
                    className="text-[18px] leading-[1.4] font-bold text-[#112D4E]"
                  >
                    تعطيل حساب {suspendTarget.name}
                  </h2>
                  <span
                    dir="ltr"
                    className="inline-flex shrink-0 items-center rounded-md bg-[#F4F6FA] px-2 py-0.5 font-mono text-[12px] font-semibold tabular-nums text-[#52657A]"
                  >
                    {getUserCode(suspendTarget)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                aria-label="إغلاق نافذة التأكيد"
                onClick={() => setSuspendTarget(null)}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F4F6FA] text-[#52657A] transition-colors hover:bg-[#DBE2EF]"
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

            <div className="mt-4 rounded-[16px] border border-[#FECDD3] bg-[#FDF2F5] p-3.5">
              <p className="text-right text-[14px] leading-[1.65] font-normal text-[#9F1239]">
                لن يتمكن المستخدم من تسجيل الدخول، وسيُخفى ملفه من الدليل العام
                فوراً مع الاحتفاظ بجميع البيانات في الأرشيف.
              </p>
            </div>

            <div className="mt-[18px]">
              <label
                htmlFor="suspend-reason-input"
                className="mb-2 block text-right text-[14px] font-bold text-[#112D4E]"
              >
                سبب التعطيل (إلزامي)
              </label>
              <textarea
                id="suspend-reason-input"
                dir="rtl"
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                placeholder="اكتب سبب التعطيل ليُحفظ في سجل التدقيق..."
                className="h-[104px] w-full resize-none rounded-[16px] border-[1.5px] border-[#3F72AF] bg-white px-4 py-3 text-right text-[14px] leading-[1.6] text-[#112D4E] shadow-[0_0_0_5px_rgba(63,114,175,0.14)] placeholder:text-[#5A6B7C] focus:outline-none"
              />
            </div>

            <div className="mt-[22px] flex items-center gap-3">
              <button
                type="button"
                disabled={isSuspending}
                onClick={handleConfirmSuspend}
                className="inline-flex h-[48px] flex-1 cursor-pointer items-center justify-center rounded-full bg-[#C81E3A] text-[14px] font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
              >
                {isSuspending ? "جاري التعطيل..." : "تأكيد تعطيل الحساب"}
              </button>
              <button
                type="button"
                onClick={() => setSuspendTarget(null)}
                className="inline-flex h-[48px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F4F6FA] px-7 text-[14px] font-semibold text-[#112D4E] transition-colors hover:bg-[#DBE2EF]"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {resetTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/[0.28] p-4 backdrop-blur-[6px]"
          onClick={() => setResetTarget(null)}
        >
          <div
            className="w-full max-w-[440px] rounded-[28px] border border-[#112D4E]/[0.08] bg-white p-7 shadow-[0_24px_60px_-14px_rgba(17,45,78,0.22)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[18px] font-bold text-[#112D4E]">
                إعادة تعيين كلمة مرور {resetTarget.name}
              </h2>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F4F6FA] text-[#52657A] hover:bg-[#DBE2EF]"
              >
                ✕
              </button>
            </div>

            <p className="mt-2 text-[13.5px] text-[#5A6B7C]">
              أدخل كلمة مرور جديدة من 8 أحرف على الأقل. سيتم إنهاء جميع جلسات
              المستخدم الحالية فوراً.
            </p>

            <div className="mt-4">
              <label
                htmlFor="admin-reset-pw"
                className="mb-2 block text-[13.5px] font-bold text-[#112D4E]"
              >
                كلمة المرور الجديدة
              </label>
              <input
                id="admin-reset-pw"
                type="text"
                dir="ltr"
                value={resetPasswordVal}
                onChange={(e) => setResetPasswordVal(e.target.value)}
                placeholder="NewPass@2026!"
                className="h-[48px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14px] text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                disabled={isResetting}
                onClick={handleConfirmResetPassword}
                className="inline-flex h-[46px] flex-1 cursor-pointer items-center justify-center rounded-full bg-[#112D4E] text-[14px] font-bold text-white hover:bg-[#193d68] disabled:opacity-60"
              >
                {isResetting ? "جاري الحفظ..." : "تأكيد إعادة التعيين"}
              </button>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="inline-flex h-[46px] cursor-pointer items-center justify-center rounded-full bg-[#F4F6FA] px-6 text-[14px] font-semibold text-[#112D4E] hover:bg-[#DBE2EF]"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreateUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/[0.28] p-4 backdrop-blur-[6px]"
          onClick={() => setShowCreateUser(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-[480px] overflow-y-auto rounded-[28px] border border-[#112D4E]/[0.08] bg-white p-7 shadow-[0_24px_60px_-14px_rgba(17,45,78,0.22)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[18px] font-bold text-[#112D4E]">
                إضافة مستخدم جديد
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateUser(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F4F6FA] text-[#52657A] hover:bg-[#DBE2EF]"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#112D4E]">
                  نوع الحساب *
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(
                    [
                      { key: "teacher", label: "مدرس" },
                      { key: "agent", label: "وكيل" },
                      { key: "parent", label: "ولي أمر" },
                      { key: "student", label: "طالب" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setNewUserGuard(opt.key)}
                      className={`h-10 cursor-pointer rounded-[12px] text-[13px] font-bold transition ${
                        newUserGuard === opt.key
                          ? "bg-[#112D4E] text-white shadow-sm"
                          : "bg-[#F4F6FA] text-[#52657A] hover:bg-[#E8EEF6]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                  الاسم الكامل *
                </label>
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder={
                    newUserGuard === "agent"
                      ? "أكاديمية النور التعليمية"
                      : "أ. أحمد محمود"
                  }
                  className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-sm text-[#112D4E]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                  البريد الإلكتروني *
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="user@makanedu.com"
                  className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-sm text-[#112D4E]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                  رقم الهاتف *
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={newUserPhone}
                  onChange={(e) => setNewUserPhone(e.target.value)}
                  placeholder="01012345678"
                  className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-sm text-[#112D4E]"
                />
              </div>

              {newUserGuard === "teacher" && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                    التخصص / المادة (اختياري)
                  </label>
                  <input
                    type="text"
                    value={newUserSpecialty}
                    onChange={(e) => setNewUserSpecialty(e.target.value)}
                    placeholder="الرياضيات"
                    className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-sm text-[#112D4E]"
                  />
                </div>
              )}

              {newUserGuard === "student" && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                    الصف الدراسي (اختياري)
                  </label>
                  <input
                    type="text"
                    value={newUserGrade}
                    onChange={(e) => setNewUserGrade(e.target.value)}
                    placeholder="الصف الأول الثانوي"
                    className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-sm text-[#112D4E]"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                  كلمة المرور *
                </label>
                <input
                  type="password"
                  dir="ltr"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-sm text-[#112D4E]"
                />
              </div>

              {(newUserGuard === "teacher" || newUserGuard === "agent") && (
                <label className="flex cursor-pointer items-center gap-2.5 rounded-[14px] border border-[#E2E7F0] bg-[#F8FAFC] px-3.5 py-2.5 text-[13px] font-medium text-[#112D4E]">
                  <input
                    type="checkbox"
                    checked={newUserAutoApprove}
                    onChange={(e) => setNewUserAutoApprove(e.target.checked)}
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#112D4E]"
                  />
                  <span>تفعيل الحساب واعتماده مباشرةً (بدون انتظار المراجعة)</span>
                </label>
              )}
            </div>

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                disabled={creatingUser}
                onClick={handleCreateUser}
                className="inline-flex h-[46px] flex-1 cursor-pointer items-center justify-center rounded-full bg-[#112D4E] text-[14px] font-bold text-white hover:bg-[#193d68] disabled:opacity-60"
              >
                {creatingUser ? "جاري الإضافة..." : "إنشاء حساب المستخدم"}
              </button>
              <button
                type="button"
                onClick={() => setShowCreateUser(false)}
                className="inline-flex h-[46px] cursor-pointer items-center justify-center rounded-full bg-[#F4F6FA] px-6 text-[14px] font-semibold text-[#112D4E] hover:bg-[#DBE2EF]"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Platform User Modal */}
      {editTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/[0.28] p-4 backdrop-blur-[6px]"
          onClick={closeEditModal}
        >
          <div
            className="max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-[28px] border border-[#112D4E]/[0.08] bg-white p-7 shadow-[0_24px_60px_-14px_rgba(17,45,78,0.22)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[18px] font-bold text-[#112D4E]">
                  تعديل بيانات المستخدم
                </h2>
                <p className="mt-1 text-[12.5px] text-[#52657A]">
                  {editTarget.name} ·{" "}
                  {ROLE_STYLES[editTarget.guard]?.label ?? editTarget.guard}
                  {editDetail?.display_code ? (
                    <span
                      dir="ltr"
                      className="mr-2 inline-block rounded-full bg-[#F4F6FA] px-2 py-0.5 font-mono text-[11px] font-bold text-[#112D4E]"
                    >
                      {editDetail.display_code}
                    </span>
                  ) : null}
                </p>
              </div>
              <button
                type="button"
                disabled={editSaving}
                onClick={closeEditModal}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F4F6FA] text-[#52657A] hover:bg-[#DBE2EF] disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            {editError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-[#FECDD3] bg-[#FDF2F5] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#BE123C]"
              >
                {editError}
              </div>
            )}

            {editLoading ? (
              <div className="py-12 text-center text-sm text-[#52657A]">
                جاري تحميل بيانات المستخدم...
              </div>
            ) : editDetail ? (
              <>
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                      الاسم الكامل *
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-sm text-[#112D4E]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                        البريد الإلكتروني{" "}
                        {editTarget.guard === "student" ? "(اختياري)" : "*"}
                      </label>
                      <input
                        type="email"
                        dir="ltr"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-sm text-[#112D4E]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                        رقم الهاتف{" "}
                        {editTarget.guard === "student" ? "(اختياري)" : "*"}
                      </label>
                      <input
                        type="tel"
                        dir="ltr"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-sm text-[#112D4E]"
                      />
                    </div>
                  </div>

                  {editTarget.guard === "agent" && (
                    <div className="grid grid-cols-1 gap-3 border-t border-[#EEF2F7] pt-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                          نظام الصرف
                        </label>
                        <select
                          value={editPayoutMode}
                          onChange={(e) =>
                            setEditPayoutMode(e.target.value as PayoutMode)
                          }
                          className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-3 text-sm font-semibold text-[#112D4E]"
                        >
                          <option value="DIRECT_TO_TEACHERS">
                            مباشر للمدرسين
                          </option>
                          <option value="VIA_AGENT">عبر الوكيل</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                          العدد المتوقع للمدرسين
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={editExpectedTeachers}
                          onChange={(e) =>
                            setEditExpectedTeachers(e.target.value)
                          }
                          className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-sm text-[#112D4E]"
                        />
                      </div>
                    </div>
                  )}

                  {editTarget.guard === "teacher" && (
                    <div className="space-y-3 border-t border-[#EEF2F7] pt-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                            النوع
                          </label>
                          <select
                            value={editGender}
                            onChange={(e) =>
                              setEditGender(
                                e.target.value as "male" | "female",
                              )
                            }
                            className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-3 text-sm font-semibold text-[#112D4E]"
                          >
                            <option value="male">مدرس</option>
                            <option value="female">مدرسة</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                            التخصص
                          </label>
                          <input
                            type="text"
                            value={editSpecialty}
                            onChange={(e) => setEditSpecialty(e.target.value)}
                            className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-sm text-[#112D4E]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                          النبذة التعريفية
                        </label>
                        <textarea
                          rows={3}
                          value={editBio}
                          onChange={(e) => setEditBio(e.target.value)}
                          className="w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 py-2.5 text-sm text-[#112D4E]"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                            سنوات الخبرة
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={editYearsExp}
                            onChange={(e) => setEditYearsExp(e.target.value)}
                            className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-3 text-sm text-[#112D4E]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                            سعر الحصة (ج.م)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={editPricePerSession}
                            onChange={(e) =>
                              setEditPricePerSession(e.target.value)
                            }
                            className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-3 text-sm text-[#112D4E]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                            حساب InstaPay
                          </label>
                          <input
                            type="text"
                            dir="ltr"
                            value={editInstapay}
                            onChange={(e) => setEditInstapay(e.target.value)}
                            className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-3 text-right text-sm text-[#112D4E]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                            المراحل (مفصولة بفاصلة)
                          </label>
                          <input
                            type="text"
                            value={editStagesText}
                            onChange={(e) => setEditStagesText(e.target.value)}
                            placeholder="ابتدائي، إعدادي، ثانوي"
                            className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-sm text-[#112D4E]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                            لغات التدريس (مفصولة بفاصلة)
                          </label>
                          <input
                            type="text"
                            value={editLangsText}
                            onChange={(e) => setEditLangsText(e.target.value)}
                            placeholder="العربية، الإنجليزية"
                            className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-sm text-[#112D4E]"
                          />
                        </div>
                      </div>

                      {subjectOptions.length > 0 && (
                        <div>
                          <label className="mb-1.5 block text-xs font-bold text-[#112D4E]">
                            المواد
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {subjectOptions.map((sub) => {
                              const active = editSubjectIds.includes(sub.id);
                              return (
                                <button
                                  key={sub.id}
                                  type="button"
                                  onClick={() =>
                                    toggleEditId(
                                      editSubjectIds,
                                      sub.id,
                                      setEditSubjectIds,
                                    )
                                  }
                                  className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-semibold transition ${
                                    active
                                      ? "bg-[#112D4E] text-white"
                                      : "bg-[#F4F6FA] text-[#4B607F] hover:bg-[#E2E7F0]"
                                  }`}
                                >
                                  {sub.name_ar}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {curriculumOptions.length > 0 && (
                        <div>
                          <label className="mb-1.5 block text-xs font-bold text-[#112D4E]">
                            المناهج
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {curriculumOptions.map((cur) => {
                              const active = editCurriculumIds.includes(cur.id);
                              return (
                                <button
                                  key={cur.id}
                                  type="button"
                                  onClick={() =>
                                    toggleEditId(
                                      editCurriculumIds,
                                      cur.id,
                                      setEditCurriculumIds,
                                    )
                                  }
                                  className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-semibold transition ${
                                    active
                                      ? "bg-[#3F72AF] text-white"
                                      : "bg-[#F4F6FA] text-[#4B607F] hover:bg-[#E2E7F0]"
                                  }`}
                                >
                                  {cur.name_ar}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <label className="flex cursor-pointer items-center gap-2.5 rounded-[14px] border border-[#E2E7F0] bg-[#F8FAFC] px-3.5 py-2.5 text-[13px] font-medium text-[#112D4E]">
                        <input
                          type="checkbox"
                          checked={editIsVisible}
                          onChange={(e) => setEditIsVisible(e.target.checked)}
                          className="h-4 w-4 rounded border-[#CBD5E1] accent-[#112D4E]"
                        />
                        <span>ظاهر في دليل المدرسين العام</span>
                      </label>
                    </div>
                  )}

                  {editTarget.guard === "parent" && (
                    <div className="border-t border-[#EEF2F7] pt-3">
                      <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                        قناة التواصل المفضلة
                      </label>
                      <select
                        value={editPreferredChannel}
                        onChange={(e) =>
                          setEditPreferredChannel(
                            e.target.value as "whatsapp" | "email" | "both",
                          )
                        }
                        className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-3 text-sm font-semibold text-[#112D4E]"
                      >
                        <option value="whatsapp">واتساب</option>
                        <option value="email">البريد الإلكتروني</option>
                        <option value="both">واتساب والبريد معاً</option>
                      </select>
                    </div>
                  )}

                  {editTarget.guard === "student" && (
                    <div className="grid grid-cols-1 gap-3 border-t border-[#EEF2F7] pt-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                          الصف الدراسي
                        </label>
                        <input
                          type="text"
                          value={editGradeLevel}
                          onChange={(e) => setEditGradeLevel(e.target.value)}
                          className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-sm text-[#112D4E]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                          تاريخ الميلاد
                        </label>
                        <input
                          type="date"
                          dir="ltr"
                          value={editBirthDate}
                          onChange={(e) => setEditBirthDate(e.target.value)}
                          className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-sm text-[#112D4E]"
                        />
                      </div>
                      {curriculumOptions.length > 0 && (
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-bold text-[#112D4E]">
                            المنهج الدراسي
                          </label>
                          <select
                            value={editCurriculumId}
                            onChange={(e) =>
                              setEditCurriculumId(e.target.value)
                            }
                            className="h-[44px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-3 text-sm font-semibold text-[#112D4E]"
                          >
                            <option value="">غير محدد</option>
                            {curriculumOptions.map((cur) => (
                              <option key={cur.id} value={cur.id}>
                                {cur.name_ar}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center gap-3">
                  <button
                    type="button"
                    disabled={editSaving}
                    onClick={() => void handleSaveEdit()}
                    className="inline-flex h-[46px] flex-1 cursor-pointer items-center justify-center rounded-full bg-[#112D4E] text-[14px] font-bold text-white hover:bg-[#193d68] disabled:opacity-60"
                  >
                    {editSaving ? "جاري الحفظ..." : "حفظ التعديلات"}
                  </button>
                  <button
                    type="button"
                    disabled={editSaving}
                    onClick={closeEditModal}
                    className="inline-flex h-[46px] cursor-pointer items-center justify-center rounded-full bg-[#F4F6FA] px-6 text-[14px] font-semibold text-[#112D4E] hover:bg-[#DBE2EF] disabled:opacity-50"
                  >
                    إلغاء
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* Floating Row Actions Menu */}
      {openMenu && (
        <div
          role="menu"
          onClick={(e) => e.stopPropagation()}
          style={{
            top: openMenu.top,
            left: openMenu.left,
            transform: openMenu.openUp ? "translateY(-100%)" : undefined,
          }}
          className="fixed z-50 min-w-[196px] overflow-hidden rounded-[16px] border border-[#112D4E]/10 bg-white p-1.5 shadow-[0_14px_34px_rgba(17,45,78,0.12)]"
        >
          {(() => {
            const target = openMenu.user;
            const status = (target.approval_status ?? "ACTIVE").toUpperCase();
            const isTargetSuspended =
              status === "SUSPENDED" || status === "REJECTED";

            const editActionButton = (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  void openEditModal(target);
                }}
                className="mb-0.5 flex w-full cursor-pointer items-center gap-2.5 rounded-[11px] px-3 py-2.5 text-right text-[13px] font-semibold text-[#112D4E] transition-colors hover:bg-[#F4F6FA]"
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-[#52657A]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
                <span>تعديل البيانات</span>
              </button>
            );

            if (isTargetSuspended) {
              return (
                <>
                  {editActionButton}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenu(null);
                      void handleActivate(target);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-[11px] px-3 py-2.5 text-right text-[13px] font-semibold text-[#15803D] transition-colors hover:bg-[#ECF8F2]"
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
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    <span>إعادة تفعيل الحساب</span>
                  </button>
                </>
              );
            }

            return (
              <>
                {editActionButton}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenu(null);
                    setResetTarget(target);
                    setResetPasswordVal("");
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-[11px] px-3 py-2.5 text-right text-[13px] font-semibold text-[#112D4E] transition-colors hover:bg-[#F4F6FA]"
                >
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#52657A]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
                    <circle
                      cx="16.5"
                      cy="7.5"
                      r=".5"
                      fill="currentColor"
                    />
                  </svg>
                  <span>إعادة تعيين كلمة المرور</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenu(null);
                    setSuspendTarget(target);
                    setSuspendReason("");
                  }}
                  className="mt-0.5 flex w-full cursor-pointer items-center gap-2.5 rounded-[11px] px-3 py-2.5 text-right text-[13px] font-semibold text-[#BE123C] transition-colors hover:bg-[#FDF2F5]"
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
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <line x1="17" x2="22" y1="8" y2="13" />
                    <line x1="22" x2="17" y1="8" y2="13" />
                  </svg>
                  <span>تعطيل الحساب</span>
                </button>
              </>
            );
          })()}
        </div>
      )}
    </>
  );
}
