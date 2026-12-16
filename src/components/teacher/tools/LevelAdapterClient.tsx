"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TeacherToolTopBar } from "@/components/teacher/tools/TeacherToolTopBar";

export function LevelAdapterClient() {
  const [sourceMode, setSourceMode] = useState<"text" | "upload">("text");
  const [promptText, setPromptText] = useState(
    "حدّد نوع الخبر في الجمل الآتية ثم أعربه: الطلاب يجتهدون في دروسهم، والكتاب فوق المكتب، والحديقة أزهارها متفتحة."
  );
  const [grade, setGrade] = useState("الأول الإعدادي · المنهج المصري");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="min-w-0 flex flex-col">
      <div className="w-full max-w-[1140px] mx-auto px-6 lg:px-8 pt-7 pb-24 flex flex-col gap-6">
          <TeacherToolTopBar
            title="مكيّف المستويات"
            rightActions={
              <Link
                href="/teacher/tools/library"
                className="h-11 px-5 rounded-full bg-white border border-[#E2E7F0] text-[#112D4E] hover:bg-[#EEF2F7] text-[13px] font-semibold inline-flex items-center gap-2 shadow-sm whitespace-nowrap"
              >
                <span>مكتبتي المحفوظة</span>
              </Link>
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-[0.36fr_0.64fr] gap-6 items-start">
            {/* RIGHT COLUMN: Input Card */}
            <section
              aria-label="إدخال النص أو السؤال"
              className="bg-white border border-[#E2E7F0] rounded-3xl p-7 shadow-sm flex flex-col gap-6"
            >
              <div
                role="tablist"
                aria-label="طريقة إدخال المحتوى"
                className="grid grid-cols-2 p-1 rounded-full bg-[#EEF2F7] border border-[#E2E7F0]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={sourceMode === "text"}
                  onClick={() => setSourceMode("text")}
                  className={
                    sourceMode === "text"
                      ? "h-10 px-3 rounded-full bg-white text-[#112D4E] text-[13px] font-bold shadow-sm whitespace-nowrap cursor-pointer"
                      : "h-10 px-3 rounded-full text-[#4B607F] hover:text-[#112D4E] text-[13px] font-semibold whitespace-nowrap cursor-pointer"
                  }
                >
                  لصق نص أو سؤال
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={sourceMode === "upload"}
                  onClick={() => setSourceMode("upload")}
                  className={
                    sourceMode === "upload"
                      ? "h-10 px-3 rounded-full bg-white text-[#112D4E] text-[13px] font-bold shadow-sm whitespace-nowrap cursor-pointer"
                      : "h-10 px-3 rounded-full text-[#4B607F] hover:text-[#112D4E] text-[13px] font-semibold whitespace-nowrap cursor-pointer"
                  }
                >
                  رفع صورة / PDF
                </button>
              </div>

              {sourceMode === "text" ? (
                <div className="flex flex-col gap-2.5">
                  <label
                    htmlFor="original-prompt"
                    className="text-[14px] font-semibold text-[#112D4E]"
                  >
                    النص أو السؤال الأصلي
                  </label>
                  <textarea
                    id="original-prompt"
                    rows={5}
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    className="w-full h-40 p-4 rounded-2xl bg-[#EEF2F7] border border-[#E2E7F0] text-[14px] text-[#112D4E] leading-relaxed resize-none focus:outline-none focus:border-[#3F72AF] focus:ring-2 focus:ring-[#DBE2EF]"
                  />
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  <span className="text-[14px] font-semibold text-[#112D4E]">
                    ملف الدرس أو السؤال
                  </span>
                  <label className="w-full h-40 p-4 rounded-2xl bg-[#EEF2F7] border border-dashed border-[#7A8CA3] flex flex-col items-center justify-center gap-2 text-center cursor-pointer hover:bg-[#DBE2EF]/50">
                    <span className="text-[13px] font-semibold text-[#112D4E]">
                      اسحب صورة الدرس أو ملف PDF هنا
                    </span>
                    <span className="text-[12px] text-[#4B607F]">
                      يدعم JPG و PNG و PDF حتى 10 ميجابايت
                    </span>
                    <input type="file" accept=".pdf,.png,.jpg,.jpeg" className="sr-only" />
                  </label>
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                <label
                  htmlFor="grade-select"
                  className="text-[14px] font-semibold text-[#112D4E]"
                >
                  الصف الدراسي
                </label>
                <select
                  id="grade-select"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-[#EEF2F7] border border-[#E2E7F0] text-[14px] font-semibold text-[#112D4E] focus:outline-none focus:border-[#3F72AF]"
                >
                  <option>الأول الإعدادي · المنهج المصري</option>
                  <option>السادس الابتدائي · المنهج المصري</option>
                  <option>الثاني الإعدادي · المنهج المصري</option>
                  <option>الأول الثانوي · المنهج المصري</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() =>
                  setToast("تم تحديث النسخ الثلاث حسب الصف المختار")
                }
                className="w-full h-12 px-5 rounded-xl bg-[#112D4E] hover:bg-[#3F72AF] text-white text-[14px] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>تكييف إلى 3 مستويات</span>
                <span aria-hidden="true">←</span>
              </button>
            </section>

            {/* LEFT COLUMN: 3 Differentiated Cards */}
            <section
              aria-label="النسخ المكيّفة الجاهزة"
              className="flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[16px] font-semibold text-[#112D4E] tabular-nums">
                  النسخ المكيّفة الجاهزة (3 مستويات)
                </h2>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setToast("تم حفظ الـ 3 مستويات في مكتبتي")}
                    className="h-10 px-4 rounded-full bg-white border border-[#E2E7F0] text-[#112D4E] hover:bg-[#EEF2F7] text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <span>حفظ في مكتبتي</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setToast("جارٍ تجهيز ملف PDF للنسخ الثلاث...")}
                    className="h-10 px-5 rounded-full bg-[#3F72AF] hover:bg-[#112D4E] text-white text-[13px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                  >
                    <span>تحميل الـ 3 نسخ PDF</span>
                    <span aria-hidden="true">↓</span>
                  </button>
                </div>
              </div>

              {/* Card 1: Simplified */}
              <article className="bg-white border border-[#E2E7F0] rounded-3xl shadow-sm overflow-hidden">
                <div
                  className="min-h-[52px] px-5 py-2.5 flex flex-wrap items-center justify-between gap-3"
                  style={{
                    background:
                      "linear-gradient(135deg, #D5F2E5 0%, #F4FBF8 100%)",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="px-3 py-1 rounded-full bg-white/90 text-[#15803D] text-[12px] font-bold">
                      مستوى مبسّط
                    </span>
                    <span className="text-[13px] font-semibold text-[#112D4E]">
                      للطالب الذي يحتاج دعماً
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        "l1",
                        "اختر الإجابة الصحيحة بمساعدة التلميح: «الكتاب فوق المكتب» — كلمة (فوق) تدل على مكان، إذن الخبر نوعه: (مفرد / شبه جملة)."
                      )
                    }
                    className="h-8 px-3 rounded-full bg-white/85 hover:bg-white text-[#112D4E] text-[12px] font-semibold cursor-pointer"
                  >
                    {copiedId === "l1" ? "تم النسخ" : "نسخ"}
                  </button>
                </div>
                <div className="p-5 flex flex-col gap-1.5 text-[14px] text-[#112D4E] leading-relaxed">
                  <p className="font-bold">اختر الإجابة الصحيحة بمساعدة التلميح:</p>
                  <p className="tabular-nums">
                    1. «الكتاب فوق المكتب» — كلمة (فوق) تدل على مكان، إذن الخبر نوعه: (مفرد / شبه جملة).
                  </p>
                </div>
              </article>

              {/* Card 2: Standard */}
              <article className="bg-white border border-[#E2E7F0] rounded-3xl shadow-sm overflow-hidden">
                <div
                  className="min-h-[52px] px-5 py-2.5 flex flex-wrap items-center justify-between gap-3"
                  style={{
                    background:
                      "linear-gradient(135deg, #D5E8FA 0%, #F5F9FE 100%)",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="px-3 py-1 rounded-full bg-white/90 text-[#2B5B94] text-[12px] font-bold">
                      مستوى قياسي
                    </span>
                    <span className="text-[13px] font-semibold text-[#112D4E]">
                      للمستوى المتوسط
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        "l2",
                        "استخرج الخبر وبيّن نوعه في كل جملة: 1. الطلاب يجتهدون في دروسهم. 2. الحديقة أزهارها متفتحة."
                      )
                    }
                    className="h-8 px-3 rounded-full bg-white/85 hover:bg-white text-[#112D4E] text-[12px] font-semibold cursor-pointer"
                  >
                    {copiedId === "l2" ? "تم النسخ" : "نسخ"}
                  </button>
                </div>
                <div className="p-5 flex flex-col gap-1.5 text-[14px] text-[#112D4E] leading-relaxed">
                  <p className="font-bold">استخرج الخبر وبيّن نوعه في كل جملة:</p>
                  <p className="tabular-nums">
                    1. الطلاب يجتهدون في دروسهم. &nbsp;&nbsp; 2. الحديقة أزهارها متفتحة.
                  </p>
                </div>
              </article>

              {/* Card 3: Advanced */}
              <article className="bg-white border border-[#E2E7F0] rounded-3xl shadow-sm overflow-hidden">
                <div
                  className="min-h-[52px] px-5 py-2.5 flex flex-wrap items-center justify-between gap-3"
                  style={{
                    background:
                      "linear-gradient(135deg, #FCE5CE 0%, #FFF9F2 100%)",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="px-3 py-1 rounded-full bg-white/90 text-[#B45309] text-[12px] font-bold">
                      تفكير عليا
                    </span>
                    <span className="text-[13px] font-semibold text-[#112D4E]">
                      للمتفوّقين
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        "l3",
                        "حوّل الخبر الجملة الفعلية في «الطلاب يجتهدون» إلى خبر مفرد مرة، وخبر جملة اسمية مرة أخرى، مع ضبط الجملة بالشكل."
                      )
                    }
                    className="h-8 px-3 rounded-full bg-white/85 hover:bg-white text-[#112D4E] text-[12px] font-semibold cursor-pointer"
                  >
                    {copiedId === "l3" ? "تم النسخ" : "نسخ"}
                  </button>
                </div>
                <div className="p-5 flex flex-col gap-1.5 text-[14px] text-[#112D4E] leading-relaxed">
                  <p className="font-bold">سؤال تحدٍّ وإبداع لغوي:</p>
                  <p>
                    حوّل الخبر الجملة الفعلية في «الطلاب يجتهدون» إلى خبر مفرد مرة، وخبر جملة اسمية مرة أخرى، مع ضبط الجملة بالشكل.
                  </p>
                </div>
              </article>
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
