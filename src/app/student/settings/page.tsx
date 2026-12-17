"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { StudentSidebar } from "@/components/student/StudentSidebar";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { Check, Copy, KeyRound, ShieldCheck } from "@/components/shared/Icons";
import { apiFetch } from "@/lib/api/client";
import { getStudentDashboard, type StudentDashboardPayload } from "@/lib/api/parent";
import { useAuth } from "@/context/AuthContext";

interface ExtendedStudentDashboard extends StudentDashboardPayload {
  account_settings?: Record<string, unknown>;
}

export default function StudentSettingsPage() {
  const { user } = useAuth();
  const [studentCode, setStudentCode] = useState("—");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [optionalEmail, setOptionalEmail] = useState("");
  const [optionalPhone, setOptionalPhone] = useState("");
  const [savingContact, setSavingContact] = useState(false);
  const [contactSaved, setContactSaved] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    getStudentDashboard()
      .then((dash) => {
        if (!active) return;
        const d = dash as ExtendedStudentDashboard;
        const settings = (d?.account_settings ?? {}) as Record<string, unknown>;
        setStudentCode(d?.display_code || d?.student_code || user?.student_code || "—");
        if (typeof settings.contact_email === "string") setOptionalEmail(settings.contact_email);
        if (typeof settings.contact_phone === "string") setOptionalPhone(settings.contact_phone);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  async function handlePasswordSave(e: FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSaved(false);
    if (newPassword.length < 8) {
      setPasswordError("كلمة المرور يجب أن تكون 8 أحرف على الأقل.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("كلمتا المرور غير متطابقتين.");
      return;
    }
    setSavingPassword(true);
    try {
      await apiFetch("/me/password", {
        method: "PUT",
        body: JSON.stringify({
          password: newPassword,
          password_confirmation: confirmPassword,
        }),
      });
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSaved(true);
      setTimeout(() => setPasswordSaved(false), 2600);
    } catch {
      setPasswordError("تعذّر تحديث كلمة المرور حالياً. حاول مرة أخرى.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleContactSave(e: FormEvent) {
    e.preventDefault();
    setContactError(null);
    setContactSaved(false);
    setSavingContact(true);
    try {
      await apiFetch("/me/account-settings", {
        method: "PUT",
        body: JSON.stringify({
          account_settings: {
            contact_email: optionalEmail.trim(),
            contact_phone: optionalPhone.trim(),
          },
        }),
      });
      setContactSaved(true);
      setTimeout(() => setContactSaved(false), 2600);
    } catch {
      setContactError("تعذّر حفظ بيانات التواصل حالياً.");
    } finally {
      setSavingContact(false);
    }
  }

  function handleCopyCode() {
    navigator.clipboard?.writeText(studentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <StudentSidebar />
      <main className="min-w-0 flex-1">
        <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-5 py-6 sm:px-7">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col items-start">
              <nav aria-label="مسار الصفحة" className="flex items-center gap-2 text-[13px] text-[#5A6B82]">
                <Link href="/student/dashboard" className="transition-colors hover:text-[#112D4E]">
                  لوحة الطالب
                </Link>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[#112D4E]">الإعدادات</span>
              </nav>
              <h1 className="mt-1 text-[28px] font-bold leading-[1.3] text-[#112D4E]">
                الإعدادات والأمان
              </h1>
              <p className="mt-1 text-[14px] leading-[1.5] text-[#5A6B82]">
                إدارة كلمة المرور وبيانات التواصل الاختيارية لحسابك.
              </p>
            </div>

            <NotificationBell allHref="/notifications" />
          </header>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,66fr)_minmax(0,34fr)]">
            {/* RIGHT COLUMN */}
            <div className="flex min-w-0 flex-col gap-5">
              {/* Card 1: تحديث كلمة المرور (2 fields) */}
              <section className="rounded-[24px] border border-[#E8EDF4] bg-white p-7 shadow-[0_8px_24px_rgba(17,45,78,0.03)]">
                <h2 className="text-[18px] font-bold leading-[1.4] text-[#112D4E]">
                  تحديث كلمة المرور
                </h2>
                <p className="mt-1 text-[13px] leading-[1.55] text-[#5A6B82]">
                  أدخل كلمة مرور جديدة من 8 أحرف على الأقل.
                </p>

                <form onSubmit={handlePasswordSave} className="mt-5 flex flex-col gap-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="new-password" className="text-right text-[13.5px] font-semibold text-[#112D4E]">
                        كلمة المرور الجديدة
                      </label>
                      <div className="relative">
                        <input
                          id="new-password"
                          type={showNew ? "text" : "password"}
                          required
                          minLength={8}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="أدخل كلمة المرور الجديدة"
                          className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] pl-11 pr-4 text-right text-[14.5px] font-medium text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNew((v) => !v)}
                          aria-label="إظهار كلمة المرور الجديدة"
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 p-1 text-[#5A6B82] transition-colors hover:text-[#112D4E]"
                        >
                          {showNew ? (
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>
                          ) : (
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" /><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" /><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" /><path d="m2 2 20 20" /></svg>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="confirm-new-password" className="text-right text-[13.5px] font-semibold text-[#112D4E]">
                        تأكيد كلمة المرور الجديدة
                      </label>
                      <div className="relative">
                        <input
                          id="confirm-new-password"
                          type={showConfirm ? "text" : "password"}
                          required
                          minLength={8}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="أعد كتابة كلمة المرور الجديدة"
                          className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] pl-11 pr-4 text-right text-[14.5px] font-medium text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirm((v) => !v)}
                          aria-label="إظهار تأكيد كلمة المرور الجديدة"
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 p-1 text-[#5A6B82] transition-colors hover:text-[#112D4E]"
                        >
                          {showConfirm ? (
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>
                          ) : (
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" /><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" /><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" /><path d="m2 2 20 20" /></svg>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {passwordError && (
                    <p className="rounded-xl bg-[#FEF2F2] px-4 py-2.5 text-[13px] font-medium text-[#B91C1C]">
                      {passwordError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={savingPassword}
                      className="inline-flex h-[44px] items-center justify-center gap-2 rounded-full bg-[#112D4E] px-7 text-[14px] font-bold text-white transition-colors hover:bg-[#3F72AF] disabled:opacity-60"
                    >
                      {savingPassword && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
                      تحديث كلمة المرور
                    </button>
                    {passwordSaved && (
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#15803D]">
                        <Check className="h-4 w-4" />
                        تم تحديث كلمة المرور بنجاح
                      </span>
                    )}
                  </div>
                </form>
              </section>

              {/* Card 2: بيانات التواصل (اختياري) */}
              <section className="rounded-[24px] border border-[#E8EDF4] bg-white p-7 shadow-[0_8px_24px_rgba(17,45,78,0.03)]">
                <h2 className="text-[18px] font-bold leading-[1.4] text-[#112D4E]">
                  بيانات التواصل (اختياري)
                </h2>
                <p className="mt-1 text-[13px] leading-[1.55] text-[#5A6B82]">
                  تسجيل الدخول يتم دائماً بكود الطالب الثابت (
                  <span dir="ltr" className="font-semibold tabular-nums text-[#112D4E]">
                    {studentCode}
                  </span>
                  ).
                </p>

                <form onSubmit={handleContactSave} className="mt-5 flex flex-col gap-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="optional-email" className="text-right text-[13.5px] font-semibold text-[#112D4E]">
                        البريد الإلكتروني (اختياري)
                      </label>
                      <input
                        id="optional-email"
                        type="email"
                        dir="auto"
                        value={optionalEmail}
                        onChange={(e) => setOptionalEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14px] font-normal text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="optional-phone" className="text-right text-[13.5px] font-semibold text-[#112D4E]">
                        رقم الهاتف (اختياري)
                      </label>
                      <input
                        id="optional-phone"
                        type="tel"
                        dir="auto"
                        value={optionalPhone}
                        onChange={(e) => setOptionalPhone(e.target.value)}
                        placeholder="01012345678"
                        className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14px] font-normal tabular-nums text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {contactError && (
                    <p className="rounded-xl bg-[#FEF2F2] px-4 py-2.5 text-[13px] font-medium text-[#B91C1C]">
                      {contactError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={savingContact}
                      className="inline-flex h-[44px] items-center justify-center gap-2 rounded-full border border-[#D3E2F2] bg-[#EBF3FA] px-6 text-[13.5px] font-bold text-[#112D4E] transition-colors hover:bg-[#DCEAF7] disabled:opacity-60"
                    >
                      {savingContact && <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#112D4E]/30 border-t-[#112D4E]" />}
                      حفظ بيانات التواصل
                    </button>
                    {contactSaved && (
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#15803D]">
                        <Check className="h-4 w-4" />
                        تم حفظ بيانات التواصل بنجاح
                      </span>
                    )}
                  </div>
                </form>
              </section>
            </div>

            {/* LEFT COLUMN */}
            <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-6">
              <section className="rounded-[24px] border border-[#E8EDF4] bg-white p-6 shadow-[0_8px_24px_rgba(17,45,78,0.03)]">
                <div className="flex items-center gap-2.5">
                  <KeyRound className="h-4 w-4 shrink-0 text-[#3F72AF]" />
                  <h2 className="text-[16px] font-bold text-[#112D4E]">طريقة تسجيل الدخول</h2>
                </div>

                <div className="mt-4 flex flex-col">
                  <div className="flex items-center justify-between gap-3 border-b border-[#F0F3F8] pb-3.5">
                    <span className="text-[13px] text-[#5A6B82]">كود الدخول الثابت</span>
                    <div className="inline-flex items-center gap-2">
                      <span dir="ltr" className="font-mono text-[14.5px] font-bold tabular-nums text-[#112D4E]">
                        {studentCode}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        aria-label="نسخ كود الدخول الثابت"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#F4F6FA] text-[#3F72AF] transition-colors hover:bg-[#EBF3FA] hover:text-[#112D4E]"
                      >
                        {copied ? <Check className="h-3.5 w-3.5 text-[#15803D]" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3.5">
                    <span className="text-[13px] text-[#5A6B82]">حالة الحساب</span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F7F0] px-3 py-1 text-[12.5px] font-semibold text-[#15803D]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
                      مفعّل
                    </span>
                  </div>
                </div>
              </section>

              <section className="rounded-[24px] border border-[#D8E6F5] bg-[#EBF3FA] p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#3F72AF]/15 bg-white text-[#3F72AF]">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <h2 className="text-[16px] font-bold text-[#112D4E]">كيف تستعيد حسابك؟</h2>
                </div>
                <p className="mt-3 text-[13.5px] leading-[1.7] text-[#4A5D75]">
                  إذا نسيت كلمة المرور في أي وقت، يمكن لولي الأمر أو إدارة مكان إعادة تعيينها لك فوراً دون الحاجة لبريد إلكتروني.
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
