"use client";

import { useEffect, useState } from "react";
import { TeacherToolTopBar } from "@/components/teacher/tools/TeacherToolTopBar";

export function GradingAssistantClient() {
  const [question, setQuestion] = useState(
    "علّل: لماذا يعد الخبر في جملة «الحديقةُ أزهارُها متفتحةٌ» خبر جملة اسمية؟"
  );
  const [studentAnswer, setStudentAnswer] = useState(
    "لأن أزهارها متفتحة تبدأ باسم وتتكون من مبتدأ ثانٍ وخبر ثانٍ وفيها ضمير الهاء يعود على الحديقة."
  );
  const [maxMarks, setMaxMarks] = useState(5);
  const [evaluated, setEvaluated] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const feedbackText =
    "إجابة ممتازة ومكتملة الأركان يا بطل! أحسنتِ تحديد المبتدأ الثاني والضمير الرابط (الهاء) العائد على المبتدأ الأول. يمكنكِ إضافة الإعراب الكامل «في محل رفع خبر» للحصول على الدرجة النهائية كاملة.";

  return (
    <div className="min-w-0">
      <div className="max-w-[1140px] mx-auto w-full p-6 lg:p-8 flex flex-col gap-6">
          <TeacherToolTopBar title="مساعد التصحيح والملاحظات" />

          <div className="grid grid-cols-1 lg:grid-cols-[44fr_56fr] gap-6 items-start">
            <section className="bg-white rounded-[24px] border border-[#E8EDF4] shadow-[0_6px_24px_rgba(17,45,78,0.04)] p-6 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="grade-question"
                  className="text-[14px] font-bold text-[#112D4E]"
                >
                  نص السؤال
                </label>
                <textarea
                  id="grade-question"
                  rows={2}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="w-full p-3.5 rounded-2xl bg-[#F4F6FA] border border-[#E8EDF4] text-[13.5px] font-semibold text-[#112D4E] resize-none focus:bg-white focus:border-[#3F72AF] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="student-answer"
                  className="text-[14px] font-bold text-[#112D4E]"
                >
                  إجابة الطالب
                </label>
                <textarea
                  id="student-answer"
                  rows={4}
                  value={studentAnswer}
                  onChange={(e) => setStudentAnswer(e.target.value)}
                  className="w-full p-3.5 rounded-2xl bg-[#F4F6FA] border border-[#E8EDF4] text-[13.5px] text-[#112D4E] leading-relaxed resize-none focus:bg-white focus:border-[#3F72AF] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-[14px] font-bold text-[#112D4E]">
                  الدرجة الكاملة للسؤال
                </span>
                <div className="h-9 px-2 rounded-full bg-[#F4F6FA] flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMaxMarks((m) => Math.max(2, m - 1))}
                    className="w-6 h-6 rounded-full hover:bg-white text-[#112D4E] font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="text-[13px] font-bold tabular-nums px-1">
                    {maxMarks} درجات
                  </span>
                  <button
                    type="button"
                    onClick={() => setMaxMarks((m) => Math.min(20, m + 1))}
                    className="w-6 h-6 rounded-full hover:bg-white text-[#112D4E] font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEvaluated(true);
                  setToast("تم تقييم الإجابة وصياغة الملاحظة التشجيعية");
                }}
                className="w-full h-12 rounded-full bg-[#112D4E] hover:bg-[#1A3B63] text-white text-[14.5px] font-bold cursor-pointer transition-colors"
              >
                تقييم الإجابة الآن ←
              </button>
            </section>

            <section className="bg-white rounded-[24px] border border-[#E8EDF4] shadow-[0_6px_24px_rgba(17,45,78,0.04)] p-6 flex flex-col gap-5">
              {evaluated && (
                <>
                  <div
                    className="rounded-2xl p-5 flex items-center justify-between gap-4 border border-[#F6D5C8]"
                    style={{
                      background:
                        "linear-gradient(135deg, #FCE7DF 0%, #FFF8F5 100%)",
                    }}
                  >
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-white text-[#C2410C] text-[11.5px] font-bold">
                        الدرجة المقترحة
                      </span>
                      <h2 className="mt-1.5 text-[28px] font-black text-[#112D4E] tabular-nums">
                        {Math.max(1, maxMarks - 0.5)} / {maxMarks}
                      </h2>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-[#112D4E] text-[#E8C86A] font-black text-[20px] flex items-center justify-center shrink-0">
                      A+
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <div className="rounded-2xl bg-[#EEF8F1] border border-[#CBEAD9] p-4">
                      <p className="text-[12.5px] font-bold text-[#15803D] mb-1">
                        نقاط القوة في الإجابة
                      </p>
                      <p className="text-[13.5px] text-[#112D4E]">
                        تحديد صحيح لوجود مبتدأ ثانٍ وخبره، مع ذكر الضمير الرابط بدقة.
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#F8FAFC] border border-[#EDF1F7] p-4">
                      <p className="text-[12.5px] font-bold text-[#3F72AF] mb-1">
                        التعليق التشجيعي المخصص للطالب
                      </p>
                      <p className="text-[13.5px] text-[#112D4E] leading-relaxed">
                        {feedbackText}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(feedbackText)
                        .catch(() => {});
                      setToast("تم نسخ التعليق التشجيعي بنجاح");
                    }}
                    className="h-11 px-5 rounded-full bg-[#3F72AF] hover:bg-[#335F96] text-white text-[13.5px] font-bold self-start cursor-pointer transition-colors"
                  >
                    نسخ الملاحظة لإرسالها للطالب
                  </button>
                </>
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
