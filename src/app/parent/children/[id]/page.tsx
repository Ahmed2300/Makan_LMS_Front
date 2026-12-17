"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ParentSidebar } from "@/components/parent/ParentSidebar";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { Check, Copy, KeyRound, X } from "@/components/shared/Icons";
import { ApiError } from "@/lib/api/client";
import {
  getLinkedChildDetails,
  resetChildPassword,
  unlinkChildStudent,
  type LinkedChildDetail,
} from "@/lib/api/parent";
import { getTeacherDefaultVisual } from "@/lib/teacherVisuals";

function formatJoinedDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export default function ParentChildDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const childId = typeof params?.id === "string" ? params.id : "";

  const [child, setChild] = useState<LinkedChildDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [copiedCode, setCopiedCode] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Reset Password Modal
  const [showResetModal, setShowResetModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [resettingPwd, setResettingPwd] = useState(false);

  // Unlink Confirmation Modal
  const [showUnlinkModal, setShowUnlinkModal] = useState(false);
  const [unlinking, setUnlinking] = useState(false);

  const loadChild = useCallback(async () => {
    if (!childId) return;
    setLoading(true);
    try {
      const res = await getLinkedChildDetails(childId);
      setChild(res);
      setNotFound(false);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [childId]);

  useEffect(() => {
    void loadChild();
  }, [loadChild]);

  function handleCopyCode() {
    if (!child?.student_code) return;
    navigator.clipboard?.writeText(child.student_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }

  async function handleResetPassword(e: FormEvent) {
    e.preventDefault();
    if (!child) return;
    setResettingPwd(true);
    setFeedback(null);
    try {
      await resetChildPassword(child.id, newPassword);
      setShowResetModal(false);
      setNewPassword("");
      setFeedback({
        type: "success",
        text: `تم تعيين كلمة مرور مؤقتة للطالب ${child.name}. سيُطلب منه تغييرها عند تسجيل الدخول القادم.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "تعذّر تحديث كلمة المرور.",
      });
    } finally {
      setResettingPwd(false);
    }
  }

  async function handleUnlink() {
    if (!child) return;
    setUnlinking(true);
    setFeedback(null);
    try {
      await unlinkChildStudent(child.id);
      router.replace("/parent/dashboard");
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "تعذّر فك ربط الحساب.",
      });
      setUnlinking(false);
      setShowUnlinkModal(false);
    }
  }

  const teacherVisual = child?.origin_teacher
    ? getTeacherDefaultVisual({
        id: child.origin_teacher.id,
        avatar_url: child.origin_teacher.avatar_url,
        gender:
          child.origin_teacher.gender === "female"
            ? "female"
            : child.origin_teacher.gender === "male"
              ? "male"
              : undefined,
      })
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <ParentSidebar />
      <main className="min-w-0 flex-1">
        <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-5 py-6 sm:px-7">
          {loading ? (
            <div className="flex flex-col gap-6">
              <div className="h-12 w-72 animate-pulse rounded-xl bg-[#E8EDF4]" />
              <div className="h-[210px] animate-pulse rounded-[24px] bg-white" />
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,66fr)_minmax(0,34fr)]">
                <div className="h-[280px] animate-pulse rounded-[24px] bg-white" />
                <div className="h-[280px] animate-pulse rounded-[24px] bg-[#112D4E]/15" />
              </div>
            </div>
          ) : notFound || !child ? (
            <div className="rounded-[24px] border border-[#E8EDF4] bg-white p-12 text-center shadow-[0_2px_6px_rgba(17,45,78,0.03)]">
              <h1 className="text-[20px] font-bold text-[#112D4E]">
                تعذّر العثور على بيانات الطالب
              </h1>
              <p className="mt-2 text-[14px] text-[#52657A]">
                قد يكون الحساب غير مرتبط بحسابك أو تم فك ربطه مؤخراً.
              </p>
              <Link
                href="/parent/dashboard"
                className="mt-5 inline-flex h-[42px] items-center justify-center rounded-full bg-[#112D4E] px-6 text-[13.5px] font-bold text-white"
              >
                العودة للوحة ولي الأمر →
              </Link>
            </div>
          ) : (
            <>
              {/* Top Breadcrumb & Back + Notification Bell */}
              <header className="relative z-30 flex flex-wrap items-center justify-between gap-4">
                <nav
                  aria-label="مسار الصفحة"
                  className="flex items-center gap-2 text-[13px] text-[#52657A]"
                >
                  <Link
                    href="/parent/dashboard"
                    className="transition-colors hover:text-[#112D4E]"
                  >
                    لوحة ولي الأمر
                  </Link>
                  <span aria-hidden="true">/</span>
                  <span className="font-semibold text-[#112D4E]">{child.name}</span>
                </nav>

                <div className="flex items-center gap-3">
                  <Link
                    href="/parent/dashboard"
                    className="inline-flex h-[40px] items-center justify-center gap-2 rounded-full border border-[#E2E7F0] bg-white px-4 text-[13px] font-semibold text-[#112D4E] transition-colors hover:bg-[#EEF2F7]"
                  >
                    <span>العودة للوحة ولي الأمر →</span>
                  </Link>
                  <NotificationBell allHref="/parent/notifications" />
                </div>
              </header>

              {feedback && (
                <div
                  className={`rounded-2xl border px-4 py-3 text-[13px] font-semibold ${
                    feedback.type === "success"
                      ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]"
                      : "border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]"
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              {/* TOP EDITORIAL STUDENT IDENTITY HERO CARD */}
              <section
                aria-labelledby="child-hero-name"
                className="overflow-hidden rounded-[24px] border border-[#E8EDF4] bg-white shadow-[0_2px_6px_rgba(17,45,78,0.03),0_14px_32px_-12px_rgba(17,45,78,0.06)]"
              >
                <div
                  className="relative h-[116px] w-full overflow-hidden"
                  style={{
                    background:
                      "linear-gradient(135deg, #D6E8F7 0%, #EBF3FA 55%, #E8EEF9 100%)",
                  }}
                >
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    viewBox="0 0 1120 116"
                    fill="none"
                    preserveAspectRatio="none"
                  >
                    <circle
                      cx="140"
                      cy="-16"
                      r="145"
                      stroke="rgba(255, 255, 255, 0.56)"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx="140"
                      cy="-16"
                      r="95"
                      stroke="rgba(63, 114, 175, 0.06)"
                      strokeWidth="1"
                    />
                    <circle
                      cx="960"
                      cy="130"
                      r="165"
                      stroke="rgba(255, 255, 255, 0.50)"
                      strokeWidth="1.5"
                    />
                  </svg>
                </div>

                <div className="px-6 pb-[22px] sm:px-7">
                  <div className="relative z-10 -mt-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <div className="flex min-w-0 flex-wrap items-end gap-4">
                      <div
                        className="flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-full border-4 border-white bg-[#112D4E] text-[26px] font-bold text-white"
                        style={{ boxShadow: "0 6px 18px rgba(17, 45, 78, 0.12)" }}
                      >
                        {child.name.trim().slice(0, 2)}
                      </div>

                      <div className="min-w-0 pb-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h1
                            id="child-hero-name"
                            className="text-[22px] font-bold leading-[1.3] text-[#112D4E]"
                          >
                            {child.name}
                          </h1>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F7F0] px-2.5 py-0.5 text-[12px] font-bold text-[#15803D]">
                            <span aria-hidden="true">•</span>
                            <span>مفعّل</span>
                          </span>
                        </div>
                        <p className="mt-1 text-[14px] leading-[1.45] text-[#52657A]">
                          {[
                            child.grade_level || "طالب في منصة مكان",
                            child.curriculum,
                            child.location,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 pb-1">
                      <button
                        type="button"
                        onClick={() => setShowResetModal(true)}
                        className="inline-flex h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#112D4E] px-[22px] text-[13.5px] font-bold text-white transition-opacity hover:opacity-95"
                      >
                        <KeyRound className="h-4 w-4 shrink-0" />
                        <span>إعادة تعيين كلمة المرور</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* ASYMMETRIC TWO-COLUMN BENTO GRID (66% Right | 34% Left) */}
              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,66fr)_minmax(0,34fr)]">
                {/* RIGHT COLUMN (~66%) */}
                <div className="flex min-w-0 flex-col gap-5">
                  {/* Card 1: المدرس المرتبط */}
                  <section
                    aria-labelledby="linked-teacher-title"
                    className="rounded-[24px] border border-[#E8EDF4] bg-white p-6 shadow-[0_2px_6px_rgba(17,45,78,0.03),0_14px_32px_-12px_rgba(17,45,78,0.06)]"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h2
                        id="linked-teacher-title"
                        className="text-[17px] font-bold text-[#112D4E]"
                      >
                        المدرس المرتبط
                      </h2>
                      <Link
                        href="/teachers"
                        className="whitespace-nowrap text-[13px] font-semibold text-[#3F72AF] transition-colors hover:text-[#112D4E]"
                      >
                        تصفّح مدرسين آخرين ←
                      </Link>
                    </div>

                    {child.origin_teacher && teacherVisual ? (
                      <div className="flex flex-col justify-between gap-4 rounded-[18px] border border-[#EDF1F7] bg-[#F9FAFC] p-[18px] sm:flex-row sm:items-center">
                        <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
                          <div
                            className="h-[60px] w-[60px] shrink-0 overflow-hidden rounded-full"
                            style={{ background: teacherVisual.avatarGradient }}
                          >
                            <img
                              src={teacherVisual.avatarSrc}
                              alt={child.origin_teacher.name}
                              className="h-full w-full object-cover object-top"
                            />
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="text-[16px] font-bold leading-[1.35] text-[#112D4E]">
                                {child.origin_teacher.name}
                              </p>
                              <span
                                title="مدرس معتمد"
                                className="inline-flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full bg-[#3F72AF] text-white"
                              >
                                <Check className="h-2.5 w-2.5" />
                              </span>
                            </div>

                            <p className="mt-0.5 text-[13.5px] text-[#52657A]">
                              {child.origin_teacher.subjects.length > 0
                                ? child.origin_teacher.subjects.join(" · ")
                                : child.origin_teacher.specialty || "مدرس معتمد"}
                              {child.origin_teacher.curricula.length > 0
                                ? ` · ${child.origin_teacher.curricula[0]}`
                                : ""}
                            </p>

                            {child.origin_teacher.price_per_session !== null && (
                              <div className="mt-2">
                                <span className="inline-flex items-center rounded-full bg-[#EBF3FA] px-3 py-1 text-[13px] font-bold tabular-nums text-[#112D4E]">
                                  <span dir="ltr">
                                    {child.origin_teacher.price_per_session}
                                  </span>
                                  &nbsp;{child.origin_teacher.currency || "EGP"} / الحصة
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <Link
                          href={`/teachers/${child.origin_teacher.id}`}
                          className="inline-flex h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#3F72AF] px-5 text-[13px] font-bold text-white transition-opacity hover:opacity-95"
                        >
                          عرض ملف المدرس ←
                        </Link>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-between gap-3 rounded-[18px] border border-dashed border-[#CBD5E1] bg-[#FAFBFD] px-5 py-6 text-center sm:flex-row sm:text-right">
                        <div>
                          <p className="text-[14.5px] font-bold text-[#112D4E]">
                            لم يرتبط بمدرس محدد بعد
                          </p>
                          <p className="mt-0.5 text-[13px] text-[#52657A]">
                            تصفّح دليل المدرسين المعتمدين وقارن بين الباقات والفيديوهات التعريفية.
                          </p>
                        </div>
                        <Link
                          href="/teachers"
                          className="inline-flex h-[40px] shrink-0 items-center justify-center rounded-full bg-[#3F72AF] px-5 text-[13px] font-bold text-white transition-opacity hover:opacity-95"
                        >
                          تصفّح الدليل ←
                        </Link>
                      </div>
                    )}
                  </section>

                  {/* Card 2: البيانات الدراسية والحساب */}
                  <section
                    aria-labelledby="academic-info-title"
                    className="rounded-[24px] border border-[#E8EDF4] bg-white p-6 shadow-[0_2px_6px_rgba(17,45,78,0.03),0_14px_32px_-12px_rgba(17,45,78,0.06)]"
                  >
                    <h2
                      id="academic-info-title"
                      className="mb-4 text-[17px] font-bold text-[#112D4E]"
                    >
                      البيانات الدراسية والحساب
                    </h2>

                    <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
                      <div className="rounded-[14px] bg-[#F4F6FA] px-4 py-3.5">
                        <p className="text-[12px] font-semibold text-[#52657A]">
                          الصف الدراسي
                        </p>
                        <p className="mt-1 text-[14.5px] font-semibold text-[#112D4E]">
                          {child.grade_level || "—"}
                        </p>
                      </div>

                      <div className="rounded-[14px] bg-[#F4F6FA] px-4 py-3.5">
                        <p className="text-[12px] font-semibold text-[#52657A]">
                          المنهج الدراسي
                        </p>
                        <p className="mt-1 text-[14.5px] font-semibold text-[#112D4E]">
                          {child.curriculum || "المنهج المصري"}
                        </p>
                      </div>

                      <div className="rounded-[14px] bg-[#F4F6FA] px-4 py-3.5">
                        <p className="text-[12px] font-semibold text-[#52657A]">
                          المدينة / الدولة
                        </p>
                        <p className="mt-1 text-[14.5px] font-semibold text-[#112D4E]">
                          {child.location || "مصر"}
                        </p>
                      </div>

                      <div className="rounded-[14px] bg-[#F4F6FA] px-4 py-3.5">
                        <p className="text-[12px] font-semibold text-[#52657A]">
                          تاريخ الانضمام
                        </p>
                        <p
                          dir="ltr"
                          className="mt-1 text-right text-[14.5px] font-semibold tabular-nums text-[#112D4E]"
                        >
                          {formatJoinedDate(child.joined_at)}
                        </p>
                      </div>
                    </div>
                  </section>
                </div>

                {/* LEFT UTILITY COLUMN (~34%) */}
                <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-6">
                  {/* Top Card: Student Login Pass */}
                  <section
                    aria-labelledby="student-pass-title"
                    className="relative overflow-hidden rounded-[24px] p-6 text-white shadow-[0_18px_36px_-12px_rgba(17,45,78,0.28)]"
                    style={{
                      backgroundColor: "#112D4E",
                      backgroundImage:
                        "linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px)",
                      backgroundSize: "36px 36px",
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-5 left-5 h-1.5 w-1.5 rounded-full bg-[#E8C86A]"
                    />

                    <div className="flex flex-col items-start">
                      <p
                        id="student-pass-title"
                        className="text-[12px] font-semibold text-[#B8C9DF]"
                      >
                        كود دخول الطالب
                      </p>
                      <p
                        dir="ltr"
                        className="mt-1.5 text-[28px] font-bold leading-[1.2] tracking-wide tabular-nums text-white"
                      >
                        {child.student_code}
                      </p>
                      <p className="mt-1.5 text-[12.5px] leading-[1.55] text-[#9FB3CC]">
                        يستخدمه {child.name.split(" ")[0]} لتسجيل الدخول إلى حسابه في مكان.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="mt-4 inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/15"
                    >
                      {copiedCode ? (
                        <Check className="h-4 w-4 shrink-0 text-[#E8C86A]" />
                      ) : (
                        <Copy className="h-4 w-4 shrink-0" />
                      )}
                      <span>{copiedCode ? "تم النسخ ✓" : "نسخ الكود"}</span>
                    </button>
                  </section>

                  {/* Bottom Card: إدارة حساب الابن */}
                  <section
                    aria-labelledby="manage-child-title"
                    className="rounded-[24px] border border-[#E8EDF4] bg-white p-6 shadow-[0_2px_6px_rgba(17,45,78,0.03),0_14px_32px_-12px_rgba(17,45,78,0.06)]"
                  >
                    <h2
                      id="manage-child-title"
                      className="mb-2 text-[16px] font-bold text-[#112D4E]"
                    >
                      إدارة حساب الابن
                    </h2>

                    <div className="flex flex-col divide-y divide-[#F0F3F8]">
                      <button
                        type="button"
                        onClick={() => setShowResetModal(true)}
                        className="-mx-1 flex items-start gap-3 rounded-xl px-1 py-3.5 text-right transition-colors hover:bg-[#EEF2F7]/50"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EBF3FA] text-[#3F72AF]">
                          <KeyRound className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[14px] font-bold leading-[1.35] text-[#112D4E]">
                            إعادة تعيين كلمة المرور
                          </p>
                          <p className="mt-0.5 text-[12px] leading-[1.45] text-[#52657A]">
                            تعيين كلمة مرور مؤقتة عند نسيانها.
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowUnlinkModal(true)}
                        className="-mx-1 flex items-start gap-3 rounded-xl px-1 pt-3.5 pb-1 text-right transition-colors hover:bg-[#EEF2F7]/30"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FEF2F2] text-[#C53030]">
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
                            <path d="m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71" />
                            <path d="m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71" />
                            <line x1="8" x2="8" y1="2" y2="5" />
                            <line x1="2" x2="5" y1="8" y2="8" />
                            <line x1="16" x2="16" y1="19" y2="22" />
                            <line x1="19" x2="22" y1="16" y2="16" />
                          </svg>
                        </span>
                        <div className="min-w-0">
                          <p className="text-[14px] font-bold leading-[1.35] text-[#C53030]">
                            فك ربط الحساب
                          </p>
                          <p className="mt-0.5 text-[12px] leading-[1.45] text-[#52657A]">
                            إزالة {child.name.split(" ")[0]} من حسابك دون حذف حسابه.
                          </p>
                        </div>
                      </button>
                    </div>
                  </section>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Reset Child Password Modal */}
      {showResetModal && child && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#112D4E]">
                تعيين كلمة مرور مؤقتة — {child.name}
              </h3>
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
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
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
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

      {/* Unlink Confirmation Modal */}
      {showUnlinkModal && child && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold text-[#112D4E]">
              تأكيد فك ربط الحساب
            </h3>
            <p className="mt-2 text-[13.5px] leading-[1.6] text-[#52657A]">
              هل أنت متأكد من إزالة <strong>{child.name}</strong> من حسابك؟ سيظل حساب الطالب موجوداً ولن يُحذف، ويمكنك إعادة ربطه لاحقاً بكود الطالب{" "}
              <span dir="ltr" className="font-mono font-bold text-[#112D4E]">
                {child.student_code}
              </span>
              .
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowUnlinkModal(false)}
                className="h-[40px] rounded-full border border-[#E2E8F0] bg-white px-5 text-[13px] font-bold text-[#112D4E] hover:bg-[#F4F6FA]"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={unlinking}
                onClick={handleUnlink}
                className="h-[40px] rounded-full bg-[#C53030] px-5 text-[13px] font-bold text-white hover:bg-[#A52424] disabled:opacity-60"
              >
                {unlinking ? "جاري الفك..." : "تأكيد فك الربط"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
