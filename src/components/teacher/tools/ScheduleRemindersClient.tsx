"use client";

import { useEffect, useState } from "react";
import { TeacherToolTopBar } from "@/components/teacher/tools/TeacherToolTopBar";

interface AgendaSlot {
  id: string;
  student: string;
  time: string;
  details: string;
  parent: string;
  badgeText: string;
  badgeStyle: "sky" | "green" | "amber" | "button";
  message: string;
}

const DAYS = [
  { name: "السبت", num: "12", full: "السبت، 12 ديسمبر 2026" },
  { name: "الأحد", num: "13", full: "الأحد، 13 ديسمبر 2026" },
  { name: "الإثنين", num: "14", full: "الإثنين، 14 ديسمبر 2026" },
  { name: "الثلاثاء", num: "15", full: "الثلاثاء، 15 ديسمبر 2026" },
  { name: "الأربعاء", num: "16", full: "الأربعاء، 16 ديسمبر 2026" },
  { name: "الخميس", num: "17", full: "الخميس، 17 ديسمبر 2026" },
  { name: "الجمعة", num: "18", full: "الجمعة، 18 ديسمبر 2026" },
];

const AGENDA_SLOTS: AgendaSlot[] = [
  {
    id: "l1",
    student: "يوسف أحمد",
    time: "4:00 م",
    details: "الأول الإعدادي · حصة 3 من 4",
    parent: "ولي الأمر: م. أحمد سعيد · المنهج المصري",
    badgeText: "تبدأ خلال 45 دقيقة",
    badgeStyle: "sky",
    message:
      "السلام عليكم أ. أحمد، تذكير لطيف بموعد حصة اللغة العربية ليوسف اليوم الساعة 4:00 مساءً. بانتظاره بكل سرور.",
  },
  {
    id: "l2",
    student: "سلمى خالد",
    time: "5:30 م",
    details: "الثاني الإعدادي · حصة 2 من 4",
    parent: "ولي الأمر: أ. خالد محمود · المنهج المصري",
    badgeText: "تم إرسال التذكير ✓",
    badgeStyle: "green",
    message:
      "السلام عليكم أ. خالد، تذكير لطيف بموعد حصة اللغة العربية لسلمى اليوم الساعة 5:30 مساءً. بانتظارها بكل سرور.",
  },
  {
    id: "l3",
    student: "عمر طارق",
    time: "7:00 م",
    details: "السادس الابتدائي · حصة 4 من 4",
    parent: "ولي الأمر: د. طارق حسن · المنهج المصري",
    badgeText: "الحصة الأخيرة في الباقة",
    badgeStyle: "amber",
    message:
      "السلام عليكم د. طارق، تذكير بموعد حصة اللغة العربية لعمر اليوم الساعة 7:00 مساءً (الحصة الرابعة في الباقة).",
  },
  {
    id: "l4",
    student: "نور محمد",
    time: "8:30 م",
    details: "الأول الثانوي · حصة 1 من 4",
    parent: "ولي الأمر: أ. محمد إبراهيم · المنهج المصري",
    badgeText: "تذكير سريع",
    badgeStyle: "button",
    message:
      "السلام عليكم أ. محمد، تذكير لطيف بموعد حصة اللغة العربية لنور اليوم الساعة 8:30 مساءً. بانتظارها بكل سرور.",
  },
];

