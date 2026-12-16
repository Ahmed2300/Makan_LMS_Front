"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";

const TOOL_NOTIFICATIONS = [
  {
    id: "tn1",
    title: "تم حفظ نموذج امتحان الجبر في مكتبتك",
    time: "منذ 15 دقيقة",
    unread: true,
  },
  {
    id: "tn2",
    title: "تذكير: حصة يوسف محمود تبدأ الساعة 4:00 م",
    time: "منذ ساعة",
    unread: true,
  },
  {
    id: "tn3",
    title: "تم تحديث قوالب استوديو الـ QR والتسويق",
    time: "أمس",
    unread: false,
  },
];

interface TeacherToolTopBarProps {
  title: string;
  defaultPinned?: boolean;
  hideStar?: boolean;
  badge?: ReactNode;
  rightActions?: ReactNode;
}

export function TeacherToolTopBar({
  title,
  defaultPinned = false,
  hideStar = false,
  badge,
  rightActions,
}: TeacherToolTopBarProps) {
  const [isPinned, setIsPinned] = useState(defaultPinned);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    if (!showNotifications) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowNotifications(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showNotifications]);

  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      {/* Right: Breadcrumb + Title + Star */}
      <div className="flex flex-col gap-1">
        <nav
          aria-label="مسار التنقل"
          className="flex items-center gap-2 text-[12.5px] font-semibold text-[#5A6B82]"
        >
          <Link
            href="/teacher/tools"
            className="hover:text-[#112D4E] transition-colors duration-150"
          >
            أدوات المدرس
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#112D4E]">{title}</span>
        </nav>

        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[24px] font-bold text-[#112D4E] leading-snug">
            {title}
          </h1>

          {badge}

          {!hideStar && (
            <button
              type="button"
              onClick={() => setIsPinned((v) => !v)}
              aria-pressed={isPinned}
              aria-label={isPinned ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
              title={isPinned ? "مثبّت في المفضلة" : "إضافة إلى المفضلة"}
              className="w-8 h-8 rounded-full bg-white border border-[#E8EDF4] inline-flex items-center justify-center hover:bg-[#FFF9E8] transition-colors duration-150 cursor-pointer"
            >
              <svg
                aria-hidden="true"
                className={`w-4 h-4 ${
                  isPinned ? "text-[#E8C86A]" : "text-[#5A6B82]"
                }`}
                viewBox="0 0 24 24"
                fill={isPinned ? "#E8C86A" : "none"}
                stroke={isPinned ? "#D4AF37" : "currentColor"}
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Left: Optional Actions + Notification Bell */}
      <div className="flex items-center gap-3 shrink-0 relative">
        {rightActions}

        <button
          type="button"
          aria-label="الإشعارات"
          aria-expanded={showNotifications}
          onClick={() => setShowNotifications((v) => !v)}
          className="relative w-11 h-11 rounded-full bg-white border border-[#E8EDF4] flex items-center justify-center text-[#112D4E] hover:bg-[#F4F8FD] transition-colors duration-150 shadow-[0_2px_8px_rgba(17,45,78,0.04)] shrink-0 cursor-pointer"
        >
          <svg
            aria-hidden="true"
            className="w-[18px] h-[18px]"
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
          <span
            className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#3F72AF] ring-2 ring-white"
            aria-hidden="true"
          />
        </button>

        {showNotifications && (
          <div
            role="dialog"
            aria-label="إشعارات أدوات المدرس"
            className="absolute left-0 top-14 z-30 w-[300px] rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_16px_40px_rgba(17,45,78,0.12)]"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-[#EDF1F7]">
              <span className="text-[13.5px] font-bold text-[#112D4E]">
                إشعارات الأدوات
              </span>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="text-[12px] font-semibold text-[#5A6B82] hover:text-[#112D4E] cursor-pointer"
              >
                إغلاق
              </button>
            </div>
            <ul className="mt-2.5 flex flex-col gap-2">
              {TOOL_NOTIFICATIONS.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl bg-[#F9FAFC] px-3 py-2.5 border border-[#EDF1F7]"
                >
                  <p className="text-[12.5px] font-semibold text-[#112D4E] leading-snug">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[11px] text-[#7A8CA3]">{item.time}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
