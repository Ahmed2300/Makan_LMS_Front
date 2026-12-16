"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ParentSidebar } from "@/components/parent/ParentSidebar";

type NotificationCategory = "packages" | "messages" | "account";
type NotificationIconType = "renew" | "message" | "success" | "link" | "security";
type NotificationGroup = "today" | "week";
type FilterKey = "all" | "unread" | "packages" | "messages";

interface ParentNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  category: NotificationCategory;
  iconType: NotificationIconType;
  group: NotificationGroup;
  ctaLabel?: string;
  ctaHref?: string;
  ctaVariant?: "primary" | "outline" | "link";
}

const INITIAL_NOTIFICATIONS: ParentNotification[] = [
  {
    id: "n1",
    title: "تبقّت حصة واحدة في باقة يوسف مع أ. منى سعيد",
    body: "أتمّ الطالب 3 من أصل 4 حصص في اللغة العربية. جدّد الباقة قبل الحصة الرابعة لاستمرار الجدول دون انقطاع.",
    time: "منذ 15 دقيقة",
    unread: true,
    category: "packages",
    iconType: "renew",
    group: "today",
    ctaLabel: "تجديد الباقة (600 ج.م) ←",
    ctaHref: "/teachers/mona",
    ctaVariant: "primary",
  },
  {
    id: "n2",
    title: "رسالة جديدة من أ. منى سعيد",
    body: "«مرحباً أستاذ أحمد، يمكننا البدء بحصة التأسيس ليوسف يوم الأحد الساعة 6 مساءً.»",
    time: "منذ ساعة",
    unread: true,
    category: "messages",
    iconType: "message",
    group: "today",
    ctaLabel: "فتح المحادثة ←",
    ctaHref: "/parent/messages",
    ctaVariant: "outline",
  },
  {
    id: "n3",
    title: "تم تفعيل باقة 4 حصص بنجاح",
    body: "باقة اللغة العربية للطالب يوسف أحمد (STD-0001) مع أ. منى سعيد · المدفوع: 600 ج.م.",
    time: "أمس، 8:30 م",
    unread: false,
    category: "packages",
    iconType: "success",
    group: "week",
    ctaLabel: "عرض الباقة ←",
    ctaHref: "/parent/children/youssef",
    ctaVariant: "link",
  },
  {
    id: "n4",
    title: "تم ربط حساب الطالب يوسف أحمد بنجاح",
    body: "يمكنك الآن متابعة حصصه وباقاته وتحديث كلمة مروره مباشرة من لوحة ولي الأمر.",
    time: "12 ديسمبر 2026",
    unread: false,
    category: "account",
    iconType: "link",
    group: "week",
    ctaLabel: "ملف الطالب ←",
    ctaHref: "/parent/children/youssef",
    ctaVariant: "link",
  },
  {
    id: "n5",
    title: "تم تحديث كلمة مرور الحساب",
    body: "تم حفظ كلمة المرور الجديدة لحسابك (PAR-0001) بنجاح.",
    time: "10 ديسمبر 2026",
    unread: false,
    category: "account",
    iconType: "security",
    group: "week",
  },
];

function NotificationIcon({ iconType }: { iconType: NotificationIconType }) {
  switch (iconType) {
    case "renew":
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF6E0] text-[#C98A1A]">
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
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
            <path d="M16 16h5v5" />
          </svg>
        </div>
      );
    case "message":
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EBF3FA] text-[#3F72AF]">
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
            <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
          </svg>
        </div>
      );
    case "success":
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF7F0] text-[#1E8E5A]">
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
            <circle cx="12" cy="12" r="10" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </div>
      );
    case "link":
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F2F5FA] text-[#5A6B82]">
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
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <polyline points="16 11 18 13 22 9" />
          </svg>
        </div>
      );
    case "security":
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F2F5FA] text-[#5A6B82]">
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
            <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </div>
      );
  }
}

