"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  getAgentDashboard,
  type AgentDashboardPayload,
} from "@/lib/api/agent";
import { getHomeRouteForRole, sanitizeReturnPath } from "@/lib/auth/accessControl";
import { MakanLogo } from "@/components/landing/MakanLogo";
import { LogoutConfirmDialog } from "@/components/auth/LogoutConfirmDialog";
import { useLogout } from "@/hooks/useLogout";

interface AgentContextValue {
  data: AgentDashboardPayload | null;
  isLoading: boolean;
  refresh: () => Promise<void>;
}

const AgentContext = createContext<AgentContextValue>({
  data: null,
  isLoading: true,
  refresh: async () => {},
});

export function useAgentData() {
  return useContext(AgentContext);
}

const PUBLIC_AGENT_ROUTES = new Set(["/agent/register", "/agent/pending"]);

export function AgentShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, guard, isLoading: authLoading } = useAuth();
  const logoutFlow = useLogout(() => setMobileOpen(false));

  const [data, setData] = useState<AgentDashboardPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isPublicRoute = PUBLIC_AGENT_ROUTES.has(pathname ?? "");

  async function loadDashboard() {
    setIsLoading(true);
    try {
      const res = await getAgentDashboard();
      if (res.guard !== "agent") {
        router.replace("/login?guard=agent");
        return;
      }
      if (res.approval_status?.toUpperCase() !== "ACTIVE") {
        router.replace("/agent/pending");
        return;
      }
      setData(res);
    } catch {
      router.replace("/login?guard=agent");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isPublicRoute || authLoading) return;
    if (!user || !guard) {
      const safeNext = sanitizeReturnPath(pathname ?? "");
      router.replace(safeNext ? `/login?next=${encodeURIComponent(safeNext)}` : "/login");
      return;
    }
    if (guard !== "agent") {
      router.replace(getHomeRouteForRole(guard, user.approval_status));
      return;
    }
    void loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPublicRoute, authLoading, user, guard]);

  if (isPublicRoute) {
    return <>{children}</>;
  }

  if (authLoading || !user || guard !== "agent") {
    return (
      <div
        dir="rtl"
        className="flex min-h-dvh items-center justify-center bg-[#F9F7F7] text-[#52657A]"
      >
        <p className="text-[14px] font-semibold">جاري التحقق من صلاحية الجلسة...</p>
      </div>
    );
  }

  const mainNavItems = [
    {
      href: "/agent/dashboard",
      label: "لوحة التحكم",
      icon: (active: boolean) => (
        <svg
          className={`h-5 w-5 shrink-0 ${active ? "text-[#3F72AF]" : "text-[#5A6B82]"}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      href: "/agent/teachers",
      label: "المدرسون المسجّلون",
      icon: (active: boolean) => (
        <svg
          className={`h-5 w-5 shrink-0 ${active ? "text-[#3F72AF]" : "text-[#5A6B82]"}`}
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
      href: "/agent/profile",
      label: "ملفي الشخصي",
      icon: (active: boolean) => (
        <svg
          className={`h-5 w-5 shrink-0 ${active ? "text-[#3F72AF]" : "text-[#5A6B82]"}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M20 21a8 8 0 0 0-16 0" />
        </svg>
      ),
    },
  ];

  const settingsActive = pathname === "/agent/settings";

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between px-4 py-7">
      <div>
        {/* Top: Official Makan Logo (Borderless per Stitch) */}
        <div className="px-3 pb-7">
          <Link
            href="/agent/dashboard"
            aria-label="لوحة الوكيل"
            className="inline-flex items-center focus:outline-none"
          >
            <MakanLogo size="md" />
          </Link>
        </div>

        {/* Main Nav (3 items) */}
        <nav className="flex flex-col gap-1.5" aria-label="القائمة الرئيسية">
          {mainNavItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-[14.5px] transition-colors ${
                  active
                    ? "bg-[#EBF3FA] font-bold text-[#112D4E]"
                    : "font-semibold text-[#5A6B82] hover:bg-[#F4F6FA]"
                }`}
              >
                {item.icon(active)}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Pinned Bottom Footer (below hairline #EDF1F7 divider) */}
      <div className="flex flex-col gap-1 border-t border-[#EDF1F7] pt-4">
        <Link
          href="/agent/settings"
          className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 text-[14px] transition-colors ${
            settingsActive
              ? "bg-[#EBF3FA] font-bold text-[#112D4E]"
              : "font-semibold text-[#5A6B82] hover:bg-[#F4F6FA]"
          }`}
        >
          <svg
            className={`h-5 w-5 shrink-0 ${settingsActive ? "text-[#3F72AF]" : "text-[#5A6B82]"}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
          <span>الإعدادات</span>
        </Link>

        <button
          type="button"
          onClick={logoutFlow.openDialog}
          className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-2.5 text-right text-[14px] font-semibold text-[#5A6B82] transition-colors hover:bg-[#FDF2F5] hover:text-[#BE123C]"
        >
          <svg
            className="h-5 w-5 shrink-0 text-[#5A6B82]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <AgentContext.Provider value={{ data, isLoading, refresh: loadDashboard }}>
      <div
        dir="rtl"
        className="flex h-dvh w-full overflow-hidden bg-[#F9F7F7] text-[#112D4E]"
      >
        {/* Right Sidebar (240px, #FFFFFF, 1px solid #EDF1F7 left border) */}
        <aside className="hidden h-full w-[240px] shrink-0 overflow-y-auto overscroll-contain border-l border-[#EDF1F7] bg-white lg:block">
          {sidebarContent}
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Mobile Top Bar (<1024px) */}
          <div className="flex items-center justify-between border-b border-[#EDF1F7] bg-white px-4 py-3 lg:hidden">
            <Link href="/agent/dashboard" aria-label="لوحة الوكيل">
              <MakanLogo size="sm" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="فتح القائمة"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[#E8EDF4] text-[#112D4E]"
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

          <main className="min-w-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="mx-auto flex max-w-[1120px] flex-col gap-6 p-5 sm:p-8">
              {children}
            </div>
          </main>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#112D4E]/35 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 h-full w-[248px] overflow-y-auto overscroll-contain bg-white shadow-2xl">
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
    </AgentContext.Provider>
  );
}
