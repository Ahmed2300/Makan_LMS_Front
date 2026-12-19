"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AdminNotificationBell } from "@/components/admin/AdminWidgets";
import { useAuth } from "@/context/AuthContext";
import {
  formatRelativeOrDateAr,
  getAdminProfile,
  getArabicMonogram,
  updateAdminProfile,
  updateAdminProfilePassword,
  uploadAdminProfileAvatar,
  uploadAdminProfileCover,
  type AdminProfileData,
  type AuditLogItem,
} from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";

function formatAuditActionLabel(log: AuditLogItem): string {
  const map: Record<string, string> = {
    "admin.profile.updated": "تحديث بيانات الملف الشخصي",
    "admin.profile.password_updated": "تحديث كلمة المرور",
    "admin.profile.avatar_updated": "تحديث الصورة الشخصية",
    "admin.profile.cover_updated": "تحديث صورة الغلاف",
    "admin.user.created": "إضافة مستخدم جديد",
    "admin.user.updated": "تعديل بيانات مستخدم",
    "admin.created": "إضافة مدير نظام جديد",
    "admin.password_reset_by_admin": "إعادة تعيين كلمة مرور مدير نظام",
    "admin.roles.synced": "تعديل صلاحيات مدير نظام",
    "admin.settings.updated": "تحديث إعدادات المنصة",
    "settings.updated": "تحديث إعدادات المنصة",
    "account.logout": "تسجيل الخروج من الحساب",
    "account.login": "تسجيل الدخول إلى الحساب",
    "auth.login": "تسجيل الدخول إلى الحساب",
    "auth.login.success": "تسجيل الدخول إلى الحساب",
    "auth.login.failed": "محاولة دخول غير صحيحة",
    "account.password_updated": "تحديث كلمة مرور الحساب",
    "account.password_reset_by_admin": "إعادة تعيين كلمة مرور مستخدم",
    "account.suspended": "تعطيل حساب مستخدم",
    "account.activated": "إعادة تفعيل حساب مستخدم",
    "account.rejected": "رفض حساب مستخدم",
    "account.soft_deleted": "حذف مؤقت لحساب مستخدم",
    "account.deleted": "حذف مؤقت لحساب مستخدم",
    "agent.approved": "اعتماد حساب وكيل",
    "agent.rejected": "رفض طلب وكيل",
    "teacher.approved": "اعتماد ملف مدرس",
    "teacher.rejected": "رفض ملف مدرس",
    "user.suspended": "تعطيل حساب مستخدم",
    "user.activated": "إعادة تفعيل حساب مستخدم",
  };

  const key = log.action.toLowerCase();
  if (map[key]) {
    return map[key];
  }
  if (key.includes("logout")) return "تسجيل الخروج من الحساب";
  if (key.includes("login")) return "تسجيل الدخول إلى الحساب";
  if (key.includes("password")) return "تحديث كلمة المرور";
  if (key.includes("user.updated")) return "تعديل بيانات مستخدم";
  if (key.includes("user.created")) return "إضافة مستخدم جديد";
  if (key.includes("suspend")) return "تعطيل حساب";
  if (key.includes("activat") || key.includes("approv")) return "تفعيل / اعتماد حساب";
  if (key.includes("reject")) return "رفض طلب";
  if (key.includes("delete")) return "حذف مؤقت";
  return "إجراء إداري";
}

