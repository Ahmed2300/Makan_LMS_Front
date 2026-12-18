"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TeacherToolTopBar } from "@/components/teacher/tools/TeacherToolTopBar";
import { getMyTeacherProfile } from "@/lib/api/teachers";
import type { TeacherProfile } from "@/lib/api/types";

export function ExamBuilderClient() {
  const [sourceMode, setSourceMode] = useState<"upload" | "topic">("upload");
  const [topicText, setTopicText] = useState("أنواع الخبر في الجملة الاسمية");
  const [fileName, setFileName] = useState("صفحة_42_أنواع_الخبر.jpg");
  const [curriculum, setCurriculum] = useState("المنهج المصري");
  const [grade, setGrade] = useState("الأول الإعدادي");
  const [questionCount, setQuestionCount] = useState(10);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([
    "mcq",
    "truefalse",
  ]);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [difficulty, setDifficulty] = useState<"سهل" | "متوسط" | "متقدم">(
    "متوسط"
  );
  const [languageStyle, setLanguageStyle] = useState<
    "فصحى مبسطة" | "لهجة مصرية"
  >("فصحى مبسطة");
  const [includeAnswerSheet, setIncludeAnswerSheet] = useState(true);
  const [includeHeaderInfo, setIncludeHeaderInfo] = useState(true);
  const [previewTab, setPreviewTab] = useState<"exam" | "answers">("exam");
  const [toast, setToast] = useState<string | null>(null);
  const [profile, setProfile] = useState<TeacherProfile | null>(null);

  useEffect(() => {
    let active = true;
    getMyTeacherProfile()
      .then((p) => {
        if (active) setProfile(p);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const teacherName = profile?.name?.trim() || "اسم المدرس";
  const teacherSubject =
    profile?.subjects?.map((s) => s.name_ar).filter(Boolean).join("، ") ||
    profile?.specialty ||
    "المادة الدراسية";
  const teacherContact = profile?.phone_e164 || profile?.teacher_code || "";

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const toggleType = (id: string) => {
    setSelectedTypes((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id]
    );
  };

  const activeTitle =
    sourceMode === "topic" && topicText.trim()
      ? topicText.trim()
      : "أنواع الخبر في الجملة الاسمية";

  return (
    <div className="min-w-0">
      <div className="max-w-[1160px] mx-auto w-full p-6 lg:p-8 flex flex-col gap-6">
          <TeacherToolTopBar
            title="مولّد الامتحانات وأوراق العمل"
            defaultPinned
            rightActions={
              <Link
                href="/teacher/tools/library"
                className="h-[42px] px-4 rounded-full bg-white border border-[#E2E7F0] text-[#112D4E] text-[13px] font-semibold inline-flex items-center gap-2 hover:bg-[#F4F8FD] transition-colors whitespace-nowrap"
              >
                <svg
                  className="w-4 h-4 text-[#3F72AF]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
                </svg>
                <span>مكتبتي المحفوظة</span>
              </Link>
            }
          />

          {/* 2-COLUMN ASYMMETRIC SPLIT (40% Config / 60% Preview) */}
          <div className="grid grid-cols-1 lg:grid-cols-[40fr_60fr] gap-6 items-start">
            {/* RIGHT COLUMN: Configuration Card */}
            <section
              aria-label="إعدادات الامتحان"
              className="bg-white rounded-[24px] border border-[#E8EDF4] shadow-[0_6px_24px_rgba(17,45,78,0.04)] p-6 flex flex-col gap-6"
            >
              {/* 1. Source Switcher */}
              <div className="flex flex-col gap-3">
                <label className="text-[14px] font-bold text-[#112D4E]">
                  مصدر المحتوى
                </label>

                <div
                  className="bg-[#F4F6FA] p-1 rounded-xl h-[42px] grid grid-cols-2 gap-1"
                  role="tablist"
                  aria-label="طريقة إدخال المحتوى"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={sourceMode === "upload"}
                    onClick={() => setSourceMode("upload")}
                    className={
                      sourceMode === "upload"
                        ? "rounded-lg bg-white text-[#112D4E] text-[12.5px] font-bold shadow-[0_1px_3px_rgba(17,45,78,0.08)] cursor-pointer transition-colors"
                        : "rounded-lg text-[#5A6B82] text-[12.5px] font-semibold hover:text-[#112D4E] cursor-pointer transition-colors"
                    }
                  >
                    رفع صورة أو PDF
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={sourceMode === "topic"}
                    onClick={() => setSourceMode("topic")}
                    className={
                      sourceMode === "topic"
                        ? "rounded-lg bg-white text-[#112D4E] text-[12.5px] font-bold shadow-[0_1px_3px_rgba(17,45,78,0.08)] cursor-pointer transition-colors"
                        : "rounded-lg text-[#5A6B82] text-[12.5px] font-semibold hover:text-[#112D4E] cursor-pointer transition-colors"
                    }
                  >
                    اسم الدرس
                  </button>
                </div>

                {sourceMode === "upload" ? (
                  <div className="rounded-2xl bg-[#F7FAFD] border-[1.5px] border-dashed border-[#BDD2EA] p-3.5">
                    {fileName ? (
                      <div className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2.5 border border-[#E8EDF4]">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-[#EAF7F0] text-[#1E8E5A] flex items-center justify-center shrink-0">
                            <svg
                              className="w-3.5 h-3.5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2.2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </span>
                          <span className="text-[13px] font-semibold text-[#112D4E] truncate">
                            {fileName}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            dir="ltr"
                            className="text-[11.5px] font-semibold text-[#5A6B82] tabular-nums"
                          >
                            1.2 MB
                          </span>
                          <button
                            type="button"
                            title="إزالة الملف"
                            aria-label="إزالة الملف"
                            onClick={() => setFileName("")}
                            className="w-6 h-6 rounded-full flex items-center justify-center text-[#5A6B82] hover:text-[#112D4E] hover:bg-[#F4F6FA] cursor-pointer"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={1.75}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M18 6 6 18" />
                              <path d="m6 6 12 12" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center py-4 text-center cursor-pointer">
                        <span className="text-[13px] font-bold text-[#3F72AF]">
                          اختر صورة صفحة الكتاب أو ملف PDF
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="sr-only"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) setFileName(f.name);
                          }}
                        />
                      </label>
                    )}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={topicText}
                    onChange={(e) => setTopicText(e.target.value)}
                    placeholder="اكتب اسم الدرس أو الوحدة..."
                    className="w-full h-12 px-4 rounded-xl bg-[#F4F6FA] border border-transparent focus:bg-white focus:border-[#3F72AF] focus:outline-none text-[13.5px] font-semibold text-[#112D4E] placeholder-[#5A6B82]"
                  />
                )}
              </div>

              {/* 2. Curriculum & Grade */}
              <div className="flex flex-col gap-3">
                <span className="text-[14px] font-bold text-[#112D4E]">
                  المنهج والصف
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div className="h-[46px] rounded-[14px] bg-[#F4F6FA] border border-[#E8EDF4] relative flex items-center px-3.5">
                    <select
                      aria-label="المنهج"
                      value={curriculum}
                      onChange={(e) => setCurriculum(e.target.value)}
                      className="w-full bg-transparent border-0 p-0 pl-5 text-[13px] font-semibold text-[#112D4E] focus:outline-none appearance-none cursor-pointer"
                    >
                      <option>المنهج المصري</option>
                      <option>المنهج السعودي</option>
                      <option>المنهج الإماراتي</option>
                    </select>
                    <svg
                      className="w-4 h-4 text-[#5A6B82] pointer-events-none absolute left-3"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </div>

                  <div className="h-[46px] rounded-[14px] bg-[#F4F6FA] border border-[#E8EDF4] relative flex items-center px-3.5">
                    <select
                      aria-label="الصف الدراسي"
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      className="w-full bg-transparent border-0 p-0 pl-5 text-[13px] font-semibold text-[#112D4E] focus:outline-none appearance-none cursor-pointer"
                    >
                      <option>الأول الإعدادي</option>
                      <option>الثاني الإعدادي</option>
                      <option>الثالث الإعدادي</option>
                    </select>
                    <svg
                      className="w-4 h-4 text-[#5A6B82] pointer-events-none absolute left-3"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* 3. Question Types & Count */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[14px] font-bold text-[#112D4E]">
                    نوع الأسئلة والعدد
                  </label>
                  <div className="h-9 px-1.5 rounded-full bg-[#F4F6FA] flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label="إنقاص عدد الأسئلة"
                      onClick={() =>
                        setQuestionCount((c) => Math.max(5, c - 1))
                      }
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[#5A6B82] hover:bg-white hover:text-[#112D4E] cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-1 text-[12.5px] font-bold text-[#112D4E] tabular-nums whitespace-nowrap">
                      {questionCount} أسئلة
                    </span>
                    <button
                      type="button"
                      aria-label="زيادة عدد الأسئلة"
                      onClick={() =>
                        setQuestionCount((c) => Math.min(30, c + 1))
                      }
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[#5A6B82] hover:bg-white hover:text-[#112D4E] cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: "mcq", label: "اختيار من متعدد" },
                      { id: "truefalse", label: "صح أم خطأ" },
                      { id: "essay", label: "مقالي" },
                    ] as const
                  ).map((item) => {
                    const active = selectedTypes.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleType(item.id)}
                        className={
                          active
                            ? "h-9 px-3.5 rounded-full bg-[#112D4E] text-white text-[12.5px] font-semibold cursor-pointer transition-colors"
                            : "h-9 px-3.5 rounded-full bg-[#F4F6FA] text-[#5A6B82] hover:text-[#112D4E] text-[12.5px] font-semibold cursor-pointer transition-colors"
                        }
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Advanced Accordion + CTA */}
              <div className="pt-4 border-t border-[#EDF1F7] flex flex-col gap-4">
                <button
                  type="button"
                  aria-expanded={advancedOpen}
                  onClick={() => setAdvancedOpen((v) => !v)}
                  className="w-full flex items-center justify-between py-1 text-[13px] font-semibold text-[#5A6B82] hover:text-[#112D4E] cursor-pointer transition-colors"
                >
                  <span>إعدادات إضافية (الصعوبة، اللغة، الترويسة)</span>
                  <span>{advancedOpen ? "▴" : "▾"}</span>
                </button>

                {advancedOpen && (
                  <div className="pt-1 pb-2 flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-bold text-[#112D4E]">
                        مستوى الصعوبة
                      </span>
                      <div className="flex items-center gap-1">
                        {(["سهل", "متوسط", "متقدم"] as const).map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setDifficulty(d)}
                            className={
                              difficulty === d
                                ? "h-8 px-3 rounded-full bg-[#EBF3FA] text-[#112D4E] text-[12px] font-bold cursor-pointer"
                                : "h-8 px-2.5 rounded-full bg-[#F4F6FA] text-[#5A6B82] text-[12px] font-semibold cursor-pointer"
                            }
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-bold text-[#112D4E]">
                        لغة الصياغة
                      </span>
                      <div className="flex items-center gap-1">
                        {(["فصحى مبسطة", "لهجة مصرية"] as const).map((l) => (
                          <button
                            key={l}
                            type="button"
                            onClick={() => setLanguageStyle(l)}
                            className={
                              languageStyle === l
                                ? "h-8 px-3 rounded-full bg-[#EBF3FA] text-[#112D4E] text-[12px] font-bold cursor-pointer"
                                : "h-8 px-3 rounded-full bg-[#F4F6FA] text-[#5A6B82] text-[12px] font-semibold cursor-pointer"
                            }
                          >
                            {l}
                          </button>
                        ))}
                      </div>
                    </div>

                    <label className="flex items-center justify-between gap-3 cursor-pointer">
                      <span className="text-[12.5px] font-semibold text-[#112D4E]">
                        تضمين نموذج الإجابة في صفحة منفصلة
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={includeAnswerSheet}
                        onClick={() => setIncludeAnswerSheet((v) => !v)}
                        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                          includeAnswerSheet ? "bg-[#3F72AF]" : "bg-[#CBD5E1]"
                        }`}
                      >
                        <span
                          className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform"
                          style={{
                            transform: includeAnswerSheet
                              ? "translateX(0)"
                              : "translateX(20px)",
                          }}
                        />
                      </button>
                    </label>

                    <label className="flex items-center justify-between gap-3 cursor-pointer">
                      <span className="text-[12.5px] font-semibold text-[#112D4E]">
                        إضافة اسمي ورقم تواصلي أعلى الورقة
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={includeHeaderInfo}
                        onClick={() => setIncludeHeaderInfo((v) => !v)}
                        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                          includeHeaderInfo ? "bg-[#3F72AF]" : "bg-[#CBD5E1]"
                        }`}
                      >
                        <span
                          className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform"
                          style={{
                            transform: includeHeaderInfo
                              ? "translateX(0)"
                              : "translateX(20px)",
                          }}
                        />
                      </button>
                    </label>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setToast(
                      `تم توليد امتحان ${questionCount} أسئلة (${difficulty}) بنجاح`
                    )
                  }
                  className="w-full h-12 rounded-full bg-[#112D4E] hover:bg-[#1A3B63] text-white text-[15px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <svg
                    className="w-4 h-4 text-[#E8C86A]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                  </svg>
                  <span>إنشاء الامتحان الآن ←</span>
                </button>
              </div>
            </section>

            {/* LEFT COLUMN: A4 Preview */}
            <section
              aria-label="معاينة ورقة الامتحان"
              className="bg-white rounded-[24px] border border-[#E8EDF4] shadow-[0_6px_24px_rgba(17,45,78,0.04)] overflow-hidden flex flex-col"
            >
              <div className="h-[60px] bg-[#FAFBFD] border-b border-[#EDF1F7] px-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 shrink-0" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={previewTab === "exam"}
                    onClick={() => setPreviewTab("exam")}
                    className={
                      previewTab === "exam"
                        ? "h-9 px-4 rounded-full bg-[#EBF3FA] text-[#112D4E] text-[13px] font-bold cursor-pointer"
                        : "h-9 px-4 rounded-full text-[#5A6B82] hover:text-[#112D4E] text-[13px] font-semibold cursor-pointer"
                    }
                  >
                    ورقة الامتحان
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={previewTab === "answers"}
                    onClick={() => setPreviewTab("answers")}
                    className={
                      previewTab === "answers"
                        ? "h-9 px-4 rounded-full bg-[#EBF3FA] text-[#112D4E] text-[13px] font-bold cursor-pointer"
                        : "h-9 px-4 rounded-full text-[#5A6B82] hover:text-[#112D4E] text-[13px] font-semibold cursor-pointer"
                    }
                  >
                    نموذج الإجابة
                  </button>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setToast("تم حفظ ورقة الامتحان في «مكتبتي والمفضلة»")
                    }
                    className="h-9 px-4 rounded-full bg-white border border-[#E2E7F0] text-[#112D4E] text-[12.5px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#F4F8FD] cursor-pointer"
                  >
                    <span>حفظ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setToast("جارٍ تصدير ملف PDF للطباعة...")}
                    className="h-9 px-4 rounded-full bg-[#3F72AF] hover:bg-[#335F96] text-white text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>تحميل PDF ←</span>
                  </button>
                </div>
              </div>

              <div className="bg-[#F4F6FA] p-6">
                {previewTab === "exam" ? (
                  <article className="bg-white border border-[#E8EDF4] rounded-2xl shadow-[0_10px_28px_rgba(17,45,78,0.06)] p-8 sm:p-10 min-h-[580px] flex flex-col justify-between gap-8">
                    <div className="flex flex-col gap-7">
                      {includeHeaderInfo && (
                        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E8EDF4]">
                          <div className="flex flex-col gap-1">
                            <h2 className="text-[17px] font-bold text-[#112D4E]">
                              {teacherName}
                            </h2>
                            <p className="text-[12.5px] font-semibold text-[#5A6B82]">
                              {teacherSubject} · {grade} · {curriculum}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            {teacherContact && (
                              <>
                                <span
                                  dir="ltr"
                                  className="text-[12.5px] font-semibold text-[#5A6B82] tabular-nums"
                                >
                                  {teacherContact}
                                </span>
                                <span className="w-px h-4 bg-[#E8EDF4]" aria-hidden="true" />
                              </>
                            )}
                            <img
                              src="/images/makan-logo.png"
                              alt="مكان"
                              className="h-5 w-auto object-contain opacity-70"
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col gap-3.5">
                        <h3 className="text-[19px] font-bold text-[#112D4E] text-center">
                          اختبار قصير — {activeTitle}
                        </h3>
                        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#F9FBFD] border border-[#EDF1F7] text-[12.5px] font-semibold text-[#5A6B82]">
                          <span>اسم الطالب: __________________</span>
                          <span className="tabular-nums">الزمن: 20 دقيقة</span>
                          <span className="tabular-nums">
                            الدرجة: {questionCount} درجات
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3.5 pt-1">
                        <h4 className="text-[15px] font-bold text-[#112D4E]">
                          السؤال الأول: اختر الإجابة الصحيحة مما بين القوسين:
                        </h4>
                        <div className="flex flex-col gap-3 pr-2">
                          <p className="text-[14.5px] font-semibold text-[#112D4E] leading-relaxed tabular-nums">
                            1. في جملة «الطلابُ يجتهدون في دروسهم»، نوع الخبر هو:
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pr-4 text-[13.5px] font-medium text-[#5A6B82]">
                            <span>أ) مفرد</span>
                            <span>ب) جملة فعلية</span>
                            <span>ج) جملة اسمية</span>
                            <span>د) شبه جملة</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3.5 pt-1">
                        <h4 className="text-[15px] font-bold text-[#112D4E]">
                          السؤال الثاني: ضع علامة (✓) أمام العبارة الصحيحة وعلامة (✕) أمام العبارة الخطأ:
                        </h4>
                        <div className="flex items-center justify-between gap-4 pr-2 text-[14.5px] font-semibold text-[#112D4E]">
                          <span className="tabular-nums leading-relaxed">
                            1. الخبر المفرد يطابق المبتدأ في النوع والعدد دائماً.
                          </span>
                          <span className="shrink-0 text-[#5A6B82] tracking-widest">
                            ( &nbsp;&nbsp;&nbsp; )
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-5 border-t border-[#EDF1F7] text-center">
                      <p className="text-[12px] font-semibold text-[#5A6B82] tabular-nums">
                        {includeAnswerSheet
                          ? "صفحة 1 من 2 · يتبع نموذج الإجابة في الصفحة التالية"
                          : "صفحة 1 من 1 · مع تمنياتنا بالتوفيق"}
                      </p>
                    </div>
                  </article>
                ) : (
                  <article className="bg-white border border-[#E8EDF4] rounded-2xl shadow-[0_10px_28px_rgba(17,45,78,0.06)] p-8 sm:p-10 min-h-[580px] flex flex-col justify-between gap-8">
                    <div className="flex flex-col gap-7">
                      <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E8EDF4]">
                        <div className="flex flex-col gap-1">
                          <h2 className="text-[17px] font-bold text-[#112D4E]">
                            نموذج الإجابة الرسمي — أ. منى سعيد
                          </h2>
                          <p className="text-[12.5px] font-semibold text-[#5A6B82]">
                            اختبار قصير — {activeTitle}
                          </p>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-[#EAF7F0] text-[#1E8E5A] text-[12px] font-bold">
                          معتمد للطباعة
                        </span>
                      </div>

                      <div className="flex flex-col gap-3">
                        <h4 className="text-[15px] font-bold text-[#112D4E]">
                          إجابة السؤال الأول (اختيار من متعدد):
                        </h4>
                        <p className="pr-2 text-[14.5px] font-semibold text-[#112D4E] tabular-nums">
                          1. <span className="text-[#1E8E5A]">ب) جملة فعلية</span> — لأن «يجتهدون» فعل مضارع في محل رفع خبر.
                        </p>
                      </div>

                      <div className="flex flex-col gap-3">
                        <h4 className="text-[15px] font-bold text-[#112D4E]">
                          إجابة السؤال الثاني (صح أم خطأ):
                        </h4>
                        <p className="pr-2 text-[14.5px] font-semibold text-[#112D4E] tabular-nums">
                          1. <span className="text-[#1E8E5A]">( ✓ )</span> — عبارة صحيحة لأن الخبر المفرد يطابق المبتدأ في النوع والعدد.
                        </p>
                      </div>
                    </div>

                    <div className="pt-5 border-t border-[#EDF1F7] text-center">
                      <p className="text-[12px] font-semibold text-[#5A6B82] tabular-nums">
                        صفحة 2 من 2 · نموذج الإجابة
                      </p>
                    </div>
                  </article>
                )}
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
