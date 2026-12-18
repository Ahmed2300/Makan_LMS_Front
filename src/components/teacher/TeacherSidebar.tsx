"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { MakanLogo } from "@/components/landing/MakanLogo";
import { LogoutConfirmDialog } from "@/components/auth/LogoutConfirmDialog";
import { useLogout } from "@/hooks/useLogout";
import { apiFetch } from "@/lib/api/client";
import type { RealtimePulseResponse } from "@/lib/api/notifications";

interface NavItem {
  href: string;
  label: string;
  matchPrefix: string;
  badge?: number;
  icon: "home" | "students" | "messages" | "tools" | "profile";
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/teacher/dashboard",
    matchPrefix: "/teacher/dashboard",
    label: "لوحة المدرس",
    icon: "home",
  },
  {
    href: "/teacher/dashboard#students-section",
    matchPrefix: "/teacher/students",
    label: "الطلاب المسجّلون",
    icon: "students",
  },
  {
    href: "/teacher/messages",
    matchPrefix: "/teacher/messages",
    label: "الرسائل",
    icon: "messages",
  },
  {
    href: "/teacher/tools",
    matchPrefix: "/teacher/tools",
    label: "أدوات المدرس",
    icon: "tools",
  },
  {
    href: "/teacher/profile",
    matchPrefix: "/teacher/profile",
    label: "الملف الشخصي",
    icon: "profile",
  },
];

function NavIcon({ icon, active }: { icon: NavItem["icon"]; active: boolean }) {
  const colorClass = active ? "text-[var(--td-blue)]" : "text-current";

  switch (icon) {
    case "home":
      return (
        <svg
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 ${colorClass}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      );
    case "students":
      return (
        <svg
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 ${colorClass}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "messages":
      return (
        <svg
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 ${colorClass}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
        </svg>
      );
    case "tools":
      return (
        <svg
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 ${colorClass}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="7" height="7" x="3" y="3" rx="1.5" />
          <rect width="7" height="7" x="14" y="3" rx="1.5" />
          <rect width="7" height="7" x="14" y="14" rx="1.5" />
          <rect width="7" height="7" x="3" y="14" rx="1.5" />
        </svg>
      );
    case "profile":
      return (
        <svg
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 ${colorClass}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M11.5 15H7a4 4 0 0 0-4 4v2" />
          <path d="M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" />
          <circle cx="10" cy="7" r="4" />
        </svg>
      );
  }
}

interface TeacherSidebarProps {
  onNavigate?: () => void;
  layoutIdPrefix?: string;
}

export function TeacherSidebar({
  onNavigate,
  layoutIdPrefix = "sidebar",
}: TeacherSidebarProps) {
  const pathname = usePathname();
  const logoutFlow = useLogout(onNavigate);
  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
    let active = true;
    apiFetch<RealtimePulseResponse>("/realtime/pulse")
      .then((res) => {
        if (active && typeof res?.unread_messages_count === "number") {
          setUnreadMessages(res.unread_messages_count);
        }
      })
      .catch(() => {
        // Ignore network errors for optional badge
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  return (
    <div className="flex h-full min-h-0 flex-col justify-between bg-[var(--td-surface)] px-5 py-6">
      <div>
        <div className="flex items-center justify-between px-1">
          <Link
            href="/"
            onClick={onNavigate}
            aria-label="العودة إلى الرئيسية — منصة مكان"
            className="inline-flex items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--td-blue)]"
          >
            <MakanLogo size="md" />
          </Link>
        </div>

        <nav
          aria-label="القائمة الرئيسية للمدرس"
          className="mt-7 flex flex-col gap-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = pathname?.startsWith(item.matchPrefix) ?? false;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "relative flex min-h-[44px] items-center justify-between gap-2 rounded-[14px] px-3.5 py-2.5 text-[13.5px] font-bold text-[var(--td-navy)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--td-blue)]"
                    : "relative flex min-h-[44px] items-center justify-between gap-2 rounded-[14px] px-3.5 py-2.5 text-[13.5px] font-medium text-[var(--td-muted)] transition-colors duration-150 hover:bg-[var(--td-surface-subtle)] hover:text-[var(--td-navy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--td-blue)]"
                }
              >
                {isActive && (
                  <motion.span
                    layoutId={`${layoutIdPrefix}-active-bg`}
                    transition={{
                      duration: 0.23,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="absolute inset-0 rounded-[14px] bg-[var(--td-blue-soft)]"
                    aria-hidden="true"
                  />
                )}

                <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                  <NavIcon icon={item.icon} active={isActive} />
                  <span className="truncate">{item.label}</span>
                </span>

                {item.icon === "messages" && unreadMessages > 0 && (
                  <span className="relative z-10 inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[var(--td-blue-soft)] px-1.5 text-[11px] font-bold tabular-nums text-[var(--td-blue)]">
                    {unreadMessages}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-5 pt-4">
        <div className="flex flex-col gap-1 border-t border-[var(--td-border)] pt-3">
          <Link
            href="/teacher/profile"
            onClick={onNavigate}
            className="inline-flex min-h-[40px] items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[var(--td-muted)] transition-colors duration-150 hover:text-[var(--td-navy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--td-blue)]"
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
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <span>الإعدادات</span>
          </Link>

          <button
            type="button"
            onClick={logoutFlow.openDialog}
            className="inline-flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-right text-[13px] font-medium text-[var(--td-muted)] transition-colors duration-150 hover:bg-[#FDF2F5] hover:text-[#BE123C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--td-blue)]"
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
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" x2="9" y1="12" y2="12" />
            </svg>
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>

      <LogoutConfirmDialog
        isOpen={logoutFlow.isOpen}
        isLoading={logoutFlow.isLoggingOut}
        error={logoutFlow.error}
        onConfirm={() => void logoutFlow.confirmLogout()}
        onCancel={logoutFlow.closeDialog}
      />
    </div>
  );
}
