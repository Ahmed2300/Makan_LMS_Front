"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MakanLogo } from "@/components/landing/MakanLogo";
import { LogoutConfirmDialog } from "@/components/auth/LogoutConfirmDialog";
import { useLogout } from "@/hooks/useLogout";

interface NavItem {
  href: string;
  matchPrefix: string;
  label: string;
  badge?: number;
  icon: "dashboard" | "directory" | "messages" | "profile";
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/parent/dashboard",
    matchPrefix: "/parent/dashboard",
    label: "لوحة ولي الأمر",
    icon: "dashboard",
  },
  {
    href: "/teachers",
    matchPrefix: "/teachers",
    label: "دليل المدرسين",
    icon: "directory",
  },
  {
    href: "/parent/messages",
    matchPrefix: "/parent/messages",
    label: "الرسائل",
    icon: "messages",
  },
  {
    href: "/parent/profile",
    matchPrefix: "/parent/profile",
    label: "ملفي الشخصي",
    icon: "profile",
  },
];

function NavIcon({ icon, active }: { icon: NavItem["icon"]; active: boolean }) {
  const colorClass = active ? "text-[#3F72AF]" : "text-current";

  switch (icon) {
    case "dashboard":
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
    case "directory":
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
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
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
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
  }
}

export function ParentSidebar() {
  const pathname = usePathname();
  const logoutFlow = useLogout();

  return (
    <aside className="flex min-h-0 w-full shrink-0 flex-col justify-between border-b border-[#EDF1F7] bg-white px-5 py-6 lg:min-h-screen lg:w-[240px] lg:border-b-0 lg:border-l">
      <div>
        <div className="flex items-center justify-start px-1">
          <Link
            href="/"
            aria-label="العودة إلى الرئيسية — منصة مكان"
            className="inline-flex items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3F72AF]"
          >
            <MakanLogo size="md" />
          </Link>
        </div>

        <nav
          aria-label="القائمة الرئيسية لولي الأمر"
          className="mt-7 flex flex-row flex-wrap gap-1.5 lg:flex-col"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = pathname?.startsWith(item.matchPrefix) ?? false;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "flex items-center justify-between gap-2.5 rounded-[14px] bg-[#EBF3FA] px-3.5 py-2.5 text-[13.5px] font-bold text-[#112D4E] transition-colors duration-150"
                    : "flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium text-[#5A6B82] transition-colors duration-150 hover:bg-[#F4F6FA] hover:text-[#112D4E]"
                }
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <NavIcon icon={item.icon} active={isActive} />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === "number" && (
                  <span className="inline-flex items-center justify-center rounded-full bg-[#EBF3FA] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#3F72AF]">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 hidden pt-4 lg:block">
        <div className="flex flex-col gap-1 border-t border-[#112D4E]/[0.06] pt-3">
          <Link
            href="/parent/settings"
            className="inline-flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[#5A6B82] transition-colors duration-150 hover:text-[#112D4E]"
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
            className="inline-flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-right text-[13px] font-medium text-[#5A6B82] transition-colors duration-150 hover:bg-[#FDF2F5] hover:text-[#BE123C]"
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
    </aside>
  );
}
