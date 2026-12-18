"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  getAdminDashboardStats,
  getArabicMonogram,
} from "@/lib/api/admin";
import { getHomeRouteForRole } from "@/lib/auth/accessControl";
import { MakanLogo } from "@/components/landing/MakanLogo";
import { LogoutConfirmDialog } from "@/components/auth/LogoutConfirmDialog";
import { useLogout } from "@/hooks/useLogout";

interface AdminShellContextValue {
  pendingCount: number | undefined;
  refreshStats: () => Promise<void>;
}

const AdminShellContext = createContext<AdminShellContextValue>({
  pendingCount: undefined,
  refreshStats: async () => {},
});

export function useAdminShell() {
  return useContext(AdminShellContext);
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, guard, isLoading } = useAuth();
  const logoutFlow = useLogout(() => setMobileOpen(false));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState<number | undefined>(
    undefined,
  );

  const isLoginRoute = pathname === "/admin/login";
  const isApprovalsSplitRoute = pathname === "/admin/approvals";

  const refreshStats = useCallback(async () => {
    try {
      const stats = await getAdminDashboardStats();
      setPendingCount(stats.pending_approvals_count);
    } catch {
      // Handled by page-level requests
    }
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isLoginRoute || isLoading) return;
    if (!user || !guard) {
      router.replace("/admin/login");
      return;
    }
    if (guard !== "admin") {
      router.replace(getHomeRouteForRole(guard, user.approval_status));
      return;
    }
    void refreshStats();
  }, [isLoginRoute, isLoading, user, guard, router, pathname, refreshStats]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (isLoading || !user || guard !== "admin") {
    return (
      <div
        dir="rtl"
        className="flex h-dvh items-center justify-center bg-[#F9F7F7] text-[#52657A]"
      >
        <p className="text-[14px] font-semibold">
          جاري التحقق من جلسة الإدارة...
        </p>
      </div>
    );
  }

  const navItems = [
    {
      href: "/admin/dashboard",
      label: "نظرة عامة",
      icon: (active: boolean) => (
        <svg
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 ${active ? "text-[#3F72AF]" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="7" height="9" x="3" y="3" rx="1" />
          <rect width="7" height="5" x="14" y="3" rx="1" />
          <rect width="7" height="9" x="14" y="12" rx="1" />
          <rect width="7" height="5" x="3" y="16" rx="1" />
        </svg>
      ),
    },
    {
      href: "/admin/approvals",
      label: "طابور الموافقات",
      badge: pendingCount,
      icon: (active: boolean) => (
        <svg
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 ${active ? "text-[#3F72AF]" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="m9 14 2 2 4-4" />
        </svg>
      ),
    },
    {
      href: "/admin/users",
      label: "المستخدمون",
      icon: (active: boolean) => (
        <svg
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 ${active ? "text-[#3F72AF]" : ""}`}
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
      ),
    },
    {
      href: "/admin/admins",
      label: "مديرو النظام",
      icon: (active: boolean) => (
        <svg
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 ${active ? "text-[#3F72AF]" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      ),
    },
    {
      href: "/admin/audit-logs",
      label: "سجل التدقيق",
      icon: (active: boolean) => (
        <svg
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 ${active ? "text-[#3F72AF]" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" x2="8" y1="13" y2="13" />
          <line x1="16" x2="8" y1="17" y2="17" />
          <line x1="10" x2="8" y1="9" y2="9" />
        </svg>
      ),
    },
    {
      href: "/admin/settings",
      label: "إعدادات المنصة",
      icon: (active: boolean) => (
        <svg
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 ${active ? "text-[#3F72AF]" : ""}`}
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
      ),
    },
  ];

  const monogram = getArabicMonogram(user.name);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between px-4 py-6">
      <div>
        {/* Top Brand Row (RTL per Stitch: Makan Logo + Deep Navy "إدارة المنصة" pill) */}
        <div className="flex items-center justify-between gap-2 px-1.5">
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center focus:outline-none"
          >
            <MakanLogo size="md" />
          </Link>
          <span className="inline-flex shrink-0 items-center rounded-full bg-[#112D4E] px-2.5 py-0.5 text-[11px] leading-[1.4] font-semibold text-white">
            إدارة المنصة
          </span>
        </div>

        {/* Exact 5 Unified Navigation Items */}
        <nav
          aria-label="قائمة إدارة المنصة"
          className="mt-8 flex flex-col gap-1.5"
        >
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-[44px] items-center justify-between gap-2 rounded-[14px] px-3.5 text-[14px] transition-colors ${
                  active
                    ? "bg-[#EBF3FA] font-bold text-[#112D4E]"
                    : "font-semibold text-[#52657A] hover:bg-[#F4F6FA] hover:text-[#112D4E]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  {item.icon(active)}
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="inline-flex min-w-[24px] shrink-0 items-center justify-center rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[12px] leading-[1.3] font-bold tabular-nums text-[#854D0E]">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Clean Minimal Bottom Footer (Hairline #EDF2F7 divider) */}
      <div className="mt-6 flex flex-col gap-2 border-t border-[#EDF2F7] pt-4">
        <Link
          href="/admin/profile"
          aria-current={pathname === "/admin/profile" ? "page" : undefined}
          className={`group flex items-center justify-between gap-2.5 rounded-[14px] px-2.5 py-2 transition-colors ${
            pathname === "/admin/profile"
              ? "bg-[#EBF3FA]"
              : "hover:bg-[#F4F6FA]"
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.name}
                className="h-[36px] w-[36px] shrink-0 rounded-full object-cover ring-2 ring-[#EBF3FA]"
              />
            ) : (
              <span
                className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full bg-[#EBF3FA] text-[12.5px] font-bold text-[#112D4E]"
                aria-hidden="true"
              >
                {monogram}
              </span>
            )}
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[13.5px] leading-[1.35] font-bold text-[#112D4E]">
                <span className="truncate">{user.name}</span>
                <span
                  className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#112D4E] text-white"
                  title="مدير النظام"
                  aria-hidden="true"
                >
                  <svg
                    className="h-2.5 w-2.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
              </p>
              <p className="text-[12px] leading-[1.35] font-normal text-[#5A6B7C]">
                مدير النظام
              </p>
            </div>
          </div>
          <svg
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-[#8B9BB0] transition-transform group-hover:-translate-x-0.5 group-hover:text-[#112D4E]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </Link>

        <button
          type="button"
          onClick={logoutFlow.openDialog}
          className="inline-flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] border-0 bg-transparent px-3 py-2 text-right text-[13px] font-medium text-[#52657A] transition-colors hover:bg-[#FDF2F5] hover:text-[#BE123C]"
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
  );

  return (
    <AdminShellContext.Provider value={{ pendingCount, refreshStats }}>
      <div
        dir="rtl"
        className="flex h-dvh w-full overflow-hidden bg-[#F9F7F7] text-[#112D4E]"
      >
        {/* Fixed Right Admin Sidebar (248px #FFFFFF rail) */}
        <aside className="hidden h-full w-[248px] shrink-0 overflow-y-auto overscroll-contain border-l border-[#112D4E]/[0.06] bg-white lg:block">
          {sidebarContent}
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Mobile Header */}
          <div className="flex items-center justify-between border-b border-[#112D4E]/[0.06] bg-white px-4 py-3 lg:hidden">
            <div className="flex items-center gap-2">
              <Link href="/admin/dashboard" aria-label="لوحة الإدارة">
                <MakanLogo size="sm" />
              </Link>
              <span className="rounded-full bg-[#112D4E] px-2 py-0.5 text-[10.5px] font-semibold text-white">
                إدارة المنصة
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="فتح قائمة الإدارة"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[#E2E7F0] text-[#112D4E]"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
              >
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Independent Scrollable Main */}
          <main className="min-w-0 flex-1 overflow-y-auto overscroll-contain">
            {isApprovalsSplitRoute ? (
              <div className="min-h-full w-full">{children}</div>
            ) : (
              <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-5 py-6 sm:px-7 lg:px-8 lg:py-7">
                {children}
              </div>
            )}
          </main>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#112D4E]/35 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 h-full w-[256px] overflow-y-auto overscroll-contain bg-white shadow-2xl">
              {sidebarContent}
            </aside>
          </div>
        )}
        <LogoutConfirmDialog
          isOpen={logoutFlow.isOpen}
          isLoading={logoutFlow.isLoggingOut}
          error={logoutFlow.error}
          onConfirm={() => void logoutFlow.confirmLogout()}
          onCancel={logoutFlow.closeDialog}
        />
      </div>
    </AdminShellContext.Provider>
  );
}
