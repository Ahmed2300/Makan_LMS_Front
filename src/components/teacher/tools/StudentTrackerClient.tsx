"use client";

import { useEffect, useMemo, useState } from "react";
import { TeacherToolTopBar } from "@/components/teacher/tools/TeacherToolTopBar";

type RagStatus = "green" | "amber" | "red";

interface TrackerStudent {
  id: string;
  name: string;
  initial: string;
  grade: string;
  status: RagStatus;
  statusLabel: string;
  sessions: string;
  score: string;
  note: string;
  actionLabel: string;
}

const STUDENTS_DATA: TrackerStudent[] = [
  {
    id: "st1",
    name: "يوسف أحمد",
    initial: "ي",
    grade: "الصف الأول الإعدادي",
    status: "amber",
    statusLabel: "يحتاج متابعة",
    sessions: "5 / 8",
    score: "76%",
    note: "تأخر في تسليم واجب النحو مرتين",
    actionLabel: "إرسال رسالة",
  },
  {
    id: "st2",
    name: "سلمى خالد",
    initial: "س",
    grade: "الصف الثاني الإعدادي",
    status: "green",
    statusLabel: "مستقر ومتقدم",
    sessions: "7 / 8",
    score: "94%",
    note: "تفاعل ممتاز في حصة القراءة",
    actionLabel: "تقرير ولي الأمر",
  },
  {
    id: "st3",
    name: "عمر طارق",
    initial: "ع",
    grade: "الصف الثالث الإعدادي",
    status: "red",
    statusLabel: "تنبيه عاجل",
    sessions: "3 / 8",
    score: "58%",
    note: "تغيب عن آخر حصتين دون عذر",
    actionLabel: "تنبيه ولي الأمر",
  },
  {
    id: "st4",
    name: "نور محمد",
    initial: "ن",
    grade: "الصف الأول الإعدادي",
    status: "green",
    statusLabel: "مستقر ومتقدم",
    sessions: "6 / 8",
    score: "91%",
    note: "أتمت اختبار الوحدة الأولى بنجاح",
    actionLabel: "تقرير ولي الأمر",
  },
  {
    id: "st5",
    name: "آدم محمود",
    initial: "آ",
    grade: "الصف الثاني الإعدادي",
    status: "amber",
    statusLabel: "يحتاج متابعة",
    sessions: "4 / 8",
    score: "72%",
    note: "يحتاج مراجعة إضافية في الإعراب",
    actionLabel: "إرسال رسالة",
  },
];

