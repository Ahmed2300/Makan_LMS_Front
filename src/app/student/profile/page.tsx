"use client";

import { FormEvent, useEffect, useState } from "react";
import { StudentSidebar } from "@/components/student/StudentSidebar";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { Check, Copy, ShieldCheck, UserCheck } from "@/components/shared/Icons";
import { apiFetch } from "@/lib/api/client";
import { getStudentDashboard, type StudentDashboardPayload } from "@/lib/api/parent";
import { getCurricula } from "@/lib/api/teachers";
import type { CurriculumLookup } from "@/lib/api/types";
import { useAuth } from "@/context/AuthContext";

interface ExtendedStudentDashboard extends StudentDashboardPayload {
  account_settings?: Record<string, unknown>;
}

export default function StudentProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [studentCode, setStudentCode] = useState("—");
  const [fullName, setFullName] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [curriculum, setCurriculum] = useState("المنهج المصري");
  const [location, setLocation] = useState("القاهرة، مصر");
  const [curriculaList, setCurriculaList] = useState<CurriculumLookup[]>([]);
  const [originTeacherId, setOriginTeacherId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      getStudentDashboard().catch(() => null),
      getCurricula().catch(() => []),
    ]).then(([dash, curr]) => {
      if (!active) return;
      if (Array.isArray(curr)) setCurriculaList(curr);

      const d = dash as ExtendedStudentDashboard | null;
      const settings = (d?.account_settings ?? {}) as Record<string, unknown>;
      setFullName(
        (typeof settings.display_name === "string" && settings.display_name) ||
          d?.name ||
          user?.name ||
          "",
      );
      setStudentCode(d?.display_code || d?.student_code || user?.student_code || "—");
      setGradeLevel(
        (typeof settings.grade_level === "string" && settings.grade_level) ||
          d?.grade_level ||
          "",
      );
      if (typeof settings.curriculum === "string" && settings.curriculum) {
        setCurriculum(settings.curriculum);
      }
      if (typeof settings.location === "string" && settings.location) {
        setLocation(settings.location);
      }
      setOriginTeacherId(d?.origin_teacher_id ?? d?.originating_teacher_id ?? null);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [user]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await apiFetch("/me/account-settings", {
        method: "PUT",
        body: JSON.stringify({
          account_settings: {
            display_name: fullName.trim(),
            grade_level: gradeLevel.trim(),
            curriculum: curriculum.trim(),
            location: location.trim(),
          },
        }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2600);
    } catch {
      setError("تعذّر حفظ التعديلات حالياً. حاول مرة أخرى.");
    } finally {
      setSaving(false);
    }
  }

  function handleCopyCode() {
    navigator.clipboard?.writeText(studentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const initials = (fullName || user?.name || "ط").trim().slice(0, 2);

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <StudentSidebar />
      <main className="min-w-0 flex-1">
        <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-5 py-6 sm:px-7">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col items-start">
              <nav aria-label="مسار الصفحة" className="flex items-center gap-2 text-[13px] text-[#5A6B82]">
                <a href="/student/dashboard" className="transition-colors hover:text-[#112D4E]">
                  لوحة الطالب
                </a>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[#112D4E]">ملفي الشخصي</span>
              </nav>
              <h1 className="mt-1 text-[28px] font-bold leading-[1.3] text-[#112D4E]">
                ملفي الشخصي
              </h1>
              <p className="mt-1 text-[14px] leading-[1.5] text-[#5A6B82]">
                إدارة بياناتك الدراسية ومعلومات الحساب الثابتة.
              </p>
            </div>

            <NotificationBell allHref="/notifications" />
          </header>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,66fr)_minmax(0,34fr)]">
            {/* RIGHT MAIN COLUMN (66%) */}
            <section className="min-w-0 overflow-hidden rounded-[24px] border border-[#E8EDF4] bg-white shadow-[0_8px_24px_rgba(17,45,78,0.03)]">
              <div
                aria-hidden="true"
                className="h-[136px] w-full"
                style={{
                  background: "linear-gradient(125deg, #D6E8F7 0%, #EBF3FA 55%, #E6ECFA 100%)",
                }}
              />

              <div className="px-6 pb-7 sm:px-7">
                <div className="-mt-[46px] flex flex-wrap items-end gap-4">
                  <div className="flex h-[92px] w-[92px] shrink-0 items-center justify-center rounded-full border-4 border-white bg-[#112D4E] text-[26px] font-bold text-white shadow-[0_8px_20px_rgba(17,45,78,0.12)]">
                    {initials}
                  </div>
                  <div className="min-w-0 pt-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-[22px] font-bold leading-[1.3] text-[#112D4E]">
                        {loading ? "..." : fullName || "حساب الطالب"}
                      </h2>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F7F0] px-2.5 py-0.5 text-[12px] font-semibold text-[#15803D]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
                        نشط
                      </span>
                    </div>
                    <p className="mt-1 text-[13.5px] font-medium text-[#5A6B82]">
                      {[gradeLevel, curriculum].filter(Boolean).join(" · ") || "طالب في منصة مكان"}
                    </p>
                  </div>
                </div>

                <hr className="my-6 border-[#F0F3F8]" />

                <form onSubmit={handleSave} className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="student-full-name" className="text-right text-[13.5px] font-semibold text-[#112D4E]">
                        الاسم الكامل
                      </label>
                      <input
                        id="student-full-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="أدخل اسمك الكامل"
                        className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14.5px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="student-grade" className="text-right text-[13.5px] font-semibold text-[#112D4E]">
                        المرحلة الدراسية
                      </label>
                      <input
                        id="student-grade"
                        type="text"
                        value={gradeLevel}
                        onChange={(e) => setGradeLevel(e.target.value)}
                        placeholder="مثال: الصف الأول الإعدادي"
                        className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14.5px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="student-curriculum" className="text-right text-[13.5px] font-semibold text-[#112D4E]">
                        المنهج الدراسي
                      </label>
                      <select
                        id="student-curriculum"
                        value={curriculum}
                        onChange={(e) => setCurriculum(e.target.value)}
                        className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14.5px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                      >
                        {curriculaList.length > 0 ? (
                          curriculaList.map((c) => (
                            <option key={c.id} value={c.name_ar}>
                              {c.name_ar}
                            </option>
                          ))
                        ) : (
                          <>
                            <option value="المنهج المصري">المنهج المصري</option>
                            <option value="المنهج السعودي">المنهج السعودي</option>
                            <option value="المنهج الإماراتي">المنهج الإماراتي</option>
                            <option value="المنهج الكويتي">المنهج الكويتي</option>
                          </>
                        )}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="student-location" className="text-right text-[13.5px] font-semibold text-[#112D4E]">
                        المحافظة / الدولة
                      </label>
                      <input
                        id="student-location"
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="القاهرة، مصر"
                        className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14.5px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {error && (
                    <p className="rounded-xl bg-[#FEF2F2] px-4 py-2.5 text-[13px] font-medium text-[#B91C1C]">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={saving || loading}
                      className="inline-flex h-[46px] items-center justify-center gap-2 rounded-full bg-[#112D4E] px-7 text-[14px] font-bold text-white transition-colors hover:bg-[#3F72AF] disabled:opacity-60"
                    >
                      {saving && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
                      حفظ التعديلات
                    </button>
                    {saved && (
                      <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#15803D]">
                        <Check className="h-4 w-4" />
                        تم حفظ التعديلات بنجاح
                      </span>
                    )}
                  </div>
                </form>
              </div>
            </section>

            {/* LEFT UTILITY COLUMN (34%) */}
            <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-6">
              <section
                aria-labelledby="student-pass-title"
                className="relative overflow-hidden rounded-[24px] bg-[#112D4E] p-6 text-white shadow-[0_14px_32px_rgba(17,45,78,0.16)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-5 top-5 h-1.5 w-1.5 rounded-full bg-[#E8C86A]"
                />
                <p id="student-pass-title" className="text-[12px] font-semibold text-[#B8C9DF]">
                  كود الطالب الثابت
                </p>
                <p dir="ltr" className="mt-1.5 text-[28px] font-bold leading-[1.2] tracking-wide tabular-nums text-white">
                  {studentCode}
                </p>
                <p className="mt-1.5 text-[12.5px] leading-[1.5] text-[#9FB3CC]">
                  معرّف دخولك الثابت على منصة مكان
                </p>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="mt-4 inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/15"
                >
                  {copied ? <Check className="h-4 w-4 text-[#E8C86A]" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? "تم النسخ ✓" : "نسخ الكود"}</span>
                </button>
              </section>

              <section className="rounded-[24px] border border-[#E8EDF4] bg-white p-6 shadow-[0_8px_24px_rgba(17,45,78,0.03)]">
                <h2 className="text-[16px] font-bold text-[#112D4E]">الحسابات المرتبطة</h2>
                <div className="mt-4 flex flex-col divide-y divide-[#F0F3F8]">
                  <div className="flex items-center justify-between gap-3 py-3 first:pt-0">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EBF3FA] text-[#3F72AF]">
                        <ShieldCheck className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[13.5px] font-bold text-[#112D4E]">حالة الحساب</p>
                        <p className="text-[12px] text-[#5A6B82]">مسجّل ومفعّل في منصة مكان</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#E8F7F0] px-2.5 py-0.5 text-[11.5px] font-bold text-[#15803D]">
                      موثّق
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-3 last:pb-0">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4F6FA] text-[#112D4E]">
                        <UserCheck className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[13.5px] font-bold text-[#112D4E]">إحالة المدرس</p>
                        <p className="text-[12px] text-[#5A6B82]">
                          {originTeacherId ? "مرتبط بمدرسك المُحيل" : "تسجيل مباشر"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
