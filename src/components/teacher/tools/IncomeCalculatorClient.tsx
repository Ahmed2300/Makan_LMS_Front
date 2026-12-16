"use client";

import { useState } from "react";
import Link from "next/link";
import { TeacherToolTopBar } from "@/components/teacher/tools/TeacherToolTopBar";

const CURRENT_STUDENTS = 6;

export function IncomeCalculatorClient() {
  const [currency, setCurrency] = useState<"EGP" | "SAR">("EGP");
  const [goal, setGoal] = useState(12000);
  const [rate, setRate] = useState(150);
  const [lessonsPerStudent, setLessonsPerStudent] = useState(8);

  const unit = currency === "EGP" ? "ج.م" : "ر.س";
  const monthlyPerStudent = Math.max(1, rate * lessonsPerStudent);
  const neededStudents = Math.max(1, Math.ceil(goal / monthlyPerStudent));
  const monthlyLessons = neededStudents * lessonsPerStudent;
  const weeklyHours = Math.round((monthlyLessons / 4) * 10) / 10;
  const pack4 = rate * 4;
  const pct = Math.min(
    100,
    Math.round((CURRENT_STUDENTS / neededStudents) * 100)
  );
  const remaining = Math.max(0, neededStudents - CURRENT_STUDENTS);

  const studentsUnit =
    neededStudents === 1 ? "طالب" : neededStudents <= 10 ? "طلاب" : "طالباً";

  return (
    <div className="min-w-0 flex flex-col">
      <div className="w-full max-w-[1140px] mx-auto px-6 lg:px-8 pt-7 pb-12 flex flex-col gap-6">
          <TeacherToolTopBar title="حاسبة الدخل والهدف الشهري" />

          <div className="grid grid-cols-1 lg:grid-cols-[0.44fr_0.56fr] gap-6 items-stretch">
            {/* RIGHT COLUMN: Inputs */}
            <section
              aria-label="مدخلات حاسبة الدخل"
              className="bg-white border border-[#E8EDF4] rounded-3xl p-7 shadow-[0_4px_20px_rgba(17,45,78,0.03)] flex flex-col justify-between gap-6"
            >
              <div className="flex flex-col gap-6">
                {/* Currency Switcher */}
                <div className="flex flex-col gap-2.5">
                  <span className="text-[14px] font-bold text-[#112D4E]">
                    العملة
                  </span>
                  <div
                    role="tablist"
                    aria-label="اختيار العملة"
                    className="grid grid-cols-2 p-1 rounded-full bg-[#F4F6FA] border border-[#E8EDF4]"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={currency === "EGP"}
                      onClick={() => setCurrency("EGP")}
                      className={
                        currency === "EGP"
                          ? "h-10 px-4 rounded-full bg-white text-[#112D4E] text-[13px] font-bold shadow-[0_2px_8px_rgba(17,45,78,0.06)] whitespace-nowrap cursor-pointer"
                          : "h-10 px-4 rounded-full text-[#5A6B82] hover:text-[#112D4E] text-[13px] font-semibold whitespace-nowrap cursor-pointer"
                      }
                    >
                      جنيه مصري (ج.م)
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={currency === "SAR"}
                      onClick={() => setCurrency("SAR")}
                      className={
                        currency === "SAR"
                          ? "h-10 px-4 rounded-full bg-white text-[#112D4E] text-[13px] font-bold shadow-[0_2px_8px_rgba(17,45,78,0.06)] whitespace-nowrap cursor-pointer"
                          : "h-10 px-4 rounded-full text-[#5A6B82] hover:text-[#112D4E] text-[13px] font-semibold whitespace-nowrap cursor-pointer"
                      }
                    >
                      ريال سعودي (ر.س)
                    </button>
                  </div>
                </div>

                {/* Monthly Goal Input + Slider + Presets */}
                <div className="flex flex-col gap-3">
                  <label
                    htmlFor="goal-input"
                    className="text-[14px] font-bold text-[#112D4E]"
                  >
                    هدفك الشهري
                  </label>

                  <div className="h-[54px] px-4 rounded-2xl bg-[#F4F6FA] border border-[#E8EDF4] flex items-center justify-between gap-3">
                    <input
                      id="goal-input"
                      type="number"
                      min={1000}
                      max={50000}
                      step={500}
                      dir="ltr"
                      value={goal}
                      onChange={(e) =>
                        setGoal(
                          Math.max(
                            1000,
                            Math.min(50000, Number(e.target.value) || 1000)
                          )
                        )
                      }
                      className="w-full bg-transparent border-0 p-0 text-right text-[20px] font-bold text-[#112D4E] tabular-nums focus:outline-none"
                    />
                    <span className="text-[14px] font-semibold text-[#5A6B82] shrink-0">
                      {unit}
                    </span>
                  </div>

                  <input
                    type="range"
                    min={3000}
                    max={30000}
                    step={500}
                    value={Math.min(30000, Math.max(3000, goal))}
                    onChange={(e) => setGoal(Number(e.target.value))}
                    aria-label="شريط تحديد الهدف الشهري"
                    className="w-full accent-[#3F72AF] cursor-pointer mt-1"
                  />

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {[6000, 12000, 20000].map((preset) => {
                      const active = goal === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setGoal(preset)}
                          className={
                            active
                              ? "h-8 px-3.5 rounded-full bg-[#EBF3FA] text-[#112D4E] text-[12.5px] font-bold tabular-nums cursor-pointer"
                              : "h-8 px-3.5 rounded-full bg-[#F4F6FA] text-[#5A6B82] hover:text-[#112D4E] text-[12.5px] font-semibold tabular-nums cursor-pointer"
                          }
                        >
                          <span dir="ltr">{preset.toLocaleString("en-US")}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Lesson Rate & Lessons per Student */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="rate-input"
                      className="text-[13.5px] font-bold text-[#112D4E]"
                    >
                      سعر الحصة
                    </label>
                    <div className="h-12 px-3.5 rounded-xl bg-[#F4F6FA] border border-[#E8EDF4] flex items-center justify-between gap-2">
                      <input
                        id="rate-input"
                        type="number"
                        min={50}
                        max={1000}
                        step={10}
                        dir="ltr"
                        value={rate}
                        onChange={(e) =>
                          setRate(Math.max(50, Number(e.target.value) || 50))
                        }
                        className="w-full bg-transparent border-0 p-0 text-right text-[16px] font-bold text-[#112D4E] tabular-nums focus:outline-none"
                      />
                      <span className="text-[13px] font-semibold text-[#5A6B82] shrink-0">
                        {unit}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-[13.5px] font-bold text-[#112D4E]">
                      حصص الطالب شهرياً
                    </span>
                    <div className="h-12 px-2 rounded-xl bg-[#F4F6FA] border border-[#E8EDF4] flex items-center justify-between">
                      <button
                        type="button"
                        aria-label="تقليل عدد الحصص شهرياً"
                        onClick={() =>
                          setLessonsPerStudent((n) => Math.max(4, n - 1))
                        }
                        className="w-8 h-8 rounded-lg bg-white border border-[#E8EDF4] text-[#112D4E] font-bold flex items-center justify-center hover:bg-[#EBF3FA] cursor-pointer"
                      >
                        -
                      </button>
                      <span
                        dir="ltr"
                        className="text-[16px] font-bold text-[#112D4E] tabular-nums"
                      >
                        {lessonsPerStudent}
                      </span>
                      <button
                        type="button"
                        aria-label="زيادة عدد الحصص شهرياً"
                        onClick={() =>
                          setLessonsPerStudent((n) => Math.min(20, n + 1))
                        }
                        className="w-8 h-8 rounded-lg bg-white border border-[#E8EDF4] text-[#112D4E] font-bold flex items-center justify-center hover:bg-[#EBF3FA] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-[12px] text-[#5A6B82] pt-2 border-t border-[#F1F4F9]">
                حاسبة تخطيط شخصية لتقدير عدد الطلاب وساعات العمل الشهرية.
              </p>
            </section>

            {/* LEFT COLUMN: Luminous Result Board */}
            <section
              aria-label="نتائج الخطة الشهرية"
              className="relative overflow-hidden rounded-[28px] p-8 flex flex-col justify-between gap-6 border border-[#E3EDF7]"
              style={{
                background:
                  "linear-gradient(135deg, #DDEBFB 0%, #EDF5FE 45%, #F8FBFF 100%)",
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full border border-white/60 bg-white/25"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-14 -left-14 w-48 h-48 rounded-full border border-white/70 bg-white/30"
              />

              <div className="relative z-10 flex flex-col gap-2">
                <p className="text-[14px] font-semibold text-[#4A607A]">
                  لتحقيق هدف{" "}
                  <span
                    dir="ltr"
                    className="tabular-nums font-bold text-[#112D4E]"
                  >
                    {goal.toLocaleString("en-US")}
                  </span>{" "}
                  {unit} شهرياً تحتاج إلى
                </p>
                <div className="inline-flex items-baseline gap-2">
                  <span className="text-[44px] font-bold text-[#112D4E] leading-tight tabular-nums border-b-4 border-[#3F72AF] pb-1">
                    {neededStudents} {studentsUnit}
                  </span>
                </div>
              </div>

              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white/90 border border-white rounded-[18px] p-[18px] flex flex-col gap-1.5 shadow-[0_4px_16px_rgba(17,45,78,0.03)]">
                  <span className="text-[12.5px] font-semibold text-[#5A6B82]">
                    عدد الحصص شهرياً
                  </span>
                  <span className="text-[22px] font-bold text-[#112D4E] tabular-nums">
                    {monthlyLessons} حصة
                  </span>
                </div>

                <div className="bg-white/90 border border-white rounded-[18px] p-[18px] flex flex-col gap-1.5 shadow-[0_4px_16px_rgba(17,45,78,0.03)]">
                  <span className="text-[12.5px] font-semibold text-[#5A6B82]">
                    ساعات العمل أسبوعياً
                  </span>
                  <span className="text-[22px] font-bold text-[#112D4E] tabular-nums">
                    {weeklyHours} ساعة
                  </span>
                </div>

                <div className="bg-white/90 border border-white rounded-[18px] p-[18px] flex flex-col gap-1.5 shadow-[0_4px_16px_rgba(17,45,78,0.03)]">
                  <span className="text-[12.5px] font-semibold text-[#5A6B82]">
                    قيمة باقة 4 حصص
                  </span>
                  <span className="text-[22px] font-bold text-[#112D4E] tabular-nums">
                    <span dir="ltr">{pack4.toLocaleString("en-US")}</span>{" "}
                    {unit}
                  </span>
                </div>
              </div>

              <div className="relative z-10 bg-white/95 border border-white rounded-[18px] p-[18px] flex flex-col gap-3 shadow-[0_4px_16px_rgba(17,45,78,0.03)]">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[13.5px] font-bold text-[#112D4E] tabular-nums">
                    طلابك المسجّلون حالياً: {CURRENT_STUDENTS} طلاب
                  </span>
                  <span
                    dir="ltr"
                    className="text-[14px] font-bold text-[#2E5E99] tabular-nums"
                  >
                    {pct}%
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-[#E8EDF4] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#3F72AF] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <p className="text-[13px] text-[#5A6B82] tabular-nums">
                  {remaining === 0
                    ? "أنت بالفعل عند هدفك الشهري أو أعلى منه!"
                    : `يتبقّى ${remaining} ${
                        remaining === 1 ? "طالب جديد" : "طلاب جدد"
                      } فقط للوصول إلى هدفك الشهري.`}
                </p>
              </div>

              <div className="relative z-10 pt-1">
                <Link
                  href="/teacher/tools/marketing-studio"
                  className="w-full h-12 px-6 rounded-full bg-[#112D4E] text-white text-[14px] font-bold inline-flex items-center justify-center gap-2 hover:bg-[#193C66] transition-colors"
                >
                  <span>صمّم كارت دعوة لجذب طلاب جدد</span>
                  <span aria-hidden="true">←</span>
                </Link>
              </div>
            </section>
          </div>
        </div>
    </div>
  );
}
