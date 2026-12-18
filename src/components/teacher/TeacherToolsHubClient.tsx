"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "framer-motion";
import { useTeacherShell } from "@/components/teacher/TeacherShell";
import {
  getToolStatusByHref,
  TOOL_STATUS_LABEL,
} from "@/lib/teacherToolsRegistry";

type ToolCategory = "ai" | "growth";
type FilterCategory = "all" | ToolCategory;

interface ToolItem {
  id: string;
  href: string;
  title: string;
  shortTitle: string;
  description: string;
  category: ToolCategory;
  defaultPinned: boolean;
  iconSrc: string;
  pinChipType?: "doc" | "chat" | "qr" | "spark";
  bg: string;
  circle1: string;
  circle2: string;
  isDark: boolean;
  btnBg: string;
  btnText: string;
}

const WHITEBOARD_HERO = {
  href: "/teacher/tools/whiteboard",
  title: "السبورة الذكية للشرح المباشر",
  description:
    "افتح سبورة مكان بوضع مشاركة الشاشة واشرح لطلابك بالرسم ولصق صور الكتاب.",
};

const TEACHER_TOOLS: ToolItem[] = [
  {
    id: "exam-generator",
    href: "/teacher/tools/exam-builder",
    title: "مولّد الامتحانات وأوراق العمل",
    shortTitle: "مولّد الامتحانات",
    description:
      "ارفع صورة صفحة كتاب أو اكتب اسم الدرس لإصدار امتحان بنموذج الإجابة.",
    category: "ai",
    defaultPinned: true,
    iconSrc: "/images/tools/exam-generator.svg",
    pinChipType: "doc",
    bg: "#214E87",
    circle1: "rgba(255, 255, 255, 0.08)",
    circle2: "rgba(255, 255, 255, 0.14)",
    isDark: true,
    btnBg: "rgba(12, 34, 62, 0.72)",
    btnText: "#FFFFFF",
  },
  {
    id: "lesson-plan",
    href: "/teacher/tools/lesson-plan",
    title: "مولّد خطة الحصة السريع",
    shortTitle: "خطة الحصة السريع",
    description:
      "خطة حصة جاهزة بالدقائق: مقدمة، نقاط الشرح، سؤال فخ، ونشاط.",
    category: "ai",
    defaultPinned: false,
    iconSrc: "/images/tools/lesson-plan.svg",
    bg: "#4F56B0",
    circle1: "rgba(255, 255, 255, 0.09)",
    circle2: "rgba(255, 255, 255, 0.16)",
    isDark: true,
    btnBg: "rgba(38, 42, 108, 0.78)",
    btnText: "#FFFFFF",
  },
  {
    id: "level-adapter",
    href: "/teacher/tools/level-adapter",
    title: "مكيّف المستويات (3 نسخ)",
    shortTitle: "مكيّف المستويات",
    description:
      "حوّل أي درس أو سؤال لثلاث نسخ: مبسّطة، قياسية، وتفكير عليا.",
    category: "ai",
    defaultPinned: false,
    iconSrc: "/images/tools/level-adapter.svg",
    bg: "#B63957",
    circle1: "rgba(255, 255, 255, 0.09)",
    circle2: "rgba(255, 255, 255, 0.16)",
    isDark: true,
    btnBg: "rgba(98, 22, 42, 0.76)",
    btnText: "#FFFFFF",
  },
  {
    id: "parent-report",
    href: "/teacher/tools/parent-report",
    title: "تقرير ولي الأمر للواتساب",
    shortTitle: "تقرير ولي الأمر للواتساب",
    description:
      "اختر 3 تقييمات وأنشئ رسالة أو كارت متابعة جاهزاً للإرسال بضغطة.",
    category: "ai",
    defaultPinned: true,
    iconSrc: "/images/tools/parent-report.svg",
    pinChipType: "chat",
    bg: "#217C53",
    circle1: "rgba(255, 255, 255, 0.09)",
    circle2: "rgba(255, 255, 255, 0.16)",
    isDark: true,
    btnBg: "rgba(13, 68, 43, 0.78)",
    btnText: "#FFFFFF",
  },
  {
    id: "quiz-generator",
    href: "/teacher/tools/quiz-generator",
    title: "مولّد الكويزات والبطاقات",
    shortTitle: "الكويزات والبطاقات",
    description:
      "بطاقات مراجعة وكويز أونلاين سريع التصحيح برابط لطلابك.",
    category: "ai",
    defaultPinned: false,
    iconSrc: "/images/tools/quiz-generator.svg",
    bg: "#C9DDF4",
    circle1: "rgba(255, 255, 255, 0.34)",
    circle2: "rgba(255, 255, 255, 0.56)",
    isDark: false,
    btnBg: "rgba(143, 174, 210, 0.52)",
    btnText: "#112D4E",
  },
  {
    id: "grading-assistant",
    href: "/teacher/tools/grading-assistant",
    title: "مساعد التصحيح والملاحظات",
    shortTitle: "مساعد التصحيح",
    description:
      "تقييم فوري للإجابات المقالية مع تعليق تشجيعي مخصص للطالب.",
    category: "ai",
    defaultPinned: false,
    iconSrc: "/images/tools/grading-assistant.svg",
    bg: "#FBE1D4",
    circle1: "rgba(255, 255, 255, 0.36)",
    circle2: "rgba(255, 255, 255, 0.58)",
    isDark: false,
    btnBg: "rgba(217, 175, 158, 0.52)",
    btnText: "#112D4E",
  },
  {
    id: "ai-assistant",
    href: "/teacher/tools/ai-assistant",
    title: "مساعد المدرس الشخصي",
    shortTitle: "مساعد المدرس الشخصي",
    description:
      "شات ذكي للمناهج العربية يقترح أمثلة من الحياة وطرق شرح بديلة.",
    category: "ai",
    defaultPinned: false,
    iconSrc: "/images/tools/ai-assistant.svg",
    bg: "#BBE9D6",
    circle1: "rgba(255, 255, 255, 0.35)",
    circle2: "rgba(255, 255, 255, 0.56)",
    isDark: false,
    btnBg: "rgba(130, 194, 168, 0.52)",
    btnText: "#112D4E",
  },
  {
    id: "qr-studio",
    href: "/teacher/tools/marketing-studio",
    title: "استوديو التسويق وكارت QR",
    shortTitle: "استوديو الـ QR والتسويق",
    description:
      "قوالب سوشيال وواتساب مع كارتك التعريفي وباركود صفحتك في مكان.",
    category: "growth",
    defaultPinned: true,
    iconSrc: "/images/tools/qr-studio.svg",
    pinChipType: "qr",
    bg: "#A9470C",
    circle1: "rgba(255, 255, 255, 0.08)",
    circle2: "rgba(255, 255, 255, 0.14)",
    isDark: true,
    btnBg: "rgba(95, 36, 4, 0.78)",
    btnText: "#FFFFFF",
  },
  {
    id: "student-tracker",
    href: "/teacher/tools/student-tracker",
    title: "لوحة متابعة الطلاب (الألوان)",
    shortTitle: "لوحة متابعة الطلاب",
    description:
      "سجل الحضور والدرجات وبواقي الحصص بمؤشرات أخضر وأصفر وأحمر.",
    category: "growth",
    defaultPinned: false,
    iconSrc: "/images/tools/student-tracker.svg",
    bg: "#1A3E6D",
    circle1: "rgba(255, 255, 255, 0.08)",
    circle2: "rgba(255, 255, 255, 0.14)",
    isDark: true,
    btnBg: "rgba(10, 28, 52, 0.8)",
    btnText: "#FFFFFF",
  },
  {
    id: "schedule-reminders",
    href: "/teacher/tools/schedule",
    title: "منظّم المواعيد والتذكير",
    shortTitle: "منظّم المواعيد",
    description:
      "جدول حصصك مع رسائل تذكير لطيفة لولي الأمر قبل الموعد.",
    category: "growth",
    defaultPinned: false,
    iconSrc: "/images/tools/schedule-reminders.svg",
    bg: "#DCDFF8",
    circle1: "rgba(255, 255, 255, 0.36)",
    circle2: "rgba(255, 255, 255, 0.58)",
    isDark: false,
    btnBg: "rgba(176, 182, 224, 0.52)",
    btnText: "#112D4E",
  },
  {
    id: "income-calculator",
    href: "/teacher/tools/income-calculator",
    title: "حاسبة الدخل والهدف الشهري",
    shortTitle: "حاسبة الدخل",
    description:
      "اكتب هدفك الشهري لتعرف عدد الطلاب والساعات المطلوبة لتحقيقه.",
    category: "growth",
    defaultPinned: false,
    iconSrc: "/images/tools/income-calculator.svg",
    bg: "#FBEB9E",
    circle1: "rgba(255, 255, 255, 0.38)",
    circle2: "rgba(255, 255, 255, 0.6)",
    isDark: false,
    btnBg: "rgba(218, 198, 118, 0.52)",
    btnText: "#112D4E",
  },
  {
    id: "saved-library",
    href: "/teacher/tools/library",
    title: "مكتبتي والمفضلة",
    shortTitle: "مكتبتي والمفضلة",
    description:
      "أرشيف كامل يحفظ كل الامتحانات والخطط والتقارير التي أنشأتها.",
    category: "growth",
    defaultPinned: false,
    iconSrc: "/images/tools/saved-library.svg",
    bg: "#DDEAF8",
    circle1: "rgba(255, 255, 255, 0.36)",
    circle2: "rgba(255, 255, 255, 0.58)",
    isDark: false,
    btnBg: "rgba(176, 198, 222, 0.52)",
    btnText: "#112D4E",
  },
];