export function ScheduleRemindersClient() {
  const [selectedDay, setSelectedDay] = useState("16");
  const [viewMode, setViewMode] = useState<"day" | "week">("day");
  const [selectedLessonId, setSelectedLessonId] = useState("l1");
  const [reminderMessage, setReminderMessage] = useState(
    AGENDA_SLOTS[0].message
  );
  const [timing, setTiming] = useState("قبل ساعة");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const activeDay = DAYS.find((d) => d.num === selectedDay) ?? DAYS[4];
  const activeLesson =
    AGENDA_SLOTS.find((s) => s.id === selectedLessonId) ?? AGENDA_SLOTS[0];

  const handleSelectLesson = (slot: AgendaSlot) => {
    setSelectedLessonId(slot.id);
    setReminderMessage(slot.message);
  };

  return (
    <div className="min-w-0 flex flex-col">
      <div className="w-full max-w-[1140px] mx-auto px-6 lg:px-8 pt-7 pb-24 flex flex-col gap-6">
          <TeacherToolTopBar
            title="منظّم المواعيد والتذكير"
            rightActions={
              <button
                type="button"
                onClick={() =>
                  setToast("إضافة موعد جديد في جدول الحصص")
                }
                className="h-11 px-5 rounded-full bg-[#112D4E] text-white text-[13.5px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#193C66] whitespace-nowrap cursor-pointer"
              >
                <span aria-hidden="true">+</span>
                <span>إضافة موعد</span>
              </button>
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-[1.63fr_1fr] gap-6 items-start">
            {/* RIGHT COLUMN: Weekly Agenda */}
            <section
              aria-label="جدول الحصص الأسبوعي"
              className="bg-white border border-[#E8EDF4] rounded-3xl p-6 lg:p-7 shadow-[0_4px_20px_rgba(17,45,78,0.03)] flex flex-col gap-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-[16px] font-bold text-[#112D4E]">
                  {activeDay.full}
                </h2>

                <div
                  role="tablist"
                  aria-label="عرض الجدول"
                  className="inline-flex items-center p-1 rounded-full bg-[#F4F6FA] border border-[#E8EDF4]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === "day"}
                    onClick={() => setViewMode("day")}
                    className={
                      viewMode === "day"
                        ? "h-8 px-4 rounded-full bg-white text-[#112D4E] text-[13px] font-bold shadow-sm cursor-pointer"
                        : "h-8 px-4 rounded-full text-[#5A6B82] hover:text-[#112D4E] text-[13px] font-semibold cursor-pointer"
                    }
                  >
                    اليوم
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === "week"}
                    onClick={() => setViewMode("week")}
                    className={
                      viewMode === "week"
                        ? "h-8 px-4 rounded-full bg-white text-[#112D4E] text-[13px] font-bold shadow-sm cursor-pointer"
                        : "h-8 px-4 rounded-full text-[#5A6B82] hover:text-[#112D4E] text-[13px] font-semibold cursor-pointer"
                    }
                  >
                    الأسبوع
                  </button>
                </div>
              </div>

              {/* 7-Day Horizontal Strip */}
              <div className="grid grid-cols-7 gap-2 sm:gap-2.5">
                {DAYS.map((d) => {
                  const active = d.num === selectedDay;
                  return (
                    <button
                      key={d.num}
                      type="button"
                      onClick={() => setSelectedDay(d.num)}
                      aria-current={active ? "date" : undefined}
                      className={
                        active
                          ? "h-16 rounded-2xl bg-[#112D4E] text-white flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                          : "h-16 rounded-2xl bg-[#F6F8FB] hover:bg-[#EBF3FA] text-[#112D4E] flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                      }
                    >
                      <span
                        className={`text-[11.5px] font-semibold ${
                          active ? "text-[#DBE2EF]" : "text-[#5A6B82]"
                        }`}
                      >
                        {d.name}
                      </span>
                      <span
                        dir="ltr"
                        className="text-[15px] font-bold tabular-nums"
                      >
                        {d.num}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Lesson Agenda List */}
              <div className="flex flex-col gap-3">
                {AGENDA_SLOTS.map((slot) => {
                  const isActive = slot.id === selectedLessonId;
                  return (
                    <article
                      key={slot.id}
                      onClick={() => handleSelectLesson(slot)}
                      className={`rounded-[18px] p-[18px] flex flex-wrap items-center justify-between gap-4 cursor-pointer transition-colors ${
                        isActive
                          ? "bg-[#F6FAFF] border-[1.5px] border-[#3F72AF]"
                          : "bg-white border border-[#EDF1F7] hover:border-[#D4E3F5]"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`inline-flex items-center justify-center px-3 h-9 rounded-xl text-[13px] font-bold tabular-nums shrink-0 ${
                            isActive
                              ? "bg-white border border-[#D4E3F5] text-[#112D4E]"
                              : "bg-[#F4F6FA] text-[#112D4E]"
                          }`}
                        >
                          {slot.time}
                        </span>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="text-[15px] font-bold text-[#112D4E]">
                            {slot.student}
                          </span>
                          <span className="text-[12.5px] text-[#5A6B82] tabular-nums">
                            {slot.details}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        {slot.badgeStyle === "sky" && (
                          <>
                            <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#EBF3FA] text-[#2E5E99] text-[12px] font-semibold tabular-nums whitespace-nowrap">
                              {slot.badgeText}
                            </span>
                            <button
                              type="button"
                              aria-label={`إرسال تذكير واتساب لولي أمر ${slot.student}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setToast(
                                  `تم إرسال تذكير واتساب سريع لولي أمر ${slot.student}`
                                );
                              }}
                              className="w-9 h-9 rounded-full bg-white border border-[#E8EDF4] flex items-center justify-center text-[#15803D] hover:bg-[#EBF9F1] shrink-0 cursor-pointer"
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
                                <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                              </svg>
                            </button>
                          </>
                        )}
                        {slot.badgeStyle === "green" && (
                          <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#EBF9F1] text-[#15803D] text-[12px] font-semibold whitespace-nowrap">
                            {slot.badgeText}
                          </span>
                        )}
                        {slot.badgeStyle === "amber" && (
                          <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#FEF6E6] text-[#B45309] text-[12px] font-semibold whitespace-nowrap">
                            {slot.badgeText}
                          </span>
                        )}
                        {slot.badgeStyle === "button" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setToast(
                                `تم إرسال تذكير واتساب سريع لولي أمر ${slot.student}`
                              );
                            }}
                            className="h-8 px-3.5 rounded-full bg-white border border-[#E8EDF4] text-[#112D4E] text-[12.5px] font-semibold hover:bg-[#F4F8FD] whitespace-nowrap cursor-pointer"
                          >
                            {slot.badgeText}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* LEFT COLUMN: 1-Tap Parent Reminder Studio */}
            <aside
              aria-label="استوديو تذكير ولي الأمر"
              className="lg:sticky lg:top-6 bg-white border border-[#E8EDF4] rounded-3xl p-6 shadow-[0_4px_20px_rgba(17,45,78,0.03)] flex flex-col gap-4"
            >
              <div
                className="rounded-[18px] p-5 flex flex-col gap-1"
                style={{
                  background:
                    "linear-gradient(135deg, #DBEAF9 0%, #F5F9FE 100%)",
                }}
              >
                <span className="text-[12px] font-semibold text-[#2E5E99]">
                  الحصة القادمة
                </span>
                <h3 className="text-[18px] font-bold text-[#112D4E] leading-snug tabular-nums">
                  {activeLesson.student} · {activeLesson.time}
                </h3>
                <p className="text-[13px] text-[#4B607F]">
                  {activeLesson.parent}
                </p>
              </div>

              <div className="bg-[#F8FAFC] border border-[#EDF1F7] rounded-2xl p-4 flex flex-col gap-2">
                <label
                  htmlFor="reminder-message"
                  className="text-[13px] font-semibold text-[#112D4E]"
                >
                  رسالة التذكير الجاهزة
                </label>
                <textarea
                  id="reminder-message"
                  rows={4}
                  value={reminderMessage}
                  onChange={(e) => setReminderMessage(e.target.value)}
                  className="w-full bg-transparent border-0 p-0 text-[14px] text-[#112D4E] leading-[1.7] resize-none focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {["قبل ساعة", "قبل 3 ساعات", "صباح اليوم"].map((t) => {
                  const active = timing === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTiming(t)}
                      className={
                        active
                          ? "h-8 px-3.5 rounded-full bg-[#EBF3FA] text-[#112D4E] text-[12.5px] font-bold whitespace-nowrap cursor-pointer"
                          : "h-8 px-3.5 rounded-full bg-[#F4F6FA] text-[#5A6B82] hover:text-[#112D4E] text-[12.5px] font-semibold whitespace-nowrap cursor-pointer"
                      }
                    >
                      {t}
                    </button>
                  );
                })}
              </div>

              <div className="pt-1 flex flex-col items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setToast("تم فتح واتساب لإرسال التذكير لولي الأمر")
                  }
                  className="w-full h-12 rounded-full bg-[#15803D] text-white text-[14px] font-bold inline-flex items-center justify-center gap-2 hover:bg-[#166534] cursor-pointer"
                >
                  <span>إرسال تذكير عبر واتساب</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard
                      ?.writeText(reminderMessage)
                      .catch(() => {});
                    setToast("تم نسخ نص رسالة التذكير");
                  }}
                  className="py-1.5 px-3 text-[13px] font-semibold text-[#5A6B82] hover:text-[#112D4E] cursor-pointer"
                >
                  نسخ الرسالة فقط
                </button>
              </div>
            </aside>
          </div>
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
