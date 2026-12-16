"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TeacherToolTopBar } from "@/components/teacher/tools/TeacherToolTopBar";

const RATING_OPTIONS = {
  comprehension: ["ممتاز", "جيد جداً", "يحتاج مراجعة"],
  homework: ["مكتمل ومنظم", "ناقص جزئياً", "لم يُسلَّم"],
  focus: ["متفاعل جداً", "هادئ ومركز", "شتات بسيط"],
} as const;

export function ParentReportClient() {
  const [student, setStudent] = useState("يوسف أحمد — الأول الإعدادي");
  const [comprehension, setComprehension] = useState("ممتاز");
  const [homework, setHomework] = useState("مكتمل ومنظم");
  const [focus, setFocus] = useState("متفاعل جداً");
  const [customNote, setCustomNote] = useState(
    "أجاد تطبيق أنواع الخبر في الجمل الفعلية، وننصح بمراجعة الخبر الجملة الاسمية قبل الحصة القادمة."
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const studentFirstName = student.split("—")[0].trim();
  const whatsappMessage = `السلام عليكم ولي أمر الطالب (${studentFirstName})،\nإليكم ملخص حصة اليوم عبر منصة مكان:\n• الاستيعاب: ${comprehension}\n• الواجب المنزلي: ${homework}\n• التفاعل والتركيز: ${focus}\nملاحظة المعلمة: ${customNote}\nمع خالص التمنيات بالتوفيق — أ. منى سعيد`;

  return (
    <div className="min-w-0">
      <div className="max-w-[1140px] mx-auto w-full p-6 lg:p-8 flex flex-col gap-6">
          <TeacherToolTopBar
            title="تقرير ولي الأمر للواتساب"
            defaultPinned
            rightActions={
              <Link
                href="/teacher/messages"
                className="h-[42px] px-4 rounded-full bg-white border border-[#E2E7F0] text-[#112D4E] text-[13px] font-semibold inline-flex items-center gap-2 hover:bg-[#F4F8FD] whitespace-nowrap"
              >
                <span>رسائل أولياء الأمور</span>
              </Link>
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-[44fr_56fr] gap-6 items-start">
            {/* RIGHT: 3 Quick Ratings */}
            <section className="bg-white rounded-[24px] border border-[#E8EDF4] shadow-[0_6px_24px_rgba(17,45,78,0.04)] p-6 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="report-student"
                  className="text-[14px] font-bold text-[#112D4E]"
                >
                  اختر الطالب
                </label>
                <select
                  id="report-student"
                  value={student}
                  onChange={(e) => setStudent(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-[#F4F6FA] border border-[#E8EDF4] text-[13.5px] font-semibold text-[#112D4E] focus:outline-none focus:border-[#3F72AF]"
                >
                  <option>يوسف أحمد — الأول الإعدادي</option>
                  <option>سلمى خالد — الثاني الإعدادي</option>
                  <option>عمر طارق — الثالث الإعدادي</option>
                  <option>نور محمد — الأول الإعدادي</option>
                </select>
              </div>

              {(
                [
                  {
                    label: "1. مستوى الاستيعاب",
                    value: comprehension,
                    setter: setComprehension,
                    options: RATING_OPTIONS.comprehension,
                  },
                  {
                    label: "2. حالة الواجب المنزلي",
                    value: homework,
                    setter: setHomework,
                    options: RATING_OPTIONS.homework,
                  },
                  {
                    label: "3. التفاعل والتركيز",
                    value: focus,
                    setter: setFocus,
                    options: RATING_OPTIONS.focus,
                  },
                ] as const
              ).map((group) => (
                <div key={group.label} className="flex flex-col gap-2">
                  <span className="text-[13.5px] font-bold text-[#112D4E]">
                    {group.label}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {group.options.map((opt) => {
                      const active = group.value === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => group.setter(opt)}
                          className={
                            active
                              ? "h-9 px-3.5 rounded-full bg-[#112D4E] text-white text-[12.5px] font-semibold cursor-pointer"
                              : "h-9 px-3.5 rounded-full bg-[#F4F6FA] text-[#5A6B82] hover:text-[#112D4E] text-[12.5px] font-semibold cursor-pointer"
                          }
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="report-note"
                  className="text-[13.5px] font-bold text-[#112D4E]"
                >
                  ملاحظة إضافية لولي الأمر
                </label>
                <textarea
                  id="report-note"
                  rows={3}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  className="w-full p-3.5 rounded-2xl bg-[#F4F6FA] border border-[#E8EDF4] text-[13.5px] text-[#112D4E] leading-relaxed resize-none focus:bg-white focus:border-[#3F72AF] focus:outline-none"
                />
              </div>
            </section>

            {/* LEFT: Live Ready Message & Visual Card */}
            <section className="bg-white rounded-[24px] border border-[#E8EDF4] shadow-[0_6px_24px_rgba(17,45,78,0.04)] p-6 flex flex-col gap-5">
              <div
                className="rounded-2xl p-5 flex items-center justify-between gap-4 border border-[#CBEAD9]"
                style={{
                  background:
                    "linear-gradient(135deg, #E8F7EF 0%, #F7FCF9 100%)",
                }}
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-white text-[#15803D] text-[11.5px] font-bold">
                    تقرير متابعة جاهز
                  </span>
                  <h2 className="mt-1.5 text-[18px] font-bold text-[#112D4E]">
                    {studentFirstName}
                  </h2>
                  <p className="text-[12.5px] text-[#4B607F] mt-0.5">
                    أ. منى سعيد · اللغة العربية
                  </p>
                </div>
                <div className="text-left">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#15803D] text-white text-[12px] font-bold">
                    {comprehension}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F8FAFC] border border-[#EDF1F7] p-4">
                <p className="text-[12px] font-bold text-[#5A6B82] mb-2">
                  معاينة رسالة الواتساب:
                </p>
                <pre className="whitespace-pre-wrap font-sans text-[13.5px] leading-[1.8] text-[#112D4E]">
                  {whatsappMessage}
                </pre>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard
                      ?.writeText(whatsappMessage)
                      .catch(() => {});
                    setToast("تم نسخ التقرير جاهزاً للإرسال على واتساب");
                  }}
                  className="flex-1 h-12 px-5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-[14px] font-bold cursor-pointer transition-colors"
                >
                  نسخ التقرير للواتساب
                </button>

                <Link
                  href="/teacher/messages"
                  className="h-12 px-5 rounded-full bg-[#112D4E] hover:bg-[#1A3B63] text-white text-[13.5px] font-bold inline-flex items-center justify-center transition-colors"
                >
                  إرسال في رسائل مكان ←
                </Link>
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
