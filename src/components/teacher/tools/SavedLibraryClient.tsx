"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { TeacherToolTopBar } from "@/components/teacher/tools/TeacherToolTopBar";

type LibraryCategory = "exams" | "plans" | "reports" | "boards";
type FilterKey = "all" | "favorites" | LibraryCategory;

interface LibraryItem {
  id: string;
  title: string;
  subtitle: string;
  typeBadge: string;
  formatText: string;
  category: LibraryCategory;
  washBg: string;
  defaultStarred: boolean;
  href: string;
  iconColor: string;
}

const INITIAL_LIBRARY: LibraryItem[] = [
  {
    id: "lib1",
    title: "اختبار قصير — أنواع الخبر",
    subtitle: "الأول الإعدادي · 15 ديسمبر 2026",
    typeBadge: "امتحان",
    formatText: "PDF · Word",
    category: "exams",
    washBg: "linear-gradient(135deg, #D5E8FA 0%, #F4F9FE 100%)",
    defaultStarred: true,
    href: "/teacher/tools/exam-builder",
    iconColor: "text-[#3F72AF]",
  },
  {
    id: "lib2",
    title: "خطة حصة: كان وأخواتها (45 دقيقة)",
    subtitle: "السادس الابتدائي · 14 ديسمبر 2026",
    typeBadge: "خطة حصة",
    formatText: "PDF",
    category: "plans",
    washBg: "linear-gradient(135deg, #D5F2E5 0%, #F4FBF8 100%)",
    defaultStarred: true,
    href: "/teacher/tools/lesson-plan",
    iconColor: "text-[#15803D]",
  },
  {
    id: "lib3",
    title: "شرح خريطة الجملة الاسمية",
    subtitle: "الأول الإعدادي · 12 ديسمبر 2026",
    typeBadge: "سبورة ذكية",
    formatText: "PNG",
    category: "boards",
    washBg: "linear-gradient(135deg, #DCE2FA 0%, #F6F7FE 100%)",
    defaultStarred: true,
    href: "/teacher/tools/whiteboard",
    iconColor: "text-[#3F72AF]",
  },
  {
    id: "lib4",
    title: "تقرير متابعة: يوسف أحمد",
    subtitle: "رسالة وكارت واتساب · 11 ديسمبر 2026",
    typeBadge: "تقرير",
    formatText: "PNG",
    category: "reports",
    washBg: "linear-gradient(135deg, #FADCE3 0%, #FFF7F9 100%)",
    defaultStarred: true,
    href: "/teacher/tools/parent-report",
    iconColor: "text-[#C2410C]",
  },
  {
    id: "lib5",
    title: "بطاقات مراجعة الإملاء والهمزات",
    subtitle: "الثاني الإعدادي · 10 ديسمبر 2026",
    typeBadge: "كويز",
    formatText: "رابط تفاعلي",
    category: "exams",
    washBg: "linear-gradient(135deg, #FCE5CE 0%, #FFF9F2 100%)",
    defaultStarred: false,
    href: "/teacher/tools/quiz-generator",
    iconColor: "text-[#B45309]",
  },
  {
    id: "lib6",
    title: "تدريبات مكيّفة — 3 مستويات",
    subtitle: "الأول الثانوي · 8 ديسمبر 2026",
    typeBadge: "ورقة عمل",
    formatText: "PDF · Word",
    category: "exams",
    washBg: "linear-gradient(135deg, #D5E8FA 0%, #F4F9FE 100%)",
    defaultStarred: false,
    href: "/teacher/tools/level-adapter",
    iconColor: "text-[#3F72AF]",
  },
];