export function StudentTrackerClient() {
  const [filter, setFilter] = useState<"all" | RagStatus>("all");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = search.trim();
    return STUDENTS_DATA.filter((st) => {
      const matchStatus = filter === "all" || st.status === filter;
      const matchName = !q || st.name.includes(q) || st.grade.includes(q);
      return matchStatus && matchName;
    });
  }, [filter, search]);

  const toggleCard = (status: RagStatus) => {
    setFilter((prev) => (prev === status ? "all" : status));
  };

  return (
    <div className="min-w-0 flex flex-col">
      <div className="w-full max-w-[1120px] mx-auto px-6 lg:px-8 pt-7 pb-24 flex flex-col gap-6">
          <TeacherToolTopBar
            title="متابعة الطلاب بالألوان"
            rightActions={
              <button
                type="button"
                onClick={() =>
                  setToast("تم تجهيز ملخص متابعة الطلاب للتصدير")
                }
                className="h-11 px-4 rounded-full bg-white border border-[#E8EDF4] text-[#112D4E] text-[13px] font-semibold inline-flex items-center gap-2 hover:bg-[#F4F8FD] transition-colors shadow-[0_2px_8px_rgba(17,45,78,0.03)] whitespace-nowrap cursor-pointer"
              >
                <span>تصدير ملخص</span>
              </button>
            }
          />

          {/* TOP RAG SUMMARY STRIP */}
          <section
            aria-label="ملخص حالات الطلاب"
            className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch"
          >
            <button
              type="button"
              onClick={() => toggleCard("green")}
              className="rounded-[20px] p-5 text-right flex items-center justify-between gap-4 cursor-pointer transition-transform hover:-translate-y-0.5"
              style={{
                background: "linear-gradient(135deg, #F0FBF4 0%, #FFFFFF 100%)",
                border:
                  filter === "green"
                    ? "1.5px solid #22C55E"
                    : "1px solid #C8EDD6",
              }}
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E] shrink-0" />
                  <span className="text-[16px] font-bold text-[#112D4E]">
                    مستقر ومتقدم
                  </span>
                </div>
                <span className="text-[12.5px] text-[#5A6B82]">
                  حضور منتظم وتقدم ممتاز
                </span>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EBF9F1] text-[#15803D] text-[13px] font-bold tabular-nums shrink-0">
                8 طلاب
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleCard("amber")}
              className="rounded-[20px] p-5 text-right flex items-center justify-between gap-4 cursor-pointer transition-transform hover:-translate-y-0.5"
              style={{
                background: "linear-gradient(135deg, #FFF9EB 0%, #FFFFFF 100%)",
                border:
                  filter === "amber" || filter === "all"
                    ? "1.5px solid #F59E0B"
                    : "1px solid #FCE4AC",
                boxShadow:
                  filter === "amber"
                    ? "0 8px 22px rgba(245, 158, 11, 0.12)"
                    : undefined,
              }}
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] shrink-0" />
                  <span className="text-[16px] font-bold text-[#112D4E]">
                    يحتاج متابعة
                  </span>
                </div>
                <span className="text-[12.5px] text-[#5A6B82]">
                  تراجع طفيف في تسليم الواجبات
                </span>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FEF6E6] text-[#B45309] text-[13px] font-bold tabular-nums shrink-0">
                3 طلاب
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleCard("red")}
              className="rounded-[20px] p-5 text-right flex items-center justify-between gap-4 cursor-pointer transition-transform hover:-translate-y-0.5"
              style={{
                background: "linear-gradient(135deg, #FFF3F3 0%, #FFFFFF 100%)",
                border:
                  filter === "red"
                    ? "1.5px solid #EF4444"
                    : "1px solid #FAD0D0",
              }}
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] shrink-0" />
                  <span className="text-[16px] font-bold text-[#112D4E]">
                    تنبيه عاجل
                  </span>
                </div>
                <span className="text-[12.5px] text-[#5A6B82]">
                  غياب متكرر أو تقييم منخفض
                </span>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FEEFEF] text-[#B91C1C] text-[13px] font-bold tabular-nums shrink-0">
                2 طلاب
              </span>
            </button>
          </section>

          {/* STUDENT TRACKER TABLE */}
          <section
            aria-label="جدول متابعة الطلاب"
            className="bg-white border border-[#E8EDF4] rounded-[24px] p-6 shadow-[0_4px_20px_rgba(17,45,78,0.03)] flex flex-col gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="تصفية حسب الحالة"
                className="flex flex-wrap items-center gap-2"
              >
                {(
                  [
                    { id: "all", label: "الكل (13)" },
                    { id: "green", label: "أخضر (8)" },
                    { id: "amber", label: "أصفر (3)" },
                    { id: "red", label: "أحمر (2)" },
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
                          ? "h-9 px-4 rounded-full bg-[#112D4E] text-white text-[13px] font-semibold tabular-nums whitespace-nowrap cursor-pointer"
                          : "h-9 px-4 rounded-full bg-[#F4F6FA] text-[#5A6B82] hover:text-[#112D4E] text-[13px] font-semibold tabular-nums whitespace-nowrap cursor-pointer"
                      }
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-[280px]">
                <svg
                  aria-hidden="true"
                  className="w-4 h-4 text-[#5A6B82] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
                  placeholder="ابحث باسم الطالب..."
                  aria-label="ابحث باسم الطالب"
                  className="w-full h-11 pr-10 pl-4 rounded-[14px] bg-[#F4F6FA] border border-[#E8EDF4] text-[13.5px] text-[#112D4E] placeholder:text-[#5A6B82] focus:outline-none focus:border-[#3F72AF]"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-right min-w-[820px]">
                <thead>
                  <tr className="border-b border-[#F1F4F9]">
                    <th className="py-3 pr-2 pl-4 text-[12px] font-semibold text-[#5A6B82]">
                      الطالب والصف
                    </th>
                    <th className="py-3 px-4 text-[12px] font-semibold text-[#5A6B82]">
                      الحالة
                    </th>
                    <th className="py-3 px-4 text-[12px] font-semibold text-[#5A6B82]">
                      الحصص في الباقة
                    </th>
                    <th className="py-3 px-4 text-[12px] font-semibold text-[#5A6B82]">
                      آخر تقييم
                    </th>
                    <th className="py-3 px-4 text-[12px] font-semibold text-[#5A6B82]">
                      ملاحظة سريعة
                    </th>
                    <th className="py-3 pl-2 pr-4 text-[12px] font-semibold text-[#5A6B82] text-left">
                      إجراء
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((st) => (
                    <tr
                      key={st.id}
                      className="h-[68px] border-b border-[#F1F4F9] last:border-b-0 hover:bg-[#FAFBFD] transition-colors"
                    >
                      <td className="py-3 pr-2 pl-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-9 h-9 rounded-full text-[13px] font-bold flex items-center justify-center shrink-0 ${
                              st.status === "green"
                                ? "bg-[#EBF9F1] text-[#15803D]"
                                : st.status === "amber"
                                  ? "bg-[#FEF6E6] text-[#B45309]"
                                  : "bg-[#FEEFEF] text-[#B91C1C]"
                            }`}
                          >
                            {st.initial}
                          </span>
                          <div className="flex flex-col">
                            <span className="text-[14px] font-bold text-[#112D4E]">
                              {st.name}
                            </span>
                            <span className="text-[12px] text-[#5A6B82]">
                              {st.grade}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap ${
                            st.status === "green"
                              ? "bg-[#EBF9F1] text-[#15803D]"
                              : st.status === "amber"
                                ? "bg-[#FEF6E6] text-[#B45309]"
                                : "bg-[#FEEFEF] text-[#B91C1C]"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              st.status === "green"
                                ? "bg-[#22C55E]"
                                : st.status === "amber"
                                  ? "bg-[#F59E0B]"
                                  : "bg-[#EF4444]"
                            }`}
                          />
                          <span>{st.statusLabel}</span>
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          dir="ltr"
                          className="inline-block text-[13.5px] font-semibold text-[#112D4E] tabular-nums"
                        >
                          {st.sessions}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          dir="ltr"
                          className={`inline-block text-[13.5px] font-bold tabular-nums ${
                            st.status === "red"
                              ? "text-[#B91C1C]"
                              : "text-[#112D4E]"
                          }`}
                        >
                          {st.score}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <span className="text-[13px] text-[#5A6B82]">
                          {st.note}
                        </span>
                      </td>

                      <td className="py-3 pl-2 pr-4 text-left">
                        <button
                          type="button"
                          onClick={() =>
                            setToast(`${st.actionLabel}: ${st.name}`)
                          }
                          className={`h-8 px-3.5 rounded-full border text-[12.5px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                            st.status === "red"
                              ? "bg-[#FEEFEF] border-[#FADDDD] text-[#B91C1C] hover:bg-[#FDE2E2]"
                              : "bg-[#F4F8FD] border-[#E8EDF4] text-[#112D4E] hover:bg-[#EBF3FA]"
                          }`}
                        >
                          {st.actionLabel}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filtered.length === 0 && (
                <div className="py-10 text-center text-[14px] font-semibold text-[#5A6B82]">
                  لا توجد نتائج مطابقة لبحثك.
                </div>
              )}
            </div>
          </section>
        </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-6 z-50 bg-[#112D4E] text-white text-[13px] font-semibold px-4 py-2.5 rounded-full shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
