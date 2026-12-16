"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TeacherToolTopBar } from "@/components/teacher/tools/TeacherToolTopBar";

const FLASHCARDS = [
  {
    q: "ما علامة الخبر المفرد؟",
    a: "كلمة واحدة ليست جملة ولا شبه جملة، ويطابق المبتدأ في النوع والعدد.",
  },
  {
    q: "ما شرط خبر الجملة الاسمية أو الفعلية؟",
    a: "أن يشتمل على ضمير رابط يعود على المبتدأ ويطابقه في النوع والعدد.",
  },
  {
    q: "ما صيغتا خبر شبه الجملة؟",
    a: "الجار والمجرور أو الظرف (زمان أو مكان) في محل رفع خبر.",
  },
];

const QUIZ_ITEMS = [
  {
    q: "«العلمُ نورٌ» — نوع الخبر في الجملة:",
    options: ["مفرد", "جملة فعلية", "شبه جملة"],
    correct: 0,
  },
  {
    q: "«العصفورُ فوقَ الغصنِ» — نوع الخبر:",
    options: ["مفرد", "جملة اسمية", "شبه جملة"],
    correct: 2,
  },
];

export function QuizGeneratorClient() {
  const [topic, setTopic] = useState("الإملاء والهمزات وأنواع الخبر");
  const [mode, setMode] = useState<"cards" | "quiz">("cards");
  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className="min-w-0">
      <div className="max-w-[1140px] mx-auto w-full p-6 lg:p-8 flex flex-col gap-6">
          <TeacherToolTopBar
            title="مولّد الكويزات والبطاقات"
            rightActions={
              <Link
                href="/teacher/tools/library"
                className="h-[42px] px-4 rounded-full bg-white border border-[#E2E7F0] text-[#112D4E] text-[13px] font-semibold inline-flex items-center gap-2 hover:bg-[#F4F8FD] whitespace-nowrap"
              >
                <span>مكتبتي المحفوظة</span>
              </Link>
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-[38fr_62fr] gap-6 items-start">
            <section className="bg-white rounded-[24px] border border-[#E8EDF4] shadow-[0_6px_24px_rgba(17,45,78,0.04)] p-6 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="quiz-topic"
                  className="text-[14px] font-bold text-[#112D4E]"
                >
                  موضوع المراجعة أو المفاهيم
                </label>
                <textarea
                  id="quiz-topic"
                  rows={4}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-[#F4F6FA] border border-[#E8EDF4] text-[13.5px] font-semibold text-[#112D4E] resize-none focus:bg-white focus:border-[#3F72AF] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-[14px] font-bold text-[#112D4E]">
                  نوع النشاط التفاعلي
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMode("cards")}
                    className={
                      mode === "cards"
                        ? "h-11 rounded-xl bg-[#EBF3FA] border-[1.5px] border-[#3F72AF] text-[#112D4E] text-[13px] font-bold cursor-pointer"
                        : "h-11 rounded-xl bg-[#F4F6FA] text-[#5A6B82] text-[13px] font-semibold cursor-pointer"
                    }
                  >
                    بطاقات مراجعة
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("quiz")}
                    className={
                      mode === "quiz"
                        ? "h-11 rounded-xl bg-[#EBF3FA] border-[1.5px] border-[#3F72AF] text-[#112D4E] text-[13px] font-bold cursor-pointer"
                        : "h-11 rounded-xl bg-[#F4F6FA] text-[#5A6B82] text-[13px] font-semibold cursor-pointer"
                    }
                  >
                    كويز أونلاين سريع
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard
                    ?.writeText("https://makanedu.com/q/rev-8419")
                    .catch(() => {});
                  setToast("تم نسخ رابط الكويز لمشاركته مع طلابك");
                }}
                className="w-full h-12 rounded-full bg-[#112D4E] hover:bg-[#1A3B63] text-white text-[14px] font-bold cursor-pointer transition-colors"
              >
                نسخ رابط المشاركة للطلاب ←
              </button>
            </section>

            <section className="bg-white rounded-[24px] border border-[#E8EDF4] shadow-[0_6px_24px_rgba(17,45,78,0.04)] p-6 flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EDF1F7]">
                <h2 className="text-[16px] font-bold text-[#112D4E]">
                  {mode === "cards"
                    ? "بطاقات المراجعة التفاعلية (اضغط لقلب البطاقة)"
                    : "معاينة الكويز السريع"}
                </h2>
                <span className="px-3 py-1 rounded-full bg-[#EBF3FA] text-[#3F72AF] text-[12px] font-bold">
                  تصحيح تلقائي
                </span>
              </div>

              {mode === "cards" ? (
                <div className="flex flex-col gap-3.5">
                  {FLASHCARDS.map((c, idx) => {
                    const flipped = flippedIdx === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFlippedIdx(flipped ? null : idx)}
                        className="w-full text-right rounded-2xl p-5 border transition-colors cursor-pointer"
                        style={{
                          background: flipped
                            ? "linear-gradient(135deg, #E8F7EF 0%, #FFFFFF 100%)"
                            : "linear-gradient(135deg, #EDF4FD 0%, #FFFFFF 100%)",
                          borderColor: flipped ? "#BCE6CD" : "#D6E5F5",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-[11.5px] font-bold text-[#3F72AF]">
                            {flipped
                              ? "الإجابة النموذجية"
                              : `بطاقة ${idx + 1} · اضغط لعرض الإجابة`}
                          </span>
                        </div>
                        <p className="text-[15px] font-bold text-[#112D4E] leading-relaxed">
                          {flipped ? c.a : c.q}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {QUIZ_ITEMS.map((item, qIdx) => (
                    <div
                      key={qIdx}
                      className="rounded-2xl bg-[#F9FAFC] border border-[#EDF1F7] p-4 flex flex-col gap-3"
                    >
                      <p className="text-[14.5px] font-bold text-[#112D4E]">
                        {qIdx + 1}. {item.q}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {item.options.map((opt, oIdx) => {
                          const picked = answers[qIdx] === oIdx;
                          const isCorrect = item.correct === oIdx;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [qIdx]: oIdx,
                                }))
                              }
                              className={`h-9 px-4 rounded-full text-[13px] font-semibold cursor-pointer border transition-colors ${
                                picked
                                  ? isCorrect
                                    ? "bg-[#EBF9F1] border-[#22C55E] text-[#15803D]"
                                    : "bg-[#FEEFEF] border-[#EF4444] text-[#B91C1C]"
                                  : "bg-white border-[#E2E8F0] text-[#112D4E] hover:bg-[#F4F8FD]"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