export default function AdminProfilePage() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState<AdminProfileData | null>(null);
  const [recentActions, setRecentActions] = useState<AuditLogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getAdminProfile();
      setProfile(data.profile);
      setRecentActions(data.recent_actions ?? []);
      setName(data.profile.name ?? "");
      setEmail(data.profile.email ?? "");
      setPhone(data.profile.phone ?? "");
    } catch {
      setFeedback({
        type: "error",
        text: "تعذر تحميل بيانات الملف الشخصي.",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setFeedback({
        type: "error",
        text: "يرجى إدخال الاسم الكامل والبريد الإلكتروني ورقم الهاتف.",
      });
      return;
    }

    setSavingProfile(true);
    setFeedback(null);
    try {
      const res = await updateAdminProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
      });
      setProfile(res.profile);
      await refreshUser();
      setFeedback({
        type: "success",
        text: "تم حفظ التعديلات بنجاح.",
      });
      void loadProfile();
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "تعذر حفظ التعديلات. تحقق من صحة البيانات.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setFeedback({
        type: "error",
        text: "يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل.",
      });
      return;
    }
    if (password !== passwordConfirm) {
      setFeedback({
        type: "error",
        text: "كلمتا المرور غير متطابقتين.",
      });
      return;
    }

    setSavingPassword(true);
    setFeedback(null);
    try {
      await updateAdminProfilePassword({
        password,
        password_confirmation: passwordConfirm,
      });
      setPassword("");
      setPasswordConfirm("");
      setFeedback({
        type: "success",
        text: "تم تحديث كلمة المرور بنجاح.",
      });
      void loadProfile();
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "تعذر تحديث كلمة المرور.",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleAvatarUpload = async (file?: File | null) => {
    if (!file) return;
    setUploadingAvatar(true);
    setFeedback(null);
    try {
      const res = await uploadAdminProfileAvatar(file);
      setProfile(res.profile);
      await refreshUser();
      setFeedback({
        type: "success",
        text: "تم رفع الصورة الشخصية وحفظها بنجاح.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "تعذر رفع الصورة الشخصية.",
      });
    } finally {
      setUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const handleCoverUpload = async (file?: File | null) => {
    if (!file) return;
    setUploadingCover(true);
    setFeedback(null);
    try {
      const res = await uploadAdminProfileCover(file);
      setProfile(res.profile);
      setFeedback({
        type: "success",
        text: "تم رفع صورة الغلاف وحفظها بنجاح.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "تعذر رفع صورة الغلاف.",
      });
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  };

  const monogram = getArabicMonogram(profile?.name ?? name);

  return (
    <>
      {/* Top Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[26px] leading-[1.3] font-extrabold text-[#112D4E]">
          ملفي الشخصي
        </h1>
        <div className="flex items-center gap-3">
          <AdminNotificationBell />
        </div>
      </header>

      {feedback && (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-[13.5px] font-semibold ${
            feedback.type === "success"
              ? "border-[#BBF7D0] bg-[#ECF8F2] text-[#15803D]"
              : "border-[#FECDD3] bg-[#FDF2F5] text-[#BE123C]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Hero Profile Banner Card */}
      <section className="overflow-hidden rounded-[24px] border border-[#112D4E]/[0.06] bg-white shadow-[0_1px_3px_rgba(17,45,78,0.04),0_16px_40px_-12px_rgba(17,45,78,0.07)]">
        {/* Cover Area */}
        <div
          className="relative h-[160px] w-full overflow-hidden md:h-[188px]"
          style={{
            background: profile?.cover_url
              ? undefined
              : "linear-gradient(135deg, #6B94BD 0%, #B8D2EA 48%, #EAF2FA 100%)",
          }}
        >
          {profile?.cover_url ? (
            <img
              src={profile.cover_url}
              alt="غلاف الملف الشخصي"
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                background:
                  "radial-gradient(circle at 22% 80%, #FFFFFF 0%, transparent 55%), radial-gradient(circle at 75% 20%, #3F72AF 0%, transparent 45%)",
              }}
            />
          )}

          <input
            ref={coverInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => void handleCoverUpload(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={uploadingCover}
            onClick={() => coverInputRef.current?.click()}
            className="absolute top-4 left-4 inline-flex h-[38px] cursor-pointer items-center gap-2 rounded-full border border-[#112D4E]/10 bg-white/95 px-4 text-[12.5px] font-semibold text-[#112D4E] shadow-sm backdrop-blur-sm transition-colors hover:bg-white disabled:opacity-60"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4 text-[#3F72AF]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
              <circle cx="12" cy="13" r="3" />
            </svg>
            <span>{uploadingCover ? "جاري الرفع..." : "تغيير الغلاف"}</span>
          </button>
        </div>

        {/* Profile Identity Row */}
        <div className="flex flex-wrap items-end justify-between gap-4 px-6 pb-6">
          <div className="flex flex-wrap items-end gap-4">
            <div className="relative -mt-12 shrink-0">
              <div className="flex h-[92px] w-[92px] items-center justify-center overflow-hidden rounded-[22px] border-4 border-white bg-[#EBF3FA] text-[24px] font-extrabold text-[#112D4E] shadow-[0_8px_24px_rgba(17,45,78,0.12)]">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{monogram}</span>
                )}
              </div>

              <input
                ref={avatarInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => void handleAvatarUpload(e.target.files?.[0])}
              />
              <button
                type="button"
                disabled={uploadingAvatar}
                aria-label="تغيير الصورة الشخصية"
                title="تغيير الصورة الشخصية"
                onClick={() => avatarInputRef.current?.click()}
                className="absolute -bottom-1 -left-1 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DBE2EF] bg-white text-[#112D4E] shadow-sm transition-colors hover:bg-[#F4F6FA] disabled:opacity-60"
              >
                <svg
                  aria-hidden="true"
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
              </button>
            </div>

            <div className="pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[20px] font-extrabold text-[#112D4E]">
                  {isLoading ? "..." : profile?.name || "مدير النظام"}
                </h2>
                <span
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#112D4E] text-white"
                  title="حساب إداري موثق"
                >
                  <svg
                    aria-hidden="true"
                    className="h-3 w-3"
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
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECF8F2] px-2.5 py-0.5 text-[12px] font-semibold text-[#15803D]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                  <span>نشط</span>
                </span>
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-[#5A6B7C]">
                <span>مدير النظام</span>
                <span aria-hidden="true">·</span>
                <span dir="ltr" className="tabular-nums">
                  {profile?.email || "—"}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Right Column: Basic Info + Password */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* Basic Info Card */}
          <form
            onSubmit={handleSaveProfile}
            className="rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.04),0_16px_40px_-12px_rgba(17,45,78,0.07)]"
          >
            <h2 className="text-[17px] font-bold text-[#112D4E]">
              البيانات الأساسية
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-[#112D4E]">
                  الاسم الكامل
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-[46px] w-full rounded-[14px] border border-transparent bg-[#F4F6FA] px-4 text-[14px] text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:ring-3 focus:ring-[#3F72AF]/15 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-[#112D4E]">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-[46px] w-full rounded-[14px] border border-transparent bg-[#F4F6FA] px-4 text-left text-[14px] text-[#112D4E] tabular-nums transition-colors focus:border-[#3F72AF] focus:bg-white focus:ring-3 focus:ring-[#3F72AF]/15 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-[#112D4E]">
                  رقم الهاتف
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-[46px] w-full rounded-[14px] border border-transparent bg-[#F4F6FA] px-4 text-left text-[14px] text-[#112D4E] tabular-nums transition-colors focus:border-[#3F72AF] focus:bg-white focus:ring-3 focus:ring-[#3F72AF]/15 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6">
              <button
                type="submit"
                disabled={savingProfile || isLoading}
                className="inline-flex h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#112D4E] px-6 text-[13.5px] font-bold text-white transition-colors hover:bg-[#193d68] disabled:opacity-60"
              >
                {savingProfile ? "جاري الحفظ..." : "حفظ التعديلات"}
              </button>
            </div>
          </form>

          {/* Change Password Card */}
          <form
            onSubmit={handleUpdatePassword}
            className="rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.04),0_16px_40px_-12px_rgba(17,45,78,0.07)]"
          >
            <h2 className="text-[17px] font-bold text-[#112D4E]">
              تغيير كلمة المرور
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-[#112D4E]">
                  كلمة المرور الجديدة
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="أدخل كلمة المرور الجديدة"
                    className="h-[46px] w-full rounded-[14px] border border-transparent bg-[#F4F6FA] pr-4 pl-10 text-[13.5px] text-[#112D4E] placeholder:text-[#8B9BB0] transition-colors focus:border-[#3F72AF] focus:bg-white focus:ring-3 focus:ring-[#3F72AF]/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="إظهار أو إخفاء كلمة المرور"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute top-1/2 left-3 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#112D4E]"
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
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-[#112D4E]">
                  تأكيد كلمة المرور الجديدة
                </label>
                <div className="relative">
                  <input
                    type={showPasswordConfirm ? "text" : "password"}
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    placeholder="أعد كتابة كلمة المرور"
                    className="h-[46px] w-full rounded-[14px] border border-transparent bg-[#F4F6FA] pr-4 pl-10 text-[13.5px] text-[#112D4E] placeholder:text-[#8B9BB0] transition-colors focus:border-[#3F72AF] focus:bg-white focus:ring-3 focus:ring-[#3F72AF]/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="إظهار أو إخفاء تأكيد كلمة المرور"
                    onClick={() => setShowPasswordConfirm((v) => !v)}
                    className="absolute top-1/2 left-3 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#112D4E]"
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
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#112D4E] px-6 text-[13.5px] font-bold text-white transition-colors hover:bg-[#193d68] disabled:opacity-60"
              >
                {savingPassword ? "جاري التحديث..." : "تحديث كلمة المرور"}
              </button>
            </div>
          </form>
        </div>

        {/* Left Column: Recent Actions Timeline */}
        <div className="lg:col-span-5">
          <section className="flex h-full flex-col justify-between rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.04),0_16px_40px_-12px_rgba(17,45,78,0.07)]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[17px] font-bold text-[#112D4E]">
                  آخر تعديلاتي وإجراءاتي
                </h2>
                <Link
                  href="/admin/audit-logs"
                  className="text-[12.5px] font-semibold text-[#3F72AF] transition-colors hover:text-[#112D4E]"
                >
                  عرض سجل التدقيق ←
                </Link>
              </div>

              <div className="mt-5 divide-y divide-[#EEF2F6]">
                {recentActions.length === 0 ? (
                  <p className="py-8 text-center text-[13.5px] text-[#5A6B7C]">
                    لا توجد إجراءات مسجلة بعد.
                  </p>
                ) : (
                  recentActions.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-start gap-3 py-3.5 first:pt-1 last:pb-1"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#15803D]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] font-bold text-[#112D4E]">
                          {formatAuditActionLabel(log)}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#64748B]">
                          {formatRelativeOrDateAr(log.created_at)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2.5 rounded-[14px] bg-[#F8FAFC] px-4 py-3 text-[12.5px] font-medium text-[#52657A]">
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
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>
                آخر تسجيل دخول:{" "}
                {profile?.last_login_at
                  ? formatRelativeOrDateAr(profile.last_login_at)
                  : "الآن"}
              </span>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