export function SavedLibraryClient() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [search, setSearch] = useState("");
  const [starredIds, setStarredIds] = useState<string[]>(() =>
    INITIAL_LIBRARY.filter((i) => i.defaultStarred).map((i) => i.id)
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const toggleStar = (id: string) => {
    setStarredIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INITIAL_LIBRARY.filter((item) => {
      const isStarred = starredIds.includes(item.id);
      const matchTab =
        filter === "all" ||
        (filter === "favorites" && isStarred) ||
        item.category === filter;
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.typeBadge.toLowerCase().includes(q);
      return matchTab && matchSearch;
    });
  }, [filter, search, starredIds]);

  return (
    <div className="min-w-0 flex flex-col">
      <div className="w-full max-w-[1140px] mx-auto px-6 lg:px-8 pt-7 pb-24 flex flex-col gap-6">
          <TeacherToolTopBar
            title="مكتبتي والمفضلة"
            defaultPinned
            rightActions={
              <Link
                href="/teacher/tools"
                className="h-11 px-5 rounded-full bg-white border border-[#E2E7F0] text-[#112D4E] hover:bg-[#EEF2F7] text-[13px] font-semibold inline-flex items-center gap-2 shadow-sm whitespace-nowrap"
              >
                <span>فتح أدوات المدرس</span>
              </Link>
            }
          />

          {/* FILTER & SEARCH */}
          <section
            aria-label="تصفية وبحث المكتبة"
            className="flex flex-col xl:flex-row xl:items-center justify-between gap-4"
          >
            <div
              role="tablist"
              aria-label="تصنيف الملفات المحفوظة"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: "all", label: "الكل", count: 14 },
                  {
                    id: "favorites",
                    label: "المفضلة ★",
                    count: starredIds.length,
                  },
                  { id: "exams", label: "امتحانات", count: 5 },
                  { id: "plans", label: "خطط حصص", count: 4 },
                  { id: "reports", label: "تقارير", count: 3 },
                  { id: "boards", label: "سبورات", count: 2 },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={
                      active
                        ? "h-10 px-4 rounded-full bg-[#112D4E] text-white text-[13px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm cursor-pointer"
                        : "h-10 px-4 rounded-full bg-white border border-[#E2E7F0] text-[#4B607F] hover:text-[#112D4E] hover:bg-[#EEF2F7] text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    }
                  >
                    <span>{tab.label}</span>
                    <span className="tabular-nums opacity-85">
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full xl:w-[270px] shrink-0">
              <svg
                aria-hidden="true"
                className="w-4 h-4 text-[#4B607F] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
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
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث في ملفاتك المحفوظة..."
                aria-label="ابحث في ملفاتك المحفوظة"
                className="w-full h-12 pr-11 pl-4 rounded-xl bg-white border border-[#E2E7F0] text-[13.5px] text-[#112D4E] placeholder-[#4B607F] focus:outline-none focus:border-[#3F72AF]"
              />
            </div>
          </section>

          {/* 3-COLUMN GRID */}
          {visibleItems.length > 0 ? (
            <section
              aria-label="الملفات المحفوظة"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch"
            >
              {visibleItems.map((item) => {
                const starred = starredIds.includes(item.id);
                return (
                  <article
                    key={item.id}
                    className="bg-white border border-[#E2E7F0] rounded-3xl shadow-sm overflow-hidden flex flex-col justify-between h-full transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <div>
                      <div
                        className="h-[72px] px-5 relative overflow-hidden flex items-center justify-between"
                        style={{ background: item.washBg }}
                      >
                        <span
                          className="absolute -bottom-8 -left-6 w-24 h-24 rounded-full border border-white/60 bg-white/25 pointer-events-none"
                          aria-hidden="true"
                        />
                        <span
                          className="absolute -bottom-12 -left-10 w-36 h-36 rounded-full border border-white/45 pointer-events-none"
                          aria-hidden="true"
                        />

                        <div className="relative z-10 flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-xl bg-white/90 border border-white flex items-center justify-center shadow-sm">
                            <svg
                              aria-hidden="true"
                              className={`w-5 h-5 ${item.iconColor}`}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={1.75}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                              <polyline points="14 2 14 8 20 8" />
                            </svg>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-white/90 text-[#112D4E] text-[12px] font-bold">
                            {item.typeBadge}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleStar(item.id)}
                          aria-label={
                            starred ? "إزالة من المفضلة" : "إضافة إلى المفضلة"
                          }
                          aria-pressed={starred}
                          className="relative z-10 w-8 h-8 rounded-full bg-white/85 hover:bg-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <svg
                            aria-hidden="true"
                            className={`w-4 h-4 ${
                              starred ? "text-[#E8C86A]" : "text-[#4B607F]"
                            }`}
                            viewBox="0 0 24 24"
                            fill={starred ? "#E8C86A" : "none"}
                            stroke={starred ? "#D4AF37" : "currentColor"}
                            strokeWidth={1.6}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                          </svg>
                        </button>
                      </div>

                      <div className="p-5 flex flex-col gap-1.5">
                        <h2 className="text-[16px] font-bold text-[#112D4E] leading-snug">
                          {item.title}
                        </h2>
                        <p className="text-[13px] text-[#4B607F] tabular-nums">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-[#E2E7F0] flex items-center justify-between gap-3">
                      <span
                        dir="ltr"
                        className="text-[12px] font-semibold text-[#4B607F]"
                      >
                        {item.formatText}
                      </span>
                      <div className="flex items-center gap-2">
                        <Link
                          href={item.href}
                          className="text-[13px] font-bold text-[#3F72AF] hover:text-[#112D4E] px-2 py-1 rounded-lg hover:bg-[#EEF2F7]"
                        >
                          فتح
                        </Link>
                        <button
                          type="button"
                          aria-label={`تحميل ${item.title}`}
                          onClick={() =>
                            setToast(`جارٍ تحميل: ${item.title}`)
                          }
                          className="w-8 h-8 rounded-lg bg-[#EEF2F7] hover:bg-[#DBE2EF] text-[#112D4E] flex items-center justify-center cursor-pointer"
                        >
                          <svg
                            aria-hidden="true"
                            className="w-4 h-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.75}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" x2="12" y1="15" y2="3" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          ) : (
            <div className="bg-white border border-[#E2E7F0] rounded-3xl p-10 text-center flex flex-col items-center gap-2">
              <p className="text-[16px] font-bold text-[#112D4E]">
                لا توجد ملفات مطابقة للبحث
              </p>
              <p className="text-[14px] text-[#4B607F]">
                جرّب كلمة بحث أخرى أو اختر تصنيفاً مختلفاً من الأعلى.
              </p>
            </div>
          )}
        </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-6 z-50 px-4 py-2.5 rounded-full bg-[#112D4E] text-white text-[13px] font-semibold shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
