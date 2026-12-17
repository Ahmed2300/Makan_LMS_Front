"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ParentSidebar } from "@/components/parent/ParentSidebar";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { Check, Copy, KeyRound, ShieldCheck } from "@/components/shared/Icons";
import { apiFetch } from "@/lib/api/client";
import { getParentDashboard, type ParentDashboardPayload } from "@/lib/api/parent";
import { useAuth } from "@/context/AuthContext";

interface ExtendedParentDashboard extends ParentDashboardPayload {
  account_settings?: Record<string, unknown>;
}

export default function ParentSettingsPage() {
  const { user } = useAuth();
  const [parentCode, setParentCode] = useState("—");
  const [childrenCount, setChildrenCount] = useState(0);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [savingContact, setSavingContact] = useState(false);
  const [contactSaved, setContactSaved] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    getParentDashboard()
      .then((dash) => {
        if (!active) return;
        const d = dash as ExtendedParentDashboard;
        const settings = (d?.account_settings ?? {}) as Record<string, unknown>;
        setParentCode(d?.display_code || d?.parent_code || user?.parent_code || "—");
        const list = d?.linked_students ?? d?.children ?? [];
        setChildrenCount(Array.isArray(list) ? list.length : d?.children_count ?? 0);
        setEmail(
          (typeof settings.contact_email === "string" && settings.contact_email) ||
            user?.email ||
            "",
        );
        setPhone(
          (typeof settings.contact_phone === "string" && settings.contact_phone) ||
            user?.phone ||
            "",
        );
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
            contact_email: email.trim(),
            contact_phone: phone.trim(),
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
    navigator.clipboard?.writeText(parentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <ParentSidebar />
      <main className="min-w-0 flex-1">
        <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-5 py-7 sm:px-8">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 flex-col items-start">
              <nav aria-label="مسار الصفحة" className="flex items-center gap-2 text-[13px] text-[#5A6B82]">
                <Link href="/parent/dashboard" className="transition-colors hover:text-[#112D4E]">
                  لوحة ولي الأمر
                </Link>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[#112D4E]">الإعدادات</span>
              </nav>
              <h1 className="mt-1 text-[28px] font-bold leading-[1.3] text-[#112D4E]">
                الإعدادات والأمان
              </h1>
              <p className="mt-1 text-[14px] leading-[1.5] text-[#5A6B82]">
                إدارة كلمة المرور وبيانات الدخول والتواصل الخاصة بحسابك.
              </p>
            </div>

            <NotificationBell allHref="/parent/notifications" />
          </header>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,66fr)_minmax(0,34fr)]">
            {/* RIGHT COLUMN */}
            <div className="flex min-w-0 flex-col gap-5">
              {/* Card 1: تحديث كلمة المرور */}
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
                          className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] pl-11 pr-4 text-right text-[14px] font-medium text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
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
                          className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] pl-11 pr-4 text-right text-[14px] font-medium text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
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
                      className="inline-flex h-[46px] items-center justify-center gap-2 rounded-full bg-[#112D4E] px-7 text-[14px] font-bold text-white transition-colors hover:bg-[#3F72AF] disabled:opacity-60"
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

              {/* Card 2: بيانات الدخول والتواصل */}
              <section className="rounded-[24px] border border-[#E8EDF4] bg-white p-7 shadow-[0_8px_24px_rgba(17,45,78,0.03)]">
                <h2 className="text-[18px] font-bold leading-[1.4] text-[#112D4E]">
                  بيانات الدخول والتواصل
                </h2>
                <p className="mt-1 text-[13px] leading-[1.55] text-[#5A6B82]">
                  يُستخدم البريد الإلكتروني لتسجيل الدخول واستعادة كلمة المرور.
                </p>

                <form onSubmit={handleContactSave} className="mt-5 flex flex-col gap-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="parent-email" className="text-right text-[13.5px] font-semibold text-[#112D4E]">
                        البريد الإلكتروني
                      </label>
                      <div className="relative">
                        <input
                          id="parent-email"
                          type="email"
                          dir="ltr"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] pl-20 pr-4 text-left text-[14px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                        />
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-[#E8F7F0] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
                          موثّق
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="parent-phone" className="text-right text-[13.5px] font-semibold text-[#112D4E]">
                        رقم الهاتف (واتساب)
                      </label>
                      <input
                        id="parent-phone"
                        type="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+20 10 1234 5678"
                        className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-left text-[14px] font-semibold tabular-nums text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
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
                      className="inline-flex h-[46px] items-center justify-center gap-2 rounded-full border border-[#D3E2F2] bg-[#EBF3FA] px-7 text-[14px] font-bold text-[#112D4E] transition-colors hover:bg-[#DCEAF7] disabled:opacity-60"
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
                <div className="flex items-center gap-2 pb-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#3F72AF]" />
                  <h2 className="text-[16px] font-bold text-[#112D4E]">ملخص أمان الحساب</h2>
                </div>

                <div className="flex flex-col divide-y divide-[#F0F3F8]">
                  <div className="flex items-center justify-between gap-2 py-3.5">
                    <span className="text-[13px] text-[#5A6B82]">كود ولي الأمر</span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#112D4E] transition-colors hover:text-[#3F72AF]"
                    >
                      <span dir="ltr" className="tabular-nums">{parentCode}</span>
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-[#15803D]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-[#5A6B82]" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-3.5">
                    <span className="text-[13px] text-[#5A6B82]">توثيق البريد الإلكتروني</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F7F0] px-2.5 py-0.5 text-[12px] font-bold text-[#15803D]">
                      <span aria-hidden="true">•</span>
                      موثّق
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3.5 pb-1">
                    <span className="text-[13px] text-[#5A6B82]">الأبناء المرتبطون</span>
                    <div className="flex items-center gap-2.5">
                      <span className="text-[14px] font-bold tabular-nums text-[#112D4E]">
                        {childrenCount}
                      </span>
                      <Link
                        href="/parent/dashboard"
                        className="text-[12.5px] font-semibold text-[#3F72AF] transition-colors hover:text-[#112D4E]"
                      >
                        عرض ←
                      </Link>
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-[24px] border border-[#D8E6F5] bg-[#EBF3FA] p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D8E6F5] bg-white text-[#3F72AF]">
                    <KeyRound className="h-4 w-4" />
                  </span>
                  <h2 className="text-[16px] font-bold text-[#112D4E]">مساعدة الأبناء في الدخول</h2>
                </div>
                <p className="mt-3 text-[13.5px] leading-[1.65] text-[#4A5D75]">
                  إذا نسي أحد أبنائك كلمة مروره، يمكنك تعيين كلمة مرور مؤقتة له فوراً من بطاقته في لوحة ولي الأمر دون الحاجة للتواصل مع الدعم.
                </p>
                <Link
                  href="/parent/dashboard"
                  className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-[#2F5D95] transition-colors hover:text-[#112D4E]"
                >
                  <span>الانتقال إلى لوحة ولي الأمر ←</span>
                </Link>
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
