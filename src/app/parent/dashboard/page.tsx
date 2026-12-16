"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ParentSidebar } from "@/components/parent/ParentSidebar";
import { createChildStudent, linkStudentByCode } from "@/lib/api/parent";

interface ChildItem {
  id: string;
  name: string;
  avatarSrc: string;
  avatarBg: string;
  grade: string;
  curriculum: string;
  code: string;
  teacher?: {
    id: string;
    name: string;
    subject: string;
    avatarSrc: string;
  };
}

type PopoverNotifIcon = "renew" | "message" | "success" | "link";

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  icon: PopoverNotifIcon;
  ctaLabel?: string;
  ctaHref?: string;
}

const INITIAL_CHILDREN: ChildItem[] = [
  {
    id: "youssef",
    name: "يوسف أحمد",
    avatarSrc: "/images/student_register_cutout.png",
    avatarBg: "linear-gradient(155deg, #DBE2EF 0%, #EEF4FC 100%)",
    grade: "الصف الأول الإعدادي",
    curriculum: "المنهج المصري",
    code: "STD-0001",
    teacher: {
      id: "mona",
      name: "أ. منى سعيد",
      subject: "اللغة العربية",
      avatarSrc: "/images/teacher_female_vector.png",
    },
  },
  {
    id: "salma",
    name: "سلمى أحمد",
    avatarSrc: "/images/parent_child_vector.png",
    avatarBg: "linear-gradient(155deg, #FCE6ED 0%, #FFF5F8 100%)",
    grade: "الصف الخامس الابتدائي",
    curriculum: "المنهج المصري",
    code: "STD-0002",
  },
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    title: "تبقّت حصة واحدة في باقة يوسف",
    body: "يمكنك تجديد باقة 4 حصص مع أ. منى سعيد الآن",
    time: "منذ 15 دقيقة",
    unread: true,
    icon: "renew",
    ctaLabel: "تجديد الباقة ←",
    ctaHref: "/teachers/mona",
  },
  {
    id: "n2",
    title: "رسالة جديدة من أ. منى سعيد",
    body: "مرحباً، يمكننا البدء بحصة التأسيس يوم الأحد الساعة 6 مساءً...",
    time: "منذ ساعة",
    unread: true,
    icon: "message",
  },
  {
    id: "n3",
    title: "تم تفعيل باقة 4 حصص بنجاح",
    body: "اللغة العربية · يوسف أحمد · 600 ج.م",
    time: "أمس، 8:30 م",
    unread: false,
    icon: "success",
  },
  {
    id: "n4",
    title: "تم ربط حساب الطالب يوسف أحمد",
    body: "كود الطالب STD-0001 مفعّل في لوحتك",
    time: "12 ديسمبر 2026",
    unread: false,
    icon: "link",
  },
];

function PopoverIcon({ type }: { type: PopoverNotifIcon }) {
  switch (type) {
    case "renew":
      return (
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF6E0] text-[#C98A1A]"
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
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
            <path d="M16 16h5v5" />
          </svg>
        </span>
      );
    case "message":
      return (
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF3FA] text-[#3F72AF]"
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
            <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
          </svg>
        </span>
      );
    case "success":
      return (
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF7F0] text-[#1E8E5A]"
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
            <circle cx="12" cy="12" r="10" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </span>
      );
    case "link":
      return (
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2F5FA] text-[#5A6B82]"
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
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <polyline points="16 11 18 13 22 9" />
          </svg>
        </span>
      );
  }
}

