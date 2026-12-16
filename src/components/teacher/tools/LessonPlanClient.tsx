"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TeacherToolTopBar } from "@/components/teacher/tools/TeacherToolTopBar";

export function LessonPlanClient() {
  const [lessonTitle, setLessonTitle] = useState(
    "أنواع الخبر في الجملة الاسمية"
  );
  const [grade, setGrade] = useState("الأول الإعدادي · المنهج المصري");
  const [duration, setDuration] = useState<45 | 60>(45);
  const [focusGoal, setFocusGoal] = useState("تأسيس وفهم القاعدة مع تطبيق عملي");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const blocks =
    duration === 45
      ? [
          {
            time: "5 دقائق",
            phase: "المقدمة والتمهيد",
            color: "#3F72AF",
            detail:
              "تشبيه الخبر بوصف لاعب أو صديق في جملة من الحياة اليومية لجذب انتباه الطالب.",
          },
          {
            time: "20 دقيقة",
            phase: "نقاط الشرح الأساسية",
            color: "#112D4E",
            detail:
              "عرض الأنواع الثلاثة (مفرد، جملة اسمية/فعلية، شبه جملة) على السبورة الذكية مع أمثلة مضبوطة بالشكل.",
          },
          {
            time: "10 دقائق",
            phase: "سؤال الفخ للتركيز",
            color: "#D97706",
            detail:
              "التفريق بين «الحديقةُ أزهارُها جميلةٌ» و«الحديقةُ جميلةُ الأزهارِ» لاكتشاف الرابط.",
          },
          {
            time: "10 دقائق",
            phase: "النشاط التطبيقي والواجب",
            color: "#15803D",
            detail:
              "تطبيق عملي من 3 جمل وتكليف الطالب بكتابة 3 أمثلة من بيئته قبل إنهاء الحصة.",
          },
        ]
      : [
          {
            time: "7 دقائق",
            phase: "المقدمة والتمهيد",
            color: "#3F72AF",
            detail:
              "مراجعة سريعة لأركان الجملة الاسمية مع سؤال تنشيطي من الحياة اليومية.",
          },
          {
            time: "25 دقيقة",
            phase: "نقاط الشرح الأساسية",
            color: "#112D4E",
            detail:
              "شرح الأنواع الثلاثة بالتفصيل ورسم خريطة ذهنية على سبورة مكان التفاعلية.",
          },
          {
            time: "13 دقيقة",
            phase: "سؤال الفخ للمتفوقين",
            color: "#D97706",
            detail:
              "تحويل الخبر من جملة فعلية إلى مفرد ثم إلى جملة اسمية مع ضبط أواخر الكلمات.",
          },
          {
            time: "15 دقيقة",
            phase: "نشاط وتقييم ختامي",
            color: "#15803D",
            detail:
              "حل كويز سريع من 5 أسئلة وتحديد نقاط القوة لإرسالها في تقرير ولي الأمر.",
          },
        ];

  return (
    <div className="min-w-0">
      <div className="max-w-[1140px] mx-auto w-full p-6 lg:p-8 flex flex-col gap-6">
          <TeacherToolTopBar
            title="مولّد خطة الحصة السريع"
            rightActions={
              <Link
                href="/teacher/tools/library"
                className="h-[42px] px-4 rounded-full bg-white border border-[#E2E7F0] text-[#112D4E] text-[13px] font-semibold inline-flex items-center gap-2 hover:bg-[#F4F8FD] whitespace-nowrap"
              >
                <span>مكتبتي المحفوظة</span>
              </Link>
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-[40fr_60fr] gap-6 items-start">
            {/* Config */}
            <section className="bg-white rounded-[24px] border border-[#E8EDF4] shadow-[0_6px_24px_rgba(17,45,78,0.04)] p-6 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="lesson-title-input"
                  className="text-[14px] font-bold text-[#112D4E]"
                >
                  عنوان الدرس
                </label>
                <input
                  id="lesson-title-input"
                  type="text"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-[#F4F6FA] border border-[#E8EDF4] text-[14px] font-semibold text-[#112D4E] focus:bg-white focus:border-[#3F72AF] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="lesson-grade"
                  className="text-[14px] font-bold text-[#112D4E]"
                >
                  الصف والمنهج
                </label>
                <select
                  id="lesson-grade"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-[#F4F6FA] border border-[#E8EDF4] text-[13.5px] font-semibold text-[#112D4E] focus:outline-none focus:border-[#3F72AF]"
                >
                  <option>الأول الإعدادي · المنهج المصري</option>
                  <option>الثاني الإعدادي · المنهج المصري</option>
                  <option>السادس الابتدائي · المنهج المصري</option>
                  <option>الأول الثانوي · المنهج المصري</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-[14px] font-bold text-[#112D4E]">
                  مدة الحصة
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {([45, 60] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDuration(m)}
                      className={
                        duration === m
                          ? "h-11 rounded-xl bg-[#EBF3FA] border-[1.5px] border-[#3F72AF] text-[#112D4E] text-[13.5px] font-bold cursor-pointer"
                          : "h-11 rounded-xl bg-[#F4F6FA] border border-transparent text-[#5A6B82] text-[13.5px] font-semibold cursor-pointer"
                      }
                    >
                      {m} دقيقة
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="focus-goal"
                  className="text-[14px] font-bold text-[#112D4E]"
                >
                  الهدف الرئيسي للحصة
                </label>
                <input
                  id="focus-goal"
                  type="text"
                  value={focusGoal}
                  onChange={(e) => setFocusGoal(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-[#F4F6FA] border border-[#E8EDF4] text-[13.5px] font-semibold text-[#112D4E] focus:bg-white focus:border-[#3F72AF] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  setToast(`تم تحديث خطة الـ ${duration} دقيقة بنجاح`)
                }
                className="w-full h-12 rounded-full bg-[#112D4E] hover:bg-[#1A3B63] text-white text-[14.5px] font-bold cursor-pointer transition-colors"
              >
                توليد خطة الحصة ←
              </button>
            </section>

            {/* Preview */}
            <section className="bg-white rounded-[24px] border border-[#E8EDF4] shadow-[0_6px_24px_rgba(17,45,78,0.04)] p-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EDF1F7]">
                <div>
                  <h2 className="text-[17px] font-bold text-[#112D4E]">
                    خطة حصة: {lessonTitle || "درس جديد"}
                  </h2>
                  <p className="text-[12.5px] text-[#5A6B82] mt-0.5 tabular-nums">
                    {grade} · {duration} دقيقة · {focusGoal}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setToast("تم حفظ الخطة في مكتبتي")}
                    className="h-9 px-4 rounded-full bg-[#F4F6FA] text-[#112D4E] text-[12.5px] font-semibold hover:bg-[#EBF3FA] cursor-pointer"
                  >
                    حفظ
                  </button>
                  <Link
                    href="/teacher/tools/whiteboard"
                    className="h-9 px-4 rounded-full bg-[#3F72AF] text-white text-[12.5px] font-bold inline-flex items-center hover:bg-[#335F96]"
                  >
                    فتح على السبورة ←
                  </Link>
                </div>
              </div>

              <div className="flex flex-col gap-3.5">
                {blocks.map((b, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#F9FAFC] border border-[#EDF1F7] p-4 flex items-start gap-4"
                  >
                    <span
                      className="px-3 py-1.5 rounded-xl text-white text-[12px] font-bold tabular-nums shrink-0"
                      style={{ backgroundColor: b.color }}
                    >
                      {b.time}
                    </span>
                    <div className="flex flex-col gap-1">
                      <h3 className="text-[14.5px] font-bold text-[#112D4E]">
                        {b.phase}
                      </h3>
                      <p className="text-[13px] text-[#5A6B82] leading-relaxed">
                        {b.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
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