const NOTIFICATIONS = [
  {
    id: "n1",
    title: "تم حفظ نموذج امتحان الجبر في مكتبتك",
    time: "منذ 15 دقيقة",
    unread: true,
  },
  {
    id: "n2",
    title: "تذكير: حصة يوسف محمود تبدأ الساعة 5:00 م",
    time: "منذ ساعة",
    unread: true,
  },
  {
    id: "n3",
    title: "تم تحديث قوالب استوديو الـ QR والتسويق",
    time: "أمس",
    unread: false,
  },
];

function PinnedChipIcon({ type }: { type?: ToolItem["pinChipType"] }) {
  switch (type) {
    case "doc":
      return (
        <svg
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-[var(--td-blue)]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
          <path d="M14 2v4a2 2 0 0 0 2 2h4" />
          <path d="M10 9H8" />
          <path d="M16 13H8" />
          <path d="M16 17H8" />
        </svg>
      );
    case "chat":
      return (
        <svg
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-[var(--td-blue)]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
          <path d="M8 12h8" />
          <path d="M12 8v8" />
        </svg>
      );
    case "qr":
      return (
        <svg
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-[var(--td-blue)]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="5" height="5" x="3" y="3" rx="1" />
          <rect width="5" height="5" x="16" y="3" rx="1" />
          <rect width="5" height="5" x="3" y="16" rx="1" />
          <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
          <path d="M21 21v.01" />
          <path d="M12 7v3a2 2 0 0 1-2 2H7" />
          <path d="M3 12h.01" />
          <path d="M12 3h.01" />
          <path d="M12 16v.01" />
          <path d="M16 12h1" />
          <path d="M21 12v.01" />
          <path d="M12 21v-1" />
        </svg>
      );
    default:
      return (
        <svg
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-[var(--td-blue)]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
        </svg>
      );
  }
}

