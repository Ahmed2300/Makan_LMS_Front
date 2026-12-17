"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Plus,
  UserPlus,
  Users,
  X,
} from "@/components/shared/Icons";
import { ParentSidebar } from "@/components/parent/ParentSidebar";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { useRealtimePulse } from "@/hooks/useRealtimePulse";
import { ApiError, getAccessToken } from "@/lib/api/client";
import {
  createChildStudent,
  getParentDashboard,
  linkStudentByCode,
  resetChildPassword,
  type ParentDashboardPayload,
} from "@/lib/api/parent";
import type { ParentChild } from "@/lib/api/types";

const GRADE_OPTIONS = [
  "الصف الرابع الابتدائي",
  "الصف الخامس الابتدائي",
  "الصف السادس الابتدائي",
  "الصف الأول الإعدادي",
  "الصف الثاني الإعدادي",
  "الصف الثالث الإعدادي",
  "الصف الأول الثانوي",
  "الصف الثاني الثانوي",
  "الصف الثالث الثانوي",
];

export default function ParentDashboardPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<ParentDashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [copiedParentCode, setCopiedParentCode] = useState(false);
  const [copiedChildCodeId, setCopiedChildCodeId] = useState<string | null>(null);

  // Inline Link Child Form (Stitch left column top card)
  const [linkCode, setLinkCode] = useState("");
  const [linkingChild, setLinkingChild] = useState(false);

  // Add Child Modal (< 16 years)
  const [showAddModal, setShowAddModal] = useState(false);
  const [childName, setChildName] = useState("");
  const [childBirthDate, setChildBirthDate] = useState("2013-05-01");
  const [childGrade, setChildGrade] = useState("الصف الأول الإعدادي");
  const [childPassword, setChildPassword] = useState("");
  const [addingChild, setAddingChild] = useState(false);

  // Reset Password Modal
  const [resetTarget, setResetTarget] = useState<ParentChild | null>(null);
  const [newChildPassword, setNewChildPassword] = useState("");
  const [resettingPwd, setResettingPwd] = useState(false);

  const load = useCallback(async () => {
    if (!getAccessToken()) {
      router.replace("/login");
      return;
    }
    try {
      const res = await getParentDashboard();
      setDashboard(res);
    } catch {
      router.replace("/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  useRealtimePulse({
    intervalMs: 5000,
    onPulse: () => {
      void getParentDashboard()
        .then((res) => setDashboard(res))
        .catch(() => {});
    },
  });

  const handleAddChild = async (e: FormEvent) => {
    e.preventDefault();
    setAddingChild(true);
    setFeedback(null);
    try {
      await createChildStudent({
        name: childName.trim(),
        birth_date: childBirthDate,
        grade_level: childGrade,
        password: childPassword,
      });
      setShowAddModal(false);
      setChildName("");
      setChildPassword("");
      setFeedback({ type: "success", text: "تم إنشاء وربط حساب الطالب بنجاح." });
      await load();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "تعذر إنشاء حساب الطالب.",
      });
    } finally {
      setAddingChild(false);
    }
  };

  const handleLinkChild = async (e: FormEvent) => {
    e.preventDefault();
    if (!linkCode.trim()) return;
    setLinkingChild(true);
    setFeedback(null);
    try {
      await linkStudentByCode(linkCode.trim().toUpperCase());
      setLinkCode("");
      setFeedback({ type: "success", text: "تم ربط حساب الطالب بحسابك بنجاح." });
      await load();
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "لم يتم العثور على طالب بهذا الكود.",
      });
    } finally {
      setLinkingChild(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResettingPwd(true);
    setFeedback(null);
    try {
      await resetChildPassword(resetTarget.id, newChildPassword);
      setFeedback({
        type: "success",
        text: `تم تعيين كلمة مرور مؤقتة للطالب ${resetTarget.name}. سيُطلب منه تغييرها عند الدخول.`,
      });
      setResetTarget(null);
      setNewChildPassword("");
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "تعذر تحديث كلمة المرور.",
      });
    } finally {
      setResettingPwd(false);
    }
  };

  const childrenList = dashboard?.linked_students ?? dashboard?.children ?? [];
  const parentCode = dashboard?.display_code || dashboard?.parent_code || "—";

  function handleCopyParentCode() {
    navigator.clipboard?.writeText(parentCode);
    setCopiedParentCode(true);
    setTimeout(() => setCopiedParentCode(false), 1800);
  }

  function handleCopyChildCode(id: string, code: string) {
    navigator.clipboard?.writeText(code);
    setCopiedChildCodeId(id);
    setTimeout(() => setCopiedChildCodeId((prev) => (prev === id ? null : prev)), 1500);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
        <ParentSidebar />
        <main className="min-w-0 flex-1">
          <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-5 py-6 sm:px-7">
            <div className="h-16 w-64 animate-pulse rounded-2xl bg-[#E8EDF4]" />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,66fr)_minmax(0,34fr)]">
              <div className="flex flex-col gap-4">
                <div className="h-[156px] animate-pulse rounded-[24px] bg-white" />
                <div className="h-[156px] animate-pulse rounded-[24px] bg-white" />
              </div>
              <div className="flex flex-col gap-5">
                <div className="h-[220px] animate-pulse rounded-[24px] bg-white" />
                <div className="h-[190px] animate-pulse rounded-[24px] bg-[#112D4E]/15" />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <ParentSidebar />

      <main id="parent-dashboard" className="min-w-0 flex-1">
        <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-5 py-6 sm:px-7">
          {/* 1. CLEAN HEADER (Stitch 1:1) */}
          <header className="relative z-30 flex items-center justify-between gap-4">
            <div className="flex min-w-0 flex-col items-start">
              <h1 className="text-[28px] font-bold leading-[1.3] text-[#112D4E]">
                أهلاً، {dashboard?.name || "ولي الأمر"}
              </h1>
              <p className="mt-1 text-[14px] leading-[1.5] text-[#52657A]">
                تابع حسابات أبنائك المرتبطين وتصفّح المدرسين المعتمدين.
              </p>
            </div>

            <NotificationBell allHref="/parent/notifications" />
          </header>

          {feedback && (
            <div
              className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-bold ${
                feedback.type === "success"
                  ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]"
                  : "border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]"
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback.text}</span>
            </div>
          )}

          {/* 2. ASYMMETRIC TWO-COLUMN BENTO LAYOUT (66% Right | 34% Left) */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,66fr)_minmax(0,34fr)]">
            {/* RIGHT COLUMN (~66%) */}
            <div className="flex min-w-0 flex-col gap-5">
              {/* Section Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-[18px] font-bold leading-[1.4] text-[#112D4E]">
                    الأبناء المرتبطون
                  </h2>
                  <span className="inline-flex items-center justify-center rounded-full bg-[#EBF3FA] px-2.5 py-0.5 text-[13px] font-bold tabular-nums text-[#3F72AF]">
                    {childrenList.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="inline-flex h-[38px] items-center gap-1.5 rounded-full bg-[#112D4E] px-4 text-[12.5px] font-bold text-white transition-colors hover:bg-[#193D68]"
                >
                  <Plus className="h-4 w-4" />
                  إضافة ابن جديد
                </button>
              </div>

              {/* Children Cards Stack */}
              {childrenList.length === 0 ? (
                <div className="rounded-[24px] border border-dashed border-[#CBD5E1] bg-white p-10 text-center">
                  <Users className="mx-auto mb-3 h-10 w-10 text-[#94A3B8]" />
                  <h3 className="text-[16px] font-bold text-[#112D4E]">
                    لا يوجد أبناء مرتبطون بحسابك بعد
                  </h3>
                  <p className="mt-1 text-[13px] text-[#52657A]">
                    أضف ابناً جديداً أقل من 16 سنة، أو أدخل كود الطالب في البطاقة الجانبية لربطه بحسابك.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {childrenList.map((child) => {
                    const isCopied = copiedChildCodeId === child.id;
                    const initials = child.name.trim().slice(0, 2);
                    return (
                      <article
                        key={child.id}
                        className="rounded-[24px] border border-[#E8EDF4] bg-white p-[22px] shadow-[0_2px_6px_rgba(17,45,78,0.03),0_14px_32px_-12px_rgba(17,45,78,0.06)]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3.5">
                            <div
                              className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#EBF3FA] text-[16px] font-bold text-[#112D4E]"
                              style={{ boxShadow: "0 2px 8px rgba(17, 45, 78, 0.10)" }}
                            >
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <h3 className="truncate text-[17px] font-bold leading-[1.35] text-[#112D4E]">
                                {child.name}
                              </h3>
                              <p className="mt-0.5 truncate text-[13px] leading-[1.4] text-[#52657A]">
                                {child.grade_level || "طالب في منصة مكان"}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyChildCode(child.id, child.student_code)}
                            className="inline-flex shrink-0 items-center gap-2 rounded-[10px] border border-[#E2E8F0] bg-[#F4F6FA] px-3 py-1.5 font-mono text-[13px] font-bold tabular-nums text-[#112D4E] transition-colors hover:bg-[#EEF2F7]"
                          >
                            <span dir="ltr">{isCopied ? "تم النسخ" : child.student_code}</span>
                            {isCopied ? (
                              <Check className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5 shrink-0 text-[#52657A]" />
                            )}
                          </button>
                        </div>

                        <hr className="my-4 border-0 border-t border-[#F0F3F8]" />

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2.5 text-[13.5px]">
                            <span className="text-[#52657A]">حساب الطالب مفعّل</span>
                            <Link
                              href="/teachers"
                              className="inline-flex items-center gap-1 font-semibold text-[#3F72AF] transition-colors hover:text-[#112D4E]"
                            >
                              <span>اختر مدرساً من الدليل</span>
                              <span aria-hidden="true">←</span>
                            </Link>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                            <Link
                              href={`/parent/children/${child.id}`}
                              className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-[#3F72AF] transition-colors hover:bg-[#EEF2F7]"
                            >
                              تفاصيل الطالب
                            </Link>
                            <button
                              type="button"
                              onClick={() => setResetTarget(child)}
                              className="inline-flex h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F4F6FA] px-3.5 text-[12.5px] font-semibold text-[#112D4E] transition-colors hover:bg-[#EEF2F7]"
                            >
                              <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#52657A]" />
                              <span>إعادة تعيين كلمة المرور</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Bottom Discovery Banner Card (Stitch 1:1) */}
              <section
                aria-labelledby="explore-directory-title"
                className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[#D8E6F5] p-[22px]"
                style={{
                  background: "linear-gradient(135deg, #EBF3FA 0%, #F4F8FD 100%)",
                }}
              >
                <div className="min-w-0">
                  <h2
                    id="explore-directory-title"
                    className="text-[16px] font-bold leading-[1.4] text-[#112D4E]"
                  >
                    ابحث عن مدرسين معتمدين لأبنائك
                  </h2>
                  <p className="mt-1 text-[13.5px] leading-[1.5] text-[#52657A]">
                    قارن بين المدرسين المعتمدين وشاهد الأسعار والفيديوهات التعريفية.
                  </p>
                </div>

                <Link
                  href="/teachers"
                  className="inline-flex h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#3F72AF] px-5 text-[13.5px] font-bold text-white transition-colors hover:bg-[#346096]"
                >
                  <span>تصفّح دليل المدرسين</span>
                  <span aria-hidden="true">←</span>
                </Link>
              </section>
            </div>

            {/* LEFT COLUMN (~34%, Sticky) */}
            <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-6">
              {/* Top Card: ربط ابن أو ابنة جديد */}
              <section
                aria-labelledby="link-child-title"
                className="rounded-[24px] border border-[#E8EDF4] bg-white p-6 shadow-[0_2px_6px_rgba(17,45,78,0.03),0_14px_32px_-12px_rgba(17,45,78,0.06)]"
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFF1E4] text-[#D97724]"
                  >
                    <UserPlus className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h2
                      id="link-child-title"
                      className="text-[16px] font-bold leading-[1.4] text-[#112D4E]"
                    >
                      ربط ابن أو ابنة جديد
                    </h2>
                    <p className="mt-0.5 text-[13px] leading-[1.5] text-[#52657A]">
                      أدخل كود الطالب لإضافته إلى حسابك فوراً.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleLinkChild} className="mt-4 flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="child-code-input"
                      className="text-right text-[13.5px] font-semibold text-[#112D4E]"
                    >
                      كود الطالب
                    </label>
                    <input
                      id="child-code-input"
                      type="text"
                      dir="auto"
                      required
                      value={linkCode}
                      onChange={(e) => setLinkCode(e.target.value)}
                      placeholder="مثال: STD-0003"
                      className="h-[48px] w-full rounded-[14px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14.5px] font-medium tabular-nums text-[#112D4E] transition-colors placeholder:text-[#64748B] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={linkingChild}
                    className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#112D4E] text-[14px] font-bold text-white transition-colors hover:bg-[#193D68] disabled:opacity-60"
                  >
                    <span>{linkingChild ? "جاري الربط..." : "ربط الحساب"}</span>
                    <span aria-hidden="true">←</span>
                  </button>
                </form>
              </section>

              {/* Bottom Card: Parent Identity Pass */}
              <section
                aria-labelledby="parent-pass-label"
                className="rounded-[24px] p-6 text-white shadow-[0_18px_36px_-12px_rgba(17,45,78,0.28)]"
                style={{
                  backgroundColor: "#112D4E",
                  backgroundImage:
                    "linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px)",
                  backgroundSize: "36px 36px",
                }}
              >
                <div className="flex items-center justify-between">
                  <span id="parent-pass-label" className="text-[12px] font-medium text-[#B8C9DF]">
                    بطاقة ولي الأمر
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full bg-[#E8C86A]"
                  />
                </div>

                <div className="mt-4">
                  <p
                    dir="ltr"
                    className="text-right font-mono text-[28px] font-bold leading-[1.2] tabular-nums text-white"
                  >
                    {parentCode}
                  </p>
                  <p className="mt-1.5 text-[13px] tabular-nums text-[#9FB3CC]">
                    {childrenList.length} أبناء مرتبطون بحسابك
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyParentCode}
                  className="mt-5 inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {copiedParentCode ? (
                    <Check className="h-4 w-4 shrink-0 text-[#E8C86A]" />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0" />
                  )}
                  <span>{copiedParentCode ? "تم النسخ" : "نسخ الكود"}</span>
                </button>
              </section>
            </div>
          </div>
        </div>
      </main>

      {/* Add Child Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#112D4E]">
                إضافة حساب ابن جديد
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddChild} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold">اسم الطالب *</label>
                <input
                  type="text"
                  required
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="يوسف أحمد"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    تاريخ الميلاد *
                  </label>
                  <input
                    type="date"
                    dir="ltr"
                    required
                    value={childBirthDate}
                    onChange={(e) => setChildBirthDate(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    الصف الدراسي *
                  </label>
                  <select
                    value={childGrade}
                    onChange={(e) => setChildGrade(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">
                  كلمة مرور للطالب *
                </label>
                <input
                  type="password"
                  dir="ltr"
                  required
                  minLength={8}
                  value={childPassword}
                  onChange={(e) => setChildPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={addingChild}
                className="w-full rounded-full bg-[#112D4E] py-3 text-xs font-bold text-white hover:bg-[#193D68] disabled:opacity-60"
              >
                {addingChild ? "جاري الإنشاء..." : "إنشاء وربط حساب الطالب"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Reset Child Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#112D4E]">
                تعيين كلمة مرور مؤقتة — {resetTarget.name}
              </h3>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold">
                  كلمة المرور المؤقتة الجديدة *
                </label>
                <input
                  type="password"
                  dir="ltr"
                  required
                  minLength={8}
                  value={newChildPassword}
                  onChange={(e) => setNewChildPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={resettingPwd}
                className="w-full rounded-full bg-[#112D4E] py-3 text-xs font-bold text-white hover:bg-[#193D68] disabled:opacity-60"
              >
                {resettingPwd ? "جاري التحديث..." : "حفظ كلمة المرور المؤقتة"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