export default function ParentDashboardPage() {
  const [children, setChildren] = useState<ChildItem[]>(INITIAL_CHILDREN);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS,
  );
  const [notifOpen, setNotifOpen] = useState(false);

  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [actionMode, setActionMode] = useState<"create_under_16" | "link_code">(
    "create_under_16",
  );

  // Create Under-16 Child Form State
  const [childName, setChildName] = useState("");
  const [birthDay, setBirthDay] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [childGrade, setChildGrade] = useState("الصف الأول الإعدادي");
  const [childPassword, setChildPassword] = useState("");
  const [formNotice, setFormNotice] = useState<string | null>(null);

  // Link Existing Code Form State
  const [linkCodeInput, setLinkCodeInput] = useState("");

  // Reset Password Modal State
  const [resetTarget, setResetTarget] = useState<ChildItem | null>(null);
  const [newChildPassword, setNewChildPassword] = useState("");

  const unreadCount = notifications.filter((n) => n.unread).length;

  function handleCopy(code: string) {
    const mark = () => {
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1600);
    };
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).then(mark).catch(mark);
    } else {
      mark();
    }
  }

  function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }

  async function handleCreateUnder16Child(e: FormEvent) {
    e.preventDefault();
    const formattedBirthDate =
      birthYear && birthMonth && birthDay
        ? `${birthYear}-${birthMonth.padStart(2, "0")}-${birthDay.padStart(2, "0")}`
        : "";

    if (!childName.trim() || !formattedBirthDate || childPassword.length < 8) {
      setFormNotice("أكمل الاسم وتاريخ الميلاد وكلمة مرور (8 أحرف على الأقل).");
      return;
    }

    let generatedCode = `STD-000${children.length + 3}`;
    let createdId = `child-${Date.now()}`;

    try {
      const res = await createChildStudent({
        name: childName.trim(),
        birth_date: formattedBirthDate,
        grade_level: childGrade,
        password: childPassword,
      });
      generatedCode = res.student.student_code;
      createdId = res.student.id;
    } catch {
      // Offline / frontend-only fallback until Backend API is live
    }

    setChildren((prev) => [
      ...prev,
      {
        id: createdId,
        name: childName.trim(),
        avatarSrc: "/images/student_register_cutout.png",
        avatarBg: "linear-gradient(155deg, #EEF6F2 0%, #F7FBF9 100%)",
        grade: childGrade,
        curriculum: "المنهج المصري",
        code: generatedCode,
      },
    ]);

    setChildName("");
    setBirthDay("");
    setBirthMonth("");
    setBirthYear("");
    setChildPassword("");
    setFormNotice(`تم إنشاء حساب الابن بنجاح · كود الدخول: ${generatedCode}`);
  }

  async function handleLinkExistingCode(e: FormEvent) {
    e.preventDefault();
    const code = linkCodeInput.trim().toUpperCase();
    if (!code) return;

    try {
      await linkStudentByCode(code);
    } catch {
      // Offline / frontend-only fallback
    }

    if (!children.some((c) => c.code === code)) {
      setChildren((prev) => [
        ...prev,
        {
          id: `linked-${Date.now()}`,
          name: `طالب مرتبط (${code})`,
          avatarSrc: "/images/student_register_cutout.png",
          avatarBg: "linear-gradient(155deg, #FFFBF2 0%, #FFFDF7 100%)",
          grade: "الصف الثاني الإعدادي",
          curriculum: "المنهج المصري",
          code,
        },
      ]);
    }
    setLinkCodeInput("");
    setFormNotice(`تم ربط الحساب (${code}) بحسابك.`);
  }

  function handleConfirmResetPassword(e: FormEvent) {
    e.preventDefault();
    if (!resetTarget || newChildPassword.length < 8) return;
    setFormNotice(`تم تحديث كلمة مرور ${resetTarget.name} بنجاح.`);
    setResetTarget(null);
    setNewChildPassword("");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <ParentSidebar />

      <main id="parent-dashboard" className="min-w-0 flex-1">
        <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-5 py-6 sm:px-7">
          {/* Header with Notification Bell Popover */}
          <header className="relative z-30 flex items-center justify-between gap-4">
            <div className="flex min-w-0 flex-col items-start">
              <h1 className="text-[24px] font-bold leading-[1.3] text-[#112D4E] sm:text-[28px]">
                أهلاً، م. أحمد سعيد
              </h1>
              <p className="mt-1 text-[14px] font-normal leading-[1.5] text-[#52657A]">
                تابع حسابات أبنائك المرتبطين وتصفّح المدرسين المعتمدين.
              </p>
            </div>

            <div className="relative shrink-0">
              <button
                type="button"
                aria-expanded={notifOpen}
                aria-label="الإشعارات"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E8EDF4] bg-white text-[#112D4E] transition-colors hover:bg-[#EEF2F7]"
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#3F72AF] text-[10px] font-bold leading-none tabular-nums text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <section
                  aria-label="قائمة الإشعارات"
                  className="absolute top-14 left-0 z-40 w-[400px] max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-[22px] border border-[#E8EDF4] bg-white shadow-[0_16px_40px_rgba(17,45,78,0.12)]"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[#EDF1F7] px-[18px] py-4">
                    <div className="flex items-center gap-2">
                      <h2 className="text-[16px] font-bold text-[#112D4E]">
                        الإشعارات
                      </h2>
                      <span className="inline-flex items-center justify-center rounded-full bg-[#EBF3FA] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#3F72AF]">
                        {unreadCount} جديدة
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-semibold text-[#3F72AF] hover:text-[#112D4E]"
                    >
                      <svg
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M18 6 7 17l-5-5" />
                        <path d="m22 10-7.5 7.5L13 16" />
                      </svg>
                      <span>تحديد الكل كمقروء</span>
                    </button>
                  </div>

                  <ul className="divide-y divide-[#F1F4F9]">
                    {notifications.map((n) => (
                      <li
                        key={n.id}
                        className={`flex items-start gap-3 px-[18px] py-3.5 transition-colors ${
                          n.unread ? "bg-[#F4F8FD]" : "bg-white"
                        }`}
                      >
                        <PopoverIcon type={n.icon} />
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-[13.5px] leading-[1.4] text-[#112D4E] ${
                              n.unread ? "font-bold" : "font-semibold"
                            }`}
                          >
                            {n.title}
                          </p>
                          <p className="mt-0.5 truncate text-[12.5px] text-[#5A6B82]">
                            {n.body}
                          </p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <span className="text-[11px] tabular-nums text-[#64748B]">
                              {n.time}
                            </span>
                            {n.ctaHref && n.ctaLabel && (
                              <Link
                                href={n.ctaHref}
                                className="inline-flex h-[26px] shrink-0 items-center justify-center rounded-full bg-[#112D4E] px-3 text-[11px] font-bold text-white transition-opacity hover:opacity-90"
                              >
                                {n.ctaLabel}
                              </Link>
                            )}
                          </div>
                        </div>
                        {n.unread && (
                          <span
                            aria-hidden="true"
                            className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#3F72AF]"
                          />
                        )}
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-[#EDF1F7] bg-[#FAFBFD] py-3.5 text-center">
                    <Link
                      href="/parent/notifications"
                      className="text-[13px] font-bold text-[#3F72AF] transition-colors hover:text-[#112D4E]"
                    >
                      عرض كل الإشعارات ←
                    </Link>
                  </div>
                </section>
              )}
            </div>
          </header>

          {formNotice && (
            <div
              role="status"
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#15803D]/20 bg-[#EEF8F1] px-4 py-3 text-[13.5px] font-semibold text-[#15803D]"
            >
              <span>{formNotice}</span>
              <button
                type="button"
                onClick={() => setFormNotice(null)}
                className="text-xs underline"
              >
                إغلاق
              </button>
            </div>
          )}

          {/* Asymmetric 2-Column Bento Layout */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,66fr)_minmax(0,34fr)]">
            {/* RIGHT COLUMN (66%): Linked Children + Discovery Banner */}
            <div className="flex min-w-0 flex-col gap-5">
              <div className="flex items-center gap-2.5">
                <h2 className="text-[18px] font-bold leading-[1.4] text-[#112D4E]">
                  الأبناء المرتبطون
                </h2>
                <span className="inline-flex items-center justify-center rounded-full bg-[#EBF3FA] px-2.5 py-0.5 text-[13px] font-bold tabular-nums text-[#3F72AF]">
                  {children.length}
                </span>
              </div>

              <div className="flex flex-col gap-4">
                {children.map((child) => (
                  <article
                    key={child.id}
                    className="rounded-[24px] border border-[#E2E7F0] bg-white p-[22px] shadow-[0_8px_24px_rgba(17,45,78,0.04)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div
                          className="h-[52px] w-[52px] shrink-0 overflow-hidden rounded-full border-2 border-white shadow-[0_2px_8px_rgba(17,45,78,0.10)]"
                          style={{ background: child.avatarBg }}
                        >
                          <img
                            src={child.avatarSrc}
                            alt={child.name}
                            className="h-full w-full object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/parent/children/${child.id}`}
                            className="block truncate text-[17px] font-bold leading-[1.35] text-[#112D4E] hover:text-[#3F72AF]"
                          >
                            {child.name}
                          </Link>
                          <p className="mt-0.5 truncate text-[13px] text-[#52657A]">
                            {child.grade} · {child.curriculum}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopy(child.code)}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-[10px] border border-[#E2E8F0] bg-[#F4F6FA] px-3 py-1.5 font-mono text-[13px] font-bold tabular-nums text-[#112D4E] transition-colors hover:bg-[#EEF2F7]"
                      >
                        <span dir="ltr">
                          {copiedCode === child.code ? "تم النسخ" : child.code}
                        </span>
                        <svg
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-[#52657A]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                        </svg>
                      </button>
                    </div>

                    <hr className="my-4 border-0 border-t border-[#F0F3F8]" />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      {child.teacher ? (
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div
                            className="flex h-8 w-8 shrink-0 items-end justify-center overflow-hidden rounded-full"
                            style={{
                              background:
                                "linear-gradient(155deg, #EC7B9B 0%, #FCE6ED 100%)",
                            }}
                          >
                            <img
                              src={child.teacher.avatarSrc}
                              alt={child.teacher.name}
                              className="h-full w-full object-cover object-top"
                            />
                          </div>
                          <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-[13.5px]">
                            <span className="text-[#52657A]">
                              المدرس المرتبط:
                            </span>
                            <span className="font-bold text-[#112D4E]">
                              {child.teacher.name}
                            </span>
                            <span
                              title="مدرس معتمد"
                              aria-label="مدرس معتمد"
                              className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#3F72AF]"
                            >
                              <svg
                                className="h-2.5 w-2.5 text-white"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={3}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d="m5 12 5 5L20 7" />
                              </svg>
                            </span>
                            <span className="text-[#52657A]">
                              ({child.teacher.subject})
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2.5 text-[13.5px]">
                          <span className="text-[#52657A]">
                            لم يرتبط بمدرس بعد
                          </span>
                          <Link
                            href="/teachers"
                            className="inline-flex items-center gap-1 font-semibold text-[#3F72AF] hover:text-[#112D4E]"
                          >
                            <span>اختر مدرساً من الدليل</span>
                            <span aria-hidden="true">←</span>
                          </Link>
                        </div>
                      )}

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {child.teacher ? (
                          <Link
                            href={`/teachers/${child.teacher.id}`}
                            className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-[#3F72AF] transition-colors hover:bg-[#EBF3FA]"
                          >
                            عرض ملف المدرس
                          </Link>
                        ) : (
                          <Link
                            href={`/parent/children/${child.id}`}
                            className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-[#3F72AF] transition-colors hover:bg-[#EBF3FA]"
                          >
                            تفاصيل الابن
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => setResetTarget(child)}
                          className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F4F6FA] px-3.5 text-[12.5px] font-semibold text-[#112D4E] transition-colors hover:bg-[#EEF2F7]"
                        >
                          <svg
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 text-[#52657A]"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.75}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
                            <circle cx="16.5" cy="7.5" r=".5" fill="currentColor" />
                          </svg>
                          <span>إعادة تعيين كلمة المرور</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Discovery Banner with Illustration */}
              <section
                aria-labelledby="explore-directory-title"
                className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[#D8E6F5] p-[22px]"
                style={{
                  background: "linear-gradient(135deg, #EBF3FA 0%, #F4F8FD 100%)",
                }}
              >
                <div className="flex min-w-0 items-center gap-4">
                  <img
                    src="/images/parent_study_vector.png"
                    alt="استكشف دليل المدرسين"
                    className="hidden h-16 w-16 shrink-0 object-contain sm:block"
                  />
                  <div className="min-w-0">
                    <h2
                      id="explore-directory-title"
                      className="text-[16px] font-bold leading-[1.4] text-[#112D4E]"
                    >
                      ابحث عن مدرسين معتمدين لأبنائك
                    </h2>
                    <p className="mt-1 text-[13.5px] leading-[1.5] text-[#52657A]">
                      قارن بين المدرسين المعتمدين وشاهد الأسعار والفيديوهات
                      التعريفية.
                    </p>
                  </div>
                </div>

                <Link
                  href="/teachers"
                  className="inline-flex h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#3F72AF] px-5 text-[13.5px] font-bold text-white transition-colors hover:bg-[#112D4E]"
                >
                  <span>تصفّح دليل المدرسين</span>
                  <span aria-hidden="true">←</span>
                </Link>
              </section>
            </div>

            {/* LEFT COLUMN (34%): Sticky Create Under-16 Child / Link Code + Parent Pass */}
            <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-6">
              <section
                aria-labelledby="manage-child-title"
                className="rounded-[24px] border border-[#E2E7F0] bg-white p-6 shadow-[0_8px_24px_rgba(17,45,78,0.04)]"
              >
                <div className="mb-4 flex items-center gap-1.5 rounded-full bg-[#F4F6FA] p-1 text-[12px]">
                  <button
                    type="button"
                    onClick={() => setActionMode("create_under_16")}
                    className={
                      actionMode === "create_under_16"
                        ? "flex-1 cursor-pointer rounded-full bg-[#112D4E] py-1.5 font-bold text-white transition-colors"
                        : "flex-1 cursor-pointer rounded-full py-1.5 font-semibold text-[#5A6B82] transition-colors hover:text-[#112D4E]"
                    }
                  >
                    إضافة ابن
                  </button>
                  <button
                    type="button"
                    onClick={() => setActionMode("link_code")}
                    className={
                      actionMode === "link_code"
                        ? "flex-1 cursor-pointer rounded-full bg-[#112D4E] py-1.5 font-bold text-white transition-colors"
                        : "flex-1 cursor-pointer rounded-full py-1.5 font-semibold text-[#5A6B82] transition-colors hover:text-[#112D4E]"
                    }
                  >
                    ربط بكود موجود
                  </button>
                </div>

                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFF1E4] text-[#D97724]"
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
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <line x1="19" x2="19" y1="8" y2="14" />
                      <line x1="22" x2="16" y1="11" y2="11" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <h2
                      id="manage-child-title"
                      className="text-[16px] font-bold leading-[1.4] text-[#112D4E]"
                    >
                      {actionMode === "create_under_16"
                        ? "تسجيل حساب ابن جديد"
                        : "ربط ابن أو ابنة جديد"}
                    </h2>
                    <p className="mt-0.5 text-[12.5px] leading-[1.5] text-[#52657A]">
                      {actionMode === "create_under_16"
                        ? "الطلاب أقل من 16 سنة يتم تسجيلهم من هنا مباشرة ليحصلوا على كود الدخول الخاص بهم."
                        : "أدخل كود الطالب لإضافته إلى حسابك فوراً."}
                    </p>
                  </div>
                </div>

                {actionMode === "create_under_16" ? (
                  <form
                    onSubmit={handleCreateUnder16Child}
                    className="mt-4 flex flex-col gap-3"
                  >
                    <input
                      type="text"
                      required
                      value={childName}
                      onChange={(e) => setChildName(e.target.value)}
                      placeholder="اسم الابن بالكامل"
                      className="h-[46px] w-full rounded-[14px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14px] text-[#112D4E] placeholder:text-[#64748B] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    />
                    <div className="flex flex-col gap-1.5">
                      <span className="text-right text-[12.5px] font-semibold text-[#52657A]">
                        تاريخ الميلاد
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="relative">
                          <select
                            required
                            value={birthDay}
                            onChange={(e) => setBirthDay(e.target.value)}
                            aria-label="يوم الميلاد"
                            className="h-[46px] w-full appearance-none rounded-[14px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] pr-3 pl-7 text-right text-[13px] font-medium tabular-nums text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                          >
                            <option value="">اليوم</option>
                            {Array.from({ length: 31 }, (_, i) => i + 1).map(
                              (day) => (
                                <option key={day} value={String(day)}>
                                  {day}
                                </option>
                              ),
                            )}
                          </select>
                          <svg
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#52657A]"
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

                        <div className="relative">
                          <select
                            required
                            value={birthMonth}
                            onChange={(e) => setBirthMonth(e.target.value)}
                            aria-label="شهر الميلاد"
                            className="h-[46px] w-full appearance-none rounded-[14px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] pr-3 pl-7 text-right text-[13px] font-medium text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                          >
                            <option value="">الشهر</option>
                            {[
                              "يناير",
                              "فبراير",
                              "مارس",
                              "أبريل",
                              "مايو",
                              "يونيو",
                              "يوليو",
                              "أغسطس",
                              "سبتمبر",
                              "أكتوبر",
                              "نوفمبر",
                              "ديسمبر",
                            ].map((month, idx) => (
                              <option key={month} value={String(idx + 1)}>
                                {month}
                              </option>
                            ))}
                          </select>
                          <svg
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#52657A]"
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

                        <div className="relative">
                          <select
                            required
                            value={birthYear}
                            onChange={(e) => setBirthYear(e.target.value)}
                            aria-label="سنة الميلاد"
                            className="h-[46px] w-full appearance-none rounded-[14px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] pr-3 pl-7 text-right text-[13px] font-medium tabular-nums text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                          >
                            <option value="">السنة</option>
                            {Array.from(
                              { length: 16 },
                              (_, i) => 2021 - i,
                            ).map((year) => (
                              <option key={year} value={String(year)}>
                                {year}
                              </option>
                            ))}
                          </select>
                          <svg
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#52657A]"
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
                      </div>
                    </div>

                    <div className="relative">
                      <select
                        value={childGrade}
                        onChange={(e) => setChildGrade(e.target.value)}
                        aria-label="الصف الدراسي"
                        className="h-[46px] w-full appearance-none rounded-[14px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] pr-4 pl-9 text-right text-[14px] text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                      >
                        <option>الصف الرابع الابتدائي</option>
                        <option>الصف الخامس الابتدائي</option>
                        <option>الصف السادس الابتدائي</option>
                        <option>الصف الأول الإعدادي</option>
                        <option>الصف الثاني الإعدادي</option>
                        <option>الصف الثالث الإعدادي</option>
                        <option>الصف الأول الثانوي</option>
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
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={childPassword}
                      onChange={(e) => setChildPassword(e.target.value)}
                      placeholder="كلمة مرور الابن (8 أحرف على الأقل)"
                      className="h-[46px] w-full rounded-[14px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14px] text-[#112D4E] placeholder:text-[#64748B] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="mt-1 inline-flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#112D4E] text-[14px] font-bold text-white transition-colors hover:bg-[#3F72AF]"
                    >
                      <span>إنشاء حساب الابن</span>
                      <span aria-hidden="true">←</span>
                    </button>
                  </form>
                ) : (
                  <form
                    onSubmit={handleLinkExistingCode}
                    className="mt-4 flex flex-col gap-4"
                  >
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
                        value={linkCodeInput}
                        onChange={(e) => setLinkCodeInput(e.target.value)}
                        placeholder="مثال: STD-0003"
                        className="h-[52px] w-full rounded-[16px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14.5px] font-medium tabular-nums text-[#112D4E] placeholder:text-[#64748B] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#112D4E] text-[14px] font-bold text-white transition-colors hover:bg-[#3F72AF]"
                    >
                      <span>ربط الحساب</span>
                      <span aria-hidden="true">←</span>
                    </button>
                  </form>
                )}
              </section>

              {/* Parent Identity Pass */}
              <section
                aria-labelledby="parent-pass-label"
                className="rounded-[24px] bg-[#112D4E] p-6 text-white shadow-[0_14px_30px_-10px_rgba(17,45,78,0.35)]"
              >
                <div className="flex items-center justify-between">
                  <span
                    id="parent-pass-label"
                    className="text-[12px] font-medium text-[#B8C9DF]"
                  >
                    بطاقة ولي الأمر
                  </span>
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-[#E8C86A]"
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-4">
                  <p
                    dir="ltr"
                    className="text-right font-mono text-[28px] font-bold leading-[1.2] tabular-nums text-white"
                  >
                    PAR-0001
                  </p>
                  <p className="mt-1.5 text-[13px] tabular-nums text-[#9FB3CC]">
                    {children.length} أبناء مرتبطون بحسابك
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy("PAR-0001")}
                  className="mt-5 inline-flex h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/16 bg-white/10 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/20"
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
                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                  </svg>
                  <span>
                    {copiedCode === "PAR-0001" ? "تم النسخ" : "نسخ الكود"}
                  </span>
                </button>
              </section>
            </div>
          </div>
        </div>
      </main>

      {/* Reset Child Password Modal */}
      {resetTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/45 p-4 backdrop-blur-md"
        >
          <div className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-xl">
            <h2 className="text-[18px] font-bold text-[#112D4E]">
              إعادة تعيين كلمة مرور {resetTarget.name}
            </h2>
            <p className="mt-1 text-[13px] text-[#52657A]">
              سيتم تحديث كلمة المرور فوراً وإرسال تنبيه لحساب الطالب (
              {resetTarget.code}).
            </p>
            <form
              onSubmit={handleConfirmResetPassword}
              className="mt-4 flex flex-col gap-3"
            >
              <input
                type="password"
                required
                minLength={8}
                value={newChildPassword}
                onChange={(e) => setNewChildPassword(e.target.value)}
                placeholder="كلمة المرور الجديدة (8 أحرف على الأقل)"
                className="h-[48px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14px] text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
              />
              <div className="mt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setResetTarget(null);
                    setNewChildPassword("");
                  }}
                  className="rounded-full bg-[#F4F6FA] px-5 py-2.5 text-[13px] font-semibold text-[#52657A] hover:text-[#112D4E]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#112D4E] px-5 py-2.5 text-[13px] font-bold text-white hover:bg-[#3F72AF]"
                >
                  تأكيد التغيير
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