export function TeacherToolsHubClient() {
  const shell = useTeacherShell();
  const prefersReducedMotion = useReducedMotion();

  const [category, setCategory] = useState<FilterCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [pinnedIds, setPinnedIds] = useState<string[]>(() =>
    TEACHER_TOOLS.filter((t) => t.defaultPinned).map((t) => t.id)
  );
  const [showNotifications, setShowNotifications] = useState(false);
  const [isStickyStuck, setIsStickyStuck] = useState(false);
  const [hasInteractedWithFilter, setHasInteractedWithFilter] = useState(false);

  const bannerRef = useRef<HTMLDivElement | null>(null);
  const stickySentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showNotifications) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowNotifications(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showNotifications]);

  // Detect when sticky search+filters bar reaches top of <main> scroll viewport
  useEffect(() => {
    const sentinel = stickySentinelRef.current;
    const root = shell?.mainRef.current ?? null;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStickyStuck(!entry.isIntersecting);
      },
      {
        root,
        threshold: 0,
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [shell?.mainRef]);

  const aiCount = useMemo(
    () => TEACHER_TOOLS.filter((t) => t.category === "ai").length,
    []
  );
  const growthCount = useMemo(
    () => TEACHER_TOOLS.filter((t) => t.category === "growth").length,
    []
  );

  const pinnedTools = useMemo(
    () => TEACHER_TOOLS.filter((t) => pinnedIds.includes(t.id)),
    [pinnedIds]
  );

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TEACHER_TOOLS.filter((tool) => {
      const matchesCategory = category === "all" || tool.category === category;
      const matchesSearch =
        !q ||
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.shortTitle.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [category, searchQuery]);

  const togglePin = (
    e: React.MouseEvent<HTMLButtonElement>,
    toolId: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setPinnedIds((prev) =>
      prev.includes(toolId)
        ? prev.filter((id) => id !== toolId)
        : [...prev, toolId]
    );
  };

  const handleCategoryChange = (next: FilterCategory) => {
    setHasInteractedWithFilter(true);
    setCategory(next);
  };

  const handleSearchChange = (val: string) => {
    setHasInteractedWithFilter(true);
    setSearchQuery(val);
  };

  const handleWhiteboardLaunch = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const rect = bannerRef.current?.getBoundingClientRect();
    if (shell) {
      shell.openWhiteboardFromRect(
        rect
          ? {
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height,
            }
          : null
      );
    }
  };

  return (
    <div id="teacher-tools" className="min-w-0">
      <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 p-5 sm:p-6 lg:p-9">
        {/* TOP HEADER BAR */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[26px] font-bold leading-[1.3] text-[var(--td-navy)]">
            أدوات المدرس
          </h1>

          <div className="relative flex shrink-0 items-center gap-3">
            <Link
              href="/teacher/tools/library"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-[var(--td-radius-pill)] border border-[var(--td-border)] bg-[var(--td-surface)] px-4 text-[13.5px] font-semibold text-[var(--td-navy)] transition-colors duration-150 hover:bg-[var(--td-blue-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--td-blue)]"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-[var(--td-navy)]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
              </svg>
              <span>مكتبتي المحفوظة</span>
            </Link>

            <button
              type="button"
              aria-label="الإشعارات"
              aria-expanded={showNotifications}
              onClick={() => setShowNotifications((v) => !v)}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--td-border-soft)] bg-[var(--td-surface)] text-[var(--td-navy)] shadow-[var(--td-shadow-card)] transition-colors duration-150 hover:bg-[var(--td-blue-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--td-blue)]"
            >
              <span className="relative inline-flex items-center justify-center">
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
                <span
                  className="absolute -top-0.5 -right-0.5 box-content h-2 w-2 rounded-full border-2 border-white bg-[var(--td-blue)]"
                  aria-hidden="true"
                />
              </span>
            </button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  role="dialog"
                  aria-label="إشعارات أدوات المدرس"
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  className="absolute left-0 top-14 z-30 w-[310px] rounded-2xl border border-[var(--td-border)] bg-[var(--td-surface)] p-4 shadow-[0_16px_40px_rgba(17,45,78,0.12)]"
                >
                  <div className="flex items-center justify-between border-b border-[var(--td-border-soft)] pb-2.5">
                    <span className="text-[13.5px] font-bold text-[var(--td-navy)]">
                      إشعارات الأدوات
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="cursor-pointer px-2 py-1 text-[12px] font-semibold text-[var(--td-muted)] hover:text-[var(--td-navy)]"
                    >
                      إغلاق
                    </button>
                  </div>
                  <ul className="mt-2.5 flex flex-col gap-2">
                    {NOTIFICATIONS.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl border border-[var(--td-border-soft)] bg-[#F9FAFC] px-3 py-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[12.5px] font-semibold leading-snug text-[var(--td-navy)]">
                            {item.title}
                          </p>
                          {item.unread && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--td-blue)]" />
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-[var(--td-subtle)]">
                          {item.time}
                        </p>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* HERO SPOTLIGHT BANNER — THE ONLY LARGE NAVY SURFACE */}
        <motion.div
          ref={bannerRef}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <section
            aria-label="الأداة المميزة: السبورة الذكية"
            className="flex flex-col items-start justify-between gap-6 rounded-[var(--td-radius-banner)] p-6 shadow-[var(--td-shadow-banner)] sm:p-7 md:flex-row md:items-center"
            style={{
              backgroundColor: "var(--td-navy)",
              backgroundImage:
                "radial-gradient(circle at 12% 50%, rgba(63, 114, 175, 0.36) 0%, rgba(17, 45, 78, 0) 56%)",
            }}
          >
            <div className="flex min-w-0 items-start gap-4 sm:items-center">
              <span
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] text-white"
                style={{ backgroundColor: "rgba(255, 255, 255, 0.12)" }}
                aria-hidden="true"
              >
                <svg
                  className="h-7 w-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="18" height="12" x="3" y="4" rx="2" />
                  <path d="M2 16h20" />
                  <path d="M9 20l3-4 3 4" />
                  <path d="M12.5 9.5 16 6" />
                  <path d="m8 12 2.5-2.5" />
                </svg>
              </span>

              <div className="min-w-0">
                <h2 className="text-[20px] font-bold leading-[1.35] text-white">
                  {WHITEBOARD_HERO.title}
                </h2>
                <p className="mt-1 text-pretty text-[14px] font-normal leading-[1.6] text-[var(--td-ice)]">
                  {WHITEBOARD_HERO.description}
                </p>
              </div>
            </div>

            <Link
              href={WHITEBOARD_HERO.href}
              onClick={handleWhiteboardLaunch}
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-[var(--td-radius-pill)] bg-[var(--td-surface)] px-6 text-[14px] font-bold text-[var(--td-navy)] transition-colors duration-150 hover:bg-[var(--td-blue-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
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
                <polygon points="6 3 20 12 6 21 6 3" />
              </svg>
              <span>افتح للشرح الآن ←</span>
            </Link>
          </section>
        </motion.div>

        {/* PINNED FAVORITES STRIP */}
        <section
          aria-label="المفضلة المثبّتة"
          className="flex flex-wrap items-center gap-3"
        >
          <div className="inline-flex shrink-0 items-center gap-1.5">
            <svg
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-[var(--td-gold)]"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.45l-5.87 3.09 1.12-6.53L2.51 9.39l6.56-.95L12 2.5z" />
            </svg>
            <span className="text-[13px] font-bold text-[var(--td-muted)]">
              المثبّتة في المفضلة
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <AnimatePresence mode="popLayout">
              {pinnedTools.length > 0 ? (
                pinnedTools.map((tool) => (
                  <motion.div
                    key={tool.id}
                    layout={!prefersReducedMotion}
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                  >
                    <Link
                      href={tool.href}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--td-radius-pill)] border border-[var(--td-border-soft)] bg-[var(--td-surface)] px-4 text-[13px] font-semibold text-[var(--td-navy)] transition-colors duration-150 hover:bg-[var(--td-blue-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--td-blue)]"
                    >
                      <PinnedChipIcon type={tool.pinChipType} />
                      <span>{tool.shortTitle}</span>
                    </Link>
                  </motion.div>
                ))
              ) : (
                <span className="text-[12.5px] text-[var(--td-subtle)]">
                  اضغط على أيقونة النجمة في أي أداة لتثبيتها هنا.
                </span>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* SENTINEL FOR STICKY SHADOW */}
        <div ref={stickySentinelRef} className="-mb-6 h-px w-full" aria-hidden="true" />

        {/* STICKY SEARCH & FILTER BAR */}
        <section
          aria-label="تصفية والبحث في الأدوات"
          className={`sticky top-0 z-20 -mx-5 px-5 py-3 sm:-mx-6 sm:px-6 lg:-mx-9 lg:px-9 transition-shadow duration-200 bg-[#F9F7F7]/95 backdrop-blur-sm flex flex-wrap items-center justify-between gap-4 ${
            isStickyStuck
              ? "border-b border-[var(--td-border-soft)] shadow-[var(--td-shadow-sticky)]"
              : "border-b border-transparent"
          }`}
        >
          {/* Filter Pills with Shared layoutId Indicator */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="فئات الأدوات"
          >
            {(
              [
                { id: "all", label: `الكل (${TEACHER_TOOLS.length})` },
                { id: "ai", label: `الذكاء الاصطناعي (${aiCount})` },
                { id: "growth", label: `الإدارة والنمو (${growthCount})` },
              ] as const
            ).map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(tab.id)}
                  className={
                    active
                      ? "relative min-h-[44px] cursor-pointer rounded-[var(--td-radius-pill)] px-4 text-[13px] font-bold tabular-nums text-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--td-blue)]"
                      : "relative min-h-[44px] cursor-pointer rounded-[var(--td-radius-pill)] border border-[var(--td-border)] bg-[var(--td-surface)] px-4 text-[13px] font-semibold tabular-nums text-[var(--td-navy)] transition-colors duration-150 hover:bg-[var(--td-blue-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--td-blue)]"
                  }
                >
                  {active && (
                    <motion.span
                      layoutId="tools-filter-active-pill"
                      transition={{
                        duration: 0.23,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute inset-0 rounded-[var(--td-radius-pill)] bg-[var(--td-navy)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative flex w-full shrink-0 items-center sm:w-[280px]">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 h-4 w-4 text-[var(--td-subtle)]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              id="tools-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              aria-label="ابحث عن أداة"
              placeholder="ابحث عن أداة..."
              className="h-[44px] w-full rounded-[var(--td-radius-md)] border border-[var(--td-border)] bg-[var(--td-surface)] pr-10 pl-4 text-right text-[13.5px] text-[var(--td-navy)] placeholder:text-[var(--td-subtle)] transition-colors duration-150 focus:border-[var(--td-blue)] focus:outline-none focus:ring-2 focus:ring-[#3F72AF]/15"
            />
          </div>
        </section>

        {/* COLORED BENTO TOOL CARDS GRID */}
        <LayoutGroup>
          {filteredTools.length > 0 ? (
            <section
              aria-label="شبكة أدوات المدرس"
              id="tools-grid"
              className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {filteredTools.map((tool, index) => {
                  const isPinned = pinnedIds.includes(tool.id);

                  return (
                    <motion.article
                      key={tool.id}
                      id={`tool-${tool.id}`}
                      layout={!prefersReducedMotion}
                      initial={
                        prefersReducedMotion || hasInteractedWithFilter
                          ? false
                          : { opacity: 0, y: 8 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{
                        opacity: { duration: 0.3, ease: "easeOut" },
                        y: {
                          duration: 0.3,
                          ease: "easeOut",
                          delay: hasInteractedWithFilter ? 0 : index * 0.04,
                        },
                        layout: {
                          duration: 0.25,
                          ease: [0.22, 1, 0.36, 1],
                        },
                      }}
                      whileHover={
                        prefersReducedMotion
                          ? undefined
                          : {
                              y: -3,
                              transition: { duration: 0.18, ease: "easeOut" },
                            }
                      }
                      whileTap={
                        prefersReducedMotion
                          ? undefined
                          : {
                              scale: 0.98,
                              transition: { duration: 0.12, ease: "easeOut" },
                            }
                      }
                      style={{ backgroundColor: tool.bg }}
                      className="group relative flex h-full min-h-[192px] flex-col justify-between overflow-hidden rounded-[var(--td-radius-card)] p-5 shadow-[var(--td-shadow-card)] transition-shadow duration-150 hover:shadow-[var(--td-shadow-card-hover)]"
                    >
                      {/* Concentric Decorative Circles (Bottom Right behind icon) */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-14 -right-14 h-44 w-44 rounded-full"
                        style={{ backgroundColor: tool.circle1 }}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-8 -right-8 h-32 w-32 rounded-full"
                        style={{ backgroundColor: tool.circle2 }}
                      />

                      {/* Top Row: Independent Favorite Star (Left) + Title & Description (Right) */}
                      <div className="relative z-10 flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 pr-1">
                          {(() => {
                            const st = getToolStatusByHref(tool.href);
                            const badgeMeta = TOOL_STATUS_LABEL[st];
                            return (
                              <span
                                className={`mb-2 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${badgeMeta.pillClass}`}
                              >
                                {badgeMeta.text}
                              </span>
                            );
                          })()}
                          <h3
                            className={`text-[16.5px] font-bold leading-[1.35] ${
                              tool.isDark ? "text-white" : "text-[var(--td-navy)]"
                            }`}
                          >
                            <Link
                              href={tool.href}
                              className="after:absolute after:inset-0 after:z-10 after:rounded-[var(--td-radius-card)] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-[var(--td-blue)]"
                            >
                              {tool.title}
                            </Link>
                          </h3>
                          <p
                            className={`mt-1.5 text-pretty text-[12.5px] font-normal leading-[1.6] ${
                              tool.isDark
                                ? "text-white/85"
                                : "text-[#354E6E]"
                            }`}
                          >
                            {tool.description}
                          </p>
                        </div>

                        <motion.button
                          type="button"
                          onClick={(e) => togglePin(e, tool.id)}
                          aria-label={
                            isPinned ? "إزالة من المفضلة" : "تثبيت في المفضلة"
                          }
                          aria-pressed={isPinned}
                          title={isPinned ? "مثبّت في المفضلة" : "تثبيت في المفضلة"}
                          whileTap={
                            prefersReducedMotion ? undefined : { scale: 0.85 }
                          }
                          className={`relative z-20 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                            tool.isDark
                              ? "bg-white/12 hover:bg-white/20"
                              : "bg-black/5 hover:bg-black/10"
                          }`}
                        >
                          <motion.svg
                            key={isPinned ? "pinned" : "unpinned"}
                            initial={
                              prefersReducedMotion ? false : { scale: 0.72 }
                            }
                            animate={{ scale: 1 }}
                            transition={{
                              type: "spring",
                              stiffness: 500,
                              damping: 18,
                            }}
                            className={`h-[17px] w-[17px] ${
                              isPinned
                                ? tool.isDark
                                  ? "text-[#F5C542]"
                                  : "text-[#D99B00]"
                                : tool.isDark
                                  ? "text-white/80"
                                  : "text-[#4D6483]"
                            }`}
                            viewBox="0 0 24 24"
                            fill={isPinned ? "currentColor" : "none"}
                            stroke="currentColor"
                            strokeWidth={1.75}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                          </motion.svg>
                        </motion.button>
                      </div>

                      {/* Bottom Row: Illustration (Right) + Action Pill (Left) */}
                      <div className="relative z-10 mt-5 flex items-end justify-between gap-3">
                        <div
                          aria-hidden="true"
                          className="h-14 w-14 shrink-0 transition-transform duration-150 group-hover:scale-105"
                        >
                          <img
                            src={tool.iconSrc}
                            alt=""
                            className="h-full w-full object-contain drop-shadow-sm"
                          />
                        </div>

                        <span
                          aria-hidden="true"
                          style={{
                            backgroundColor: tool.btnBg,
                            color: tool.btnText,
                          }}
                          className="inline-flex h-9 shrink-0 items-center justify-center rounded-full px-4 text-[12px] font-bold transition-transform duration-150 group-hover:-translate-x-0.5"
                        >
                          فتح الأداة ←
                        </span>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </section>
          ) : (
            <section className="rounded-3xl border border-[var(--td-border)] bg-[var(--td-surface)] px-6 py-12 text-center">
              <p className="text-[16px] font-bold text-[var(--td-navy)]">
                لا توجد أداة مطابقة لبحثك &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="mt-1.5 text-[13.5px] text-[var(--td-muted)]">
                جرّب البحث بكلمة أخرى أو استعرض جميع الأدوات.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory("all");
                  setSearchQuery("");
                }}
                className="mt-4 min-h-[44px] cursor-pointer rounded-[var(--td-radius-pill)] bg-[var(--td-navy)] px-5 text-[13px] font-semibold text-white transition-opacity hover:opacity-95"
              >
                عرض كل الأدوات
              </button>
            </section>
          )}
        </LayoutGroup>
      </div>
    </div>
  );
}
