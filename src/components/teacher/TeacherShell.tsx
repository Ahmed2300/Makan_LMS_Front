"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { MakanLogo } from "@/components/landing/MakanLogo";
import { TeacherSidebar } from "@/components/teacher/TeacherSidebar";
import { RoleGuard } from "@/components/auth/RoleGuard";

interface WhiteboardRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface TeacherShellContextValue {
  mainRef: RefObject<HTMLElement | null>;
  scrollTop: number;
  openWhiteboardFromRect: (rect?: WhiteboardRect | null) => void;
}

const TeacherShellContext = createContext<TeacherShellContextValue | null>(null);

export function useTeacherShell() {
  return useContext(TeacherShellContext);
}

export function TeacherShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);
  const [expandingRect, setExpandingRect] = useState<WhiteboardRect | null>(
    null
  );
  const [fadeExpanding, setFadeExpanding] = useState(false);

  const mainRef = useRef<HTMLElement | null>(null);
  const scrollPositionsRef = useRef<Map<string, number>>(new Map());
  const isPopStateRef = useRef(false);
  const prevPathnameRef = useRef<string | null>(pathname);

  const isWhiteboard = pathname === "/teacher/tools/whiteboard";

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Clear whiteboard transition overlay once route reaches whiteboard
  useEffect(() => {
    if (isWhiteboard && (expandingRect || fadeExpanding)) {
      const t = setTimeout(() => {
        setExpandingRect(null);
        setFadeExpanding(false);
      }, 120);
      return () => clearTimeout(t);
    }
  }, [isWhiteboard, expandingRect, fadeExpanding]);

  // Close drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  // Detect browser back/forward for scroll restoration
  useEffect(() => {
    const onPopState = () => {
      isPopStateRef.current = true;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Scroll restoration / reset on pathname change
  useEffect(() => {
    const prev = prevPathnameRef.current;
    if (prev && mainRef.current) {
      scrollPositionsRef.current.set(prev, mainRef.current.scrollTop);
    }
    prevPathnameRef.current = pathname;

    const el = mainRef.current;
    if (!el) return;

    if (isPopStateRef.current) {
      isPopStateRef.current = false;
      const saved = scrollPositionsRef.current.get(pathname ?? "") ?? 0;
      requestAnimationFrame(() => {
        el.scrollTop = saved;
        setScrollTop(saved);
      });
      return;
    }

    const hash = typeof window !== "undefined" ? window.location.hash : "";
    if (hash) {
      const targetId = hash.slice(1);
      requestAnimationFrame(() => {
        const target = document.getElementById(targetId);
        if (target) {
          target.scrollIntoView({ behavior: "auto", block: "start" });
          setScrollTop(el.scrollTop);
        }
      });
      return;
    }

    el.scrollTop = 0;
    setScrollTop(0);
  }, [pathname]);

  const handleMainScroll = useCallback(() => {
    const top = mainRef.current?.scrollTop ?? 0;
    setScrollTop(top);
    if (pathname) {
      scrollPositionsRef.current.set(pathname, top);
    }
  }, [pathname]);

  const openWhiteboardFromRect = useCallback(
    (rect?: WhiteboardRect | null) => {
      if (prefersReducedMotion || !rect) {
        setFadeExpanding(true);
        setTimeout(() => {
          router.push("/teacher/tools/whiteboard");
        }, 160);
        return;
      }

      setExpandingRect(rect);
      setTimeout(() => {
        router.push("/teacher/tools/whiteboard");
      }, 360);
    },
    [prefersReducedMotion, router]
  );

  const expandOverlay = (
    <AnimatePresence>
      {(expandingRect || fadeExpanding) && (
        <motion.div
          key="wb-expand-overlay"
          aria-hidden="true"
          initial={
            expandingRect
              ? {
                  top: expandingRect.top,
                  left: expandingRect.left,
                  width: expandingRect.width,
                  height: expandingRect.height,
                  borderRadius: 24,
                  opacity: 0.96,
                  backgroundColor: "#112D4E",
                }
              : {
                  inset: 0,
                  opacity: 0,
                  backgroundColor: "#FFFFFF",
                }
          }
          animate={
            expandingRect
              ? {
                  top: 0,
                  left: 0,
                  width: "100vw",
                  height: "100dvh",
                  borderRadius: 0,
                  opacity: 1,
                  backgroundColor: "#FFFFFF",
                }
              : {
                  inset: 0,
                  opacity: 1,
                  backgroundColor: "#FFFFFF",
                }
          }
          exit={{ opacity: 0 }}
          transition={{
            duration: expandingRect ? 0.45 : 0.22,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="fixed z-50 pointer-events-none"
        />
      )}
    </AnimatePresence>
  );

  const isStandaloneAuth =
    pathname?.startsWith("/teacher/register") ||
    pathname?.startsWith("/teacher/pending");

  if (isStandaloneAuth) {
    return <>{children}</>;
  }

  if (isWhiteboard) {
    return (
      <RoleGuard allowedRoles={["teacher"]} publicExact={["/teacher/register", "/teacher/pending"]}>
        <MotionConfig reducedMotion="user">
          <TeacherShellContext.Provider
            value={{ mainRef, scrollTop, openWhiteboardFromRect }}
        >
          <div className="h-dvh w-full overflow-hidden">{children}</div>
          {expandOverlay}
        </TeacherShellContext.Provider>
      </MotionConfig>
      </RoleGuard>
    );
  }

  return (
    <RoleGuard allowedRoles={["teacher"]} publicExact={["/teacher/register", "/teacher/pending"]}>
    <MotionConfig reducedMotion="user">
      <TeacherShellContext.Provider
        value={{ mainRef, scrollTop, openWhiteboardFromRect }}
      >
        <div
          dir="rtl"
          className="flex h-dvh w-full flex-col overflow-hidden bg-[var(--td-bg)] text-[var(--td-navy)] lg:grid lg:grid-cols-[240px_1fr]"
          style={{ fontFamily: "var(--td-font-sans)" }}
        >
          {/* Desktop Fixed Sidebar */}
          <aside className="hidden h-dvh w-[240px] shrink-0 overflow-y-auto overscroll-contain border-l border-[var(--td-border-soft)] bg-[var(--td-surface)] lg:block">
            <TeacherSidebar layoutIdPrefix="desktop-nav" />
          </aside>

          {/* Mobile Compact Top Header */}
          <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--td-border-soft)] bg-[var(--td-surface)] px-4 lg:hidden">
            <Link
              href="/"
              aria-label="العودة إلى الرئيسية — منصة مكان"
              className="inline-flex items-center"
            >
              <MakanLogo size="sm" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="فتح القائمة"
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--td-border)] bg-white text-[var(--td-navy)] transition-colors hover:bg-[var(--td-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--td-blue)] cursor-pointer"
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
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            </button>
          </header>

          {/* Main Scrollable Viewport */}
          <main
            ref={mainRef}
            onScroll={handleMainScroll}
            className="min-w-0 flex-1 overflow-y-auto overscroll-contain"
          >
            {children}
          </main>

          {/* Mobile RTL Slide-Over Drawer */}
          <AnimatePresence>
            {mobileOpen && (
              <div className="fixed inset-0 z-50 lg:hidden">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setMobileOpen(false)}
                  className="fixed inset-0 bg-[#112D4E]/35 backdrop-blur-[2px]"
                  aria-hidden="true"
                />
                <motion.aside
                  role="dialog"
                  aria-modal="true"
                  aria-label="القائمة الرئيسية للمدرس"
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="fixed inset-y-0 right-0 z-50 flex h-dvh w-[280px] max-w-[85vw] flex-col overflow-y-auto overscroll-contain bg-[var(--td-surface)] shadow-2xl"
                >
                  <div className="flex items-center justify-end px-4 pt-4">
                    <button
                      type="button"
                      onClick={() => setMobileOpen(false)}
                      aria-label="إغلاق القائمة"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--td-border)] text-[var(--td-muted)] hover:text-[var(--td-navy)] cursor-pointer"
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
                        <path d="M18 6 6 18" />
                        <path d="m6 6 12 12" />
                      </svg>
                    </button>
                  </div>
                  <div className="flex-1 min-h-0">
                    <TeacherSidebar
                      layoutIdPrefix="mobile-nav"
                      onNavigate={() => setMobileOpen(false)}
                    />
                  </div>
                </motion.aside>
              </div>
            )}
          </AnimatePresence>

          {expandOverlay}
        </div>
      </TeacherShellContext.Provider>
    </MotionConfig>
      </RoleGuard>
  );
}