export default function ParentNotificationsPage() {
  const [items, setItems] = useState<ParentNotification[]>(
    INITIAL_NOTIFICATIONS,
  );
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  const unreadCount = useMemo(
    () => items.filter((item) => item.unread).length,
    [items],
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (activeFilter === "unread") return item.unread;
      if (activeFilter === "packages") return item.category === "packages";
      if (activeFilter === "messages") return item.category === "messages";
      return true;
    });
  }, [items, activeFilter]);

  const todayItems = useMemo(
    () => filteredItems.filter((item) => item.group === "today"),
    [filteredItems],
  );
  const weekItems = useMemo(
    () => filteredItems.filter((item) => item.group === "week"),
    [filteredItems],
  );

  function markAllRead() {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })));
  }

  function markOneRead(id: string) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item)),
    );
  }

  function renderRow(item: ParentNotification, isLast: boolean) {
    return (
      <article
        key={item.id}
        onClick={() => markOneRead(item.id)}
        className={`flex cursor-pointer flex-col justify-between gap-4 px-6 py-5 transition-colors duration-150 sm:flex-row sm:items-center ${
          item.unread ? "bg-[#F4F8FD]" : "bg-white hover:bg-[#FAFBFD]"
        } ${!isLast ? "border-b border-[#EDF1F7]" : ""}`}
      >
        <div className="flex min-w-0 items-start gap-4">
          <NotificationIcon iconType={item.iconType} />

          <div className="min-w-0">
            <h3
              className={`text-[15px] leading-[1.4] text-[#112D4E] ${
                item.unread ? "font-bold" : "font-semibold"
              }`}
            >
              {item.title}
            </h3>
            <p className="mt-1 text-[13.5px] font-normal leading-[1.6] text-[#5A6B82]">
              {item.body}
            </p>
            <p className="mt-1.5 text-[12px] font-normal tabular-nums text-[#52657A]">
              {item.time}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3 self-end sm:self-center">
          {item.ctaHref && item.ctaLabel && (
            <Link
              href={item.ctaHref}
              onClick={(e) => e.stopPropagation()}
              className={
                item.ctaVariant === "primary"
                  ? "inline-flex h-9 items-center justify-center rounded-full bg-[#112D4E] px-4 text-[12.5px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#3F72AF]"
                  : item.ctaVariant === "outline"
                    ? "inline-flex h-9 items-center justify-center rounded-full border border-[#DCE4F0] bg-white px-4 text-[12.5px] font-semibold whitespace-nowrap text-[#112D4E] transition-colors hover:bg-[#EEF2F7]"
                    : "text-[13px] font-semibold whitespace-nowrap text-[#3F72AF] hover:underline"
              }
            >
              {item.ctaLabel}
            </Link>
          )}

          {item.unread && (
            <span
              aria-label="غير مقروء"
              className="h-2 w-2 shrink-0 rounded-full bg-[#3F72AF]"
            />
          )}
        </div>
      </article>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <ParentSidebar />

      <main className="min-w-0 flex-1">
        <div className="mx-auto flex w-full max-w-[960px] flex-col p-5 sm:p-9">
          {/* Header */}
          <header className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-[24px] font-bold leading-[1.3] text-[#112D4E] sm:text-[26px]">
              الإشعارات
            </h1>

            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 text-[13px] font-semibold text-[#112D4E] transition-colors hover:bg-[#EEF2F7]"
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
                  <path d="M18 6 7 17l-5-5" />
                  <path d="m22 10-7.5 7.5L13 16" />
                </svg>
                <span>تحديد الكل كمقروء</span>
              </button>

              <div
                aria-label="عدد الإشعارات غير المقروءة"
                className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#3F72AF] bg-[#EBF3FA] text-[#112D4E]"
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
              </div>
            </div>
          </header>

          {/* Filter Bar */}
          <div
            className="mt-5 flex flex-wrap items-center gap-2.5"
            role="tablist"
            aria-label="تصفية الإشعارات"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === "all"}
              onClick={() => setActiveFilter("all")}
              className={
                activeFilter === "all"
                  ? "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#112D4E] px-4 text-[13px] font-semibold text-white transition-colors"
                  : "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 text-[13px] font-semibold text-[#5A6B82] transition-colors hover:bg-[#EEF2F7]"
              }
            >
              <span>الكل</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === "unread"}
              onClick={() => setActiveFilter("unread")}
              className={
                activeFilter === "unread"
                  ? "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#112D4E] px-4 text-[13px] font-semibold text-white transition-colors"
                  : "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 text-[13px] font-semibold text-[#5A6B82] transition-colors hover:bg-[#EEF2F7]"
              }
            >
              <span>غير مقروء</span>
              <span className="inline-flex items-center justify-center rounded-full bg-[#EBF3FA] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#2F5D95]">
                {unreadCount}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === "packages"}
              onClick={() => setActiveFilter("packages")}
              className={
                activeFilter === "packages"
                  ? "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#112D4E] px-4 text-[13px] font-semibold text-white transition-colors"
                  : "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 text-[13px] font-semibold text-[#5A6B82] transition-colors hover:bg-[#EEF2F7]"
              }
            >
              <span>الباقات والمدفوعات</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === "messages"}
              onClick={() => setActiveFilter("messages")}
              className={
                activeFilter === "messages"
                  ? "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#112D4E] px-4 text-[13px] font-semibold text-white transition-colors"
                  : "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 text-[13px] font-semibold text-[#5A6B82] transition-colors hover:bg-[#EEF2F7]"
              }
            >
              <span>الرسائل</span>
            </button>
          </div>

          {/* Chronological Feed Card */}
          <section
            aria-label="سجل الإشعارات"
            className="mt-5 overflow-hidden rounded-[24px] border border-[#E8EDF4] bg-white shadow-[0_8px_24px_rgba(17,45,78,0.04)]"
          >
            {todayItems.length > 0 && (
              <div>
                <div className="flex items-center justify-start border-b border-[#EDF1F7] bg-[#FAFBFD] px-6 py-3">
                  <h2 className="text-[12.5px] font-bold text-[#5A6B82]">
                    اليوم
                  </h2>
                </div>
                {todayItems.map((item, idx) =>
                  renderRow(
                    item,
                    idx === todayItems.length - 1 && weekItems.length === 0,
                  ),
                )}
              </div>
            )}

            {weekItems.length > 0 && (
              <div>
                <div className="flex items-center justify-start border-b border-[#EDF1F7] bg-[#FAFBFD] px-6 py-3">
                  <h2 className="text-[12.5px] font-bold text-[#5A6B82]">
                    هذا الأسبوع
                  </h2>
                </div>
                {weekItems.map((item, idx) =>
                  renderRow(item, idx === weekItems.length - 1),
                )}
              </div>
            )}

            {filteredItems.length === 0 && (
              <div className="p-10 text-center text-[14px] text-[#5A6B82]">
                لا توجد إشعارات ضمن هذا التصنيف.
              </div>
            )}
          </section>

          <p className="mt-5 text-center text-[12.5px] tabular-nums text-[#52657A]">
            عرض {filteredItems.length} إشعارات من آخر 30 يوماً
          </p>
        </div>
      </main>
    </div>
  );
}
