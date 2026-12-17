"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useAgentData } from "@/components/agent/AgentShell";
import {
  AgentAdminContactModal,
  AgentNotificationBell,
} from "@/components/agent/AgentWidgets";
import {
  formatAgentPhoneDisplay,
  formatPayoutModeAr,
  updateAgentPassword,
} from "@/lib/api/agent";
import { ApiError } from "@/lib/api/client";

export default function AgentSettingsPage() {
  const { data, isLoading } = useAgentData();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  if (isLoading || !data) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <div className="flex items-start justify-between">
          <div className="h-16 w-72 animate-pulse rounded-xl bg-[#E8EDF4]" />
          <div className="h-11 w-11 animate-pulse rounded-full bg-white" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[66fr_34fr]">
          <div className="flex flex-col gap-5">
            <div className="h-[246px] animate-pulse rounded-[24px] border border-[#E8EDF4] bg-white" />
            <div className="h-[228px] animate-pulse rounded-[24px] border border-[#E8EDF4] bg-white" />
          </div>
          <div className="flex flex-col gap-5">
            <div className="h-[200px] animate-pulse rounded-[24px] border border-[#E8EDF4] bg-white" />
            <div className="h-[200px] animate-pulse rounded-[24px] bg-[#EBF3FA]" />
          </div>
        </div>
      </div>
    );
  }

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (newPassword.length < 8) {
      setFeedback({
        type: "error",
        text: "يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setFeedback({
        type: "error",
        text: "تأكيد كلمة المرور غير مطابق لكلمة المرور الجديدة.",
      });
      return;
    }

    setSubmitting(true);
    try {
      await updateAgentPassword({
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      setNewPassword("");
      setConfirmPassword("");
      setFeedback({
        type: "success",
        text: "تم تحديث كلمة المرور بنجاح.",
      });
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "تعذّر تحديث كلمة المرور حالياً. حاول مرة أخرى.";
      setFeedback({ type: "error", text: msg });
    } finally {
      setSubmitting(false);
    }
  }

  function handleCopyCode() {
    if (!data?.display_code) return;
    navigator.clipboard?.writeText(data.display_code).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  }

  return (
    <>
      {/* Page Header */}
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col items-start gap-1">
          <div className="text-[13px] font-normal text-[#8A9BB0]">
            <Link
              href="/agent/dashboard"
              className="transition-colors hover:text-[#112D4E]"
            >
              لوحة التحكم
            </Link>{" "}
            / الإعدادات
          </div>
          <h1 className="m-0 text-[28px] leading-tight font-bold text-[#112D4E]">
            الإعدادات والأمان
          </h1>
          <p className="mt-0.5 mb-0 text-[14px] font-normal text-[#5A6B82]">
            تحديث كلمة المرور ومراجعة بيانات الدخول المعتمدة لحسابك.
          </p>
        </div>

        <AgentNotificationBell />
      </header>

      {/* Asymmetric Two-Column Bento Grid (66% Right / 34% Left, gap 24px, top-aligned) */}
      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[66fr_34fr]">
        {/* A. RIGHT MAIN COLUMN (~66% WIDTH — TWO STACKED WHITE CARDS, GAP 20px) */}
        <div className="flex min-w-0 flex-col gap-5">
          {/* Card 1: تحديث كلمة المرور */}
          <div className="rounded-[24px] border border-[#E8EDF4] bg-white p-7 shadow-[0_4px_20px_rgba(17,45,78,0.04)]">
            <div>
              <h2 className="m-0 text-[18px] font-bold text-[#112D4E]">
                تحديث كلمة المرور
              </h2>
              <p className="mt-1 mb-0 text-[13px] font-normal text-[#5A6B82]">
                أدخل كلمة مرور جديدة من{" "}
                <span dir="ltr" className="inline-block font-semibold tabular-nums">
                  8
                </span>{" "}
                أحرف على الأقل.
              </p>
            </div>

            <form onSubmit={handlePasswordSubmit} className="mt-5">
              {/* 2-Column RTL Form Row */}
              <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2">
                {/* Right Input: كلمة المرور الجديدة */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="new-password"
                    className="text-[13.5px] font-semibold text-[#112D4E]"
                  >
                    كلمة المرور الجديدة
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="new-password"
                      type={showNew ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="أدخل كلمة المرور الجديدة"
                      autoComplete="new-password"
                      className="h-[50px] w-full rounded-[14px] border border-transparent bg-[#F4F6FA] pr-4 pl-11 text-[14px] text-[#112D4E] placeholder-[#8A9BB0] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((v) => !v)}
                      aria-label={
                        showNew ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"
                      }
                      className="absolute left-3.5 cursor-pointer border-0 bg-transparent p-1 text-[#8A9BB0] transition-colors hover:text-[#112D4E]"
                    >
                      {showNew ? (
                        <svg
                          className="h-[18px] w-[18px]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      ) : (
                        <svg
                          className="h-[18px] w-[18px]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* Left Input: تأكيد كلمة المرور الجديدة */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="confirm-password"
                    className="text-[13.5px] font-semibold text-[#112D4E]"
                  >
                    تأكيد كلمة المرور الجديدة
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="confirm-password"
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="أعد كتابة كلمة المرور الجديدة"
                      autoComplete="new-password"
                      className="h-[50px] w-full rounded-[14px] border border-transparent bg-[#F4F6FA] pr-4 pl-11 text-[14px] text-[#112D4E] placeholder-[#8A9BB0] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      aria-label={
                        showConfirm
                          ? "إخفاء تأكيد كلمة المرور"
                          : "إظهار تأكيد كلمة المرور"
                      }
                      className="absolute left-3.5 cursor-pointer border-0 bg-transparent p-1 text-[#8A9BB0] transition-colors hover:text-[#112D4E]"
                    >
                      {showConfirm ? (
                        <svg
                          className="h-[18px] w-[18px]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      ) : (
                        <svg
                          className="h-[18px] w-[18px]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {feedback && (
                <div
                  role="status"
                  className={`mt-4 rounded-[12px] px-4 py-2.5 text-[13px] font-semibold ${
                    feedback.type === "success"
                      ? "bg-[#E8F7F0] text-[#1D8A56]"
                      : "bg-[#FDF2F5] text-[#BE123C]"
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div className="mt-[22px] flex items-center justify-start">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-[46px] cursor-pointer items-center justify-center rounded-full border-0 bg-[#112D4E] px-7 text-[14px] font-bold text-white transition-colors hover:bg-[#1a3d66] disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {submitting ? "جاري التحديث..." : "تحديث كلمة المرور"}
                </button>
              </div>
            </form>
          </div>

          {/* Card 2: بيانات الدخول المعتمدة */}
          <div className="rounded-[24px] border border-[#E8EDF4] bg-white p-7 shadow-[0_4px_20px_rgba(17,45,78,0.04)]">
            <div>
              <h2 className="m-0 text-[18px] font-bold text-[#112D4E]">
                بيانات الدخول المعتمدة
              </h2>
              <p className="mt-1 mb-0 text-[13px] font-normal text-[#5A6B82]">
                بيانات الدخول مرتبطة بحساب الوكيل المعتمد وتُحدّث عبر الإدارة.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-[18px] sm:grid-cols-2">
              {/* Right Tile: البريد الإلكتروني */}
              <div className="flex flex-col gap-1.5 rounded-[14px] bg-[#F4F6FA] px-4 py-[14px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-normal text-[#7A8CA3]">
                    البريد الإلكتروني
                  </span>
                  <svg
                    className="h-3.5 w-3.5 shrink-0 text-[#8A9BB0]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    dir="ltr"
                    className="text-[14px] font-semibold tabular-nums text-[#112D4E]"
                  >
                    {data.email ?? "—"}
                  </span>
                  {data.email && (
                    <span className="inline-flex items-center rounded-full bg-[#E8F7F0] px-2 py-0.5 text-[11px] font-bold text-[#1D8A56]">
                      موثّق
                    </span>
                  )}
                </div>
              </div>

              {/* Left Tile: رقم الهاتف (واتساب) */}
              <div className="flex flex-col gap-1.5 rounded-[14px] bg-[#F4F6FA] px-4 py-[14px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-normal text-[#7A8CA3]">
                    رقم الهاتف (واتساب)
                  </span>
                  <svg
                    className="h-3.5 w-3.5 shrink-0 text-[#8A9BB0]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <div className="flex items-center justify-start">
                  <span
                    dir="ltr"
                    className="text-[14px] font-semibold tabular-nums text-[#112D4E]"
                  >
                    {formatAgentPhoneDisplay(data.phone)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-start">
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                className="inline-flex h-[42px] cursor-pointer items-center justify-center rounded-full border border-[#D3E2F2] bg-[#EBF3FA] px-[22px] text-[13.5px] font-bold text-[#112D4E] transition-colors hover:bg-[#dfeaf5]"
              >
                طلب تحديث عبر الإدارة
              </button>
            </div>
          </div>
        </div>

        {/* B. LEFT UTILITY COLUMN (~34% WIDTH — TWO COMPACT STACKED CARDS, GAP 20px) */}
        <div className="flex min-w-0 flex-col gap-5">
          {/* Top Card: ملخص أمان الحساب */}
          <div className="rounded-[24px] border border-[#E8EDF4] bg-white p-6 shadow-[0_4px_20px_rgba(17,45,78,0.04)]">
            <div className="flex items-center gap-2.5">
              <svg
                className="h-5 w-5 shrink-0 text-[#3F72AF]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
              <h2 className="m-0 text-[16px] font-bold text-[#112D4E]">
                ملخص أمان الحساب
              </h2>
            </div>

            <div className="mt-4 flex flex-col">
              {/* Row 1 */}
              <div className="flex items-center justify-between gap-2 border-b border-[#F0F3F8] py-3">
                <span className="text-[13px] font-normal text-[#5A6B82]">
                  كود الوكيل
                </span>
                <div className="flex items-center gap-1.5">
                  <span
                    dir="ltr"
                    className="text-[14px] font-bold tabular-nums text-[#112D4E]"
                  >
                    {data.display_code ?? "—"}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    title="نسخ كود الوكيل"
                    className={`cursor-pointer rounded-md border-0 bg-transparent p-1 transition-colors hover:bg-[#F4F6FA] ${
                      copiedCode
                        ? "text-[#1D8A56]"
                        : "text-[#8A9BB0] hover:text-[#112D4E]"
                    }`}
                  >
                    <svg
                      className="h-3.5 w-3.5"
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
              </div>

              {/* Row 2 */}
              <div className="flex items-center justify-between gap-2 border-b border-[#F0F3F8] py-3">
                <span className="text-[13px] font-normal text-[#5A6B82]">
                  توثيق البريد الإلكتروني
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F7F0] px-2.5 py-0.5 text-[12px] font-bold text-[#1D8A56]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1D8A56]" />
                  <span>{data.email ? "موثّق" : "معتمد بالهاتف"}</span>
                </span>
              </div>

              {/* Row 3 */}
              <div className="flex items-center justify-between gap-2 pt-3">
                <span className="text-[13px] font-normal text-[#5A6B82]">
                  نظام الصرف
                </span>
                <span className="text-[13.5px] font-semibold text-[#112D4E]">
                  {formatPayoutModeAr(data.payout_mode)}
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Card: تغيير بيانات الدخول أو الصرف */}
          <div className="rounded-[24px] border border-[#D8E6F5] bg-[#EBF3FA] p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_1px_2px_rgba(17,45,78,0.05)]">
                <svg
                  className="h-[18px] w-[18px] text-[#3F72AF]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              </div>
              <h2 className="m-0 text-[15.5px] font-bold text-[#112D4E]">
                تغيير بيانات الدخول أو الصرف
              </h2>
            </div>

            <p className="mt-3 mb-0 text-[13.5px] leading-relaxed font-normal text-[#4A5D75]">
              لحماية حسابات الوكلاء والمدرسين المرتبطين بهم، يتم تعديل البريد
              الإلكتروني أو رقم الواتساب أو نظام الصرف عبر إدارة مكان.
            </p>

            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="mt-4 inline-flex h-[42px] w-full cursor-pointer items-center justify-center rounded-full border border-[#D3E2F2] bg-white text-[13.5px] font-bold text-[#112D4E] transition-colors hover:bg-[#f8fbff]"
            >
              تواصل مع الإدارة
            </button>
          </div>
        </div>
      </section>

      <AgentAdminContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        agentName={data.name}
        agentCode={data.display_code}
      />
    </>
  );
}
