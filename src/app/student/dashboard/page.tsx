"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StudentSidebar } from "@/components/student/StudentSidebar";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { getAccessToken } from "@/lib/api/client";
import {
  getStudentDashboard,
  type StudentDashboardPayload,
} from "@/lib/api/parent";

interface ReminderItem {
  id: string;
  title: string;
  meta: string;
  done: boolean;
}

const INITIAL_REMINDERS: ReminderItem[] = [];

export default function StudentDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<StudentDashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [reminders, setReminders] = useState<ReminderItem[]>(INITIAL_REMINDERS);

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace("/login");
      return;
    }
    getStudentDashboard()
      .then((res) => setData(res))
      .catch(() => router.replace("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  const studentCode = data?.display_code ?? data?.student_code ?? "—";

  function handleCopyCode() {
    if (studentCode === "—") return;
    const mark = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    };
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(studentCode).then(mark).catch(mark);
    } else {
      mark();
    }
  }

  function toggleReminder(id: string) {
    setReminders((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    );
  }

  const pendingCount = reminders.filter((r) => !r.done).length;
  const studentName = data?.name ?? "طالب مكان";
  const gradeLabel = data?.grade_level || "حساب طالب في منصة مكان";
  const hasOriginTeacher = Boolean(
    data?.origin_teacher_id ?? data?.originating_teacher_id,
  );

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
        <StudentSidebar />
        <main className="flex-1 p-8 text-center text-sm text-[#52657A]">
          جاري تحميل لوحة الطالب...
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <StudentSidebar />

      <main id="student-dashboard" className="min-w-0 flex-1">
        <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-5 py-6 sm:px-7">
          {/* Header */}
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-[24px] font-bold leading-[1.3] text-[#112D4E] sm:text-[26px]">
                أهلاً، {studentName}
              </h1>
              <p className="mt-0.5 text-[14px] text-[#52657A]">{gradeLabel}</p>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <NotificationBell />
              <Link
                href="/teachers"
                className="inline-flex h-[46px] shrink-0 items-center justify-center gap-3 rounded-full bg-[#112D4E] pr-5 pl-2 text-[14px] font-bold text-white transition-colors hover:bg-[#112D4E]/90"
              >
                <span>تصفّح دليل المدرسين</span>
                <span
                  className="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-white/16 text-white"
                  aria-hidden="true"
                >
                  ←
                </span>
              </Link>
            </div>
          </header>

          {/* Row 1: Bento Mosaic (42% Linked Teacher Spotlight | 58% 2x2 Grid) */}
          <section
            aria-label="ملخص الطالب والمدرس المرتبط"
            className="grid grid-cols-1 items-stretch gap-[18px] lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]"
          >
            {/* Linked Teacher Spotlight */}
            <article className="flex flex-col items-center gap-5 rounded-[24px] border border-[#E2E7F0] bg-white p-[22px] shadow-[0_8px_24px_rgba(17,45,78,0.04)] sm:flex-row">
              <div
                className="flex h-[148px] w-[120px] shrink-0 items-end justify-center self-center overflow-hidden rounded-[20px]"
                style={{
                  background:
                    "linear-gradient(155deg, #EC7B9B 0%, #FCE6ED 100%)",
                }}
              >
                <img
                  src="/images/teacher_female_vector.png"
                  alt="أ. منى سعيد"
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="flex w-full min-w-0 flex-1 flex-col justify-center py-1 text-center sm:text-right">
                <p className="text-[12.5px] font-semibold text-[#5A6B82]">
                  {hasOriginTeacher ? "مدرسك المرتبط" : "دليل المدرسين المعتمدين"}
                </p>

                <div className="mt-1 inline-flex items-center justify-center gap-2 sm:justify-start">
                  <h2 className="text-[21px] font-bold leading-[1.3] text-[#112D4E]">
                    {hasOriginTeacher
                      ? "تم التسجيل عبر دعوة مدرس"
                      : "اختر مدرسك في مكان"}
                  </h2>
                  <span
                    title="حساب طالب معتمد في مكان"
                    aria-label="حساب طالب معتمد"
                    className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#3F72AF]"
                  >
                    <svg
                      className="h-3 w-3 text-white"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m5 12 5 5L20 7" />
                    </svg>
                  </span>
                </div>

                <p className="mt-1.5 text-[13px] leading-[1.5] text-[#5A6B82]">
                  {gradeLabel}
                </p>

                <div className="mt-5 flex items-center justify-center sm:justify-start">
                  <Link
                    href="/teachers"
                    className="inline-flex h-[42px] items-center justify-center gap-2 rounded-full bg-[#112D4E] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#3F72AF]"
                  >
                    <span>استكشف المدرسين</span>
                    <span aria-hidden="true">←</span>
                  </Link>
                </div>
              </div>
            </article>

            {/* 2x2 Bento Stats + Student Pass */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <article className="flex flex-col justify-between gap-3 rounded-[22px] bg-[#EBF3FA] p-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-semibold text-[#112D4E]">
                    حصص اليوم
                  </p>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#3F72AF]">
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M8 2v4" />
                      <path d="M16 2v4" />
                      <rect width="18" height="18" x="3" y="4" rx="2" />
                      <path d="M3 10h18" />
                    </svg>
                  </span>
                </div>
                <div>
                  <p className="text-[22px] font-bold leading-[1.25] tabular-nums text-[#112D4E]">
                    قريباً
                  </p>
                  <p className="mt-1 text-[12.5px] font-medium text-[#2C5A8F]">
                    جدول الحصص المباشرة
                  </p>
                </div>
              </article>

              <article className="flex flex-col justify-between gap-3 rounded-[22px] bg-[#ECF8F2] p-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-semibold text-[#15803D]">
                    حساب ولي الأمر
                  </p>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#15803D]">
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  </span>
                </div>
                <div>
                  <p className="text-[20px] font-bold leading-[1.25] text-[#112D4E]">
                    {data?.linked_parents && data.linked_parents.length > 0
                      ? "مرتبط بولي الأمر"
                      : "جاهز للربط"}
                  </p>
                  <p className="mt-1 text-[12.5px] font-medium text-[#15803D]">
                    {data?.linked_parents && data.linked_parents.length > 0
                      ? data.linked_parents[0].name
                      : "شارك كودك مع ولي أمرك"}
                  </p>
                </div>
              </article>

              <article className="flex flex-col justify-between gap-3 rounded-[22px] bg-[#FFFBF2] p-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-semibold text-[#9A4A12]">
                    المهام والتذكيرات
                  </p>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#B45309]">
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
                      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                      <path d="m9 14 2 2 4-4" />
                    </svg>
                  </span>
                </div>
                <div>
                  <p className="text-[22px] font-bold leading-[1.25] tabular-nums text-[#112D4E]">
                    {pendingCount} مهام اليوم
                  </p>
                  <p className="mt-1 text-[12.5px] font-medium text-[#9A4A12]">
                    {pendingCount === 0
                      ? "لا توجد مهام معلقة"
                      : "مهامك النشطة اليوم"}
                  </p>
                </div>
              </article>

              <article className="flex flex-col justify-between gap-3 rounded-[22px] bg-[#112D4E] p-5 text-white shadow-[0_14px_30px_-10px_rgba(17,45,78,0.35)]">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium text-[#9FB4CC]">
                      كود الدخول والربط
                    </p>
                    <p
                      dir="ltr"
                      className="mt-1 text-right font-mono text-[22px] font-bold leading-[1.2] tabular-nums text-white"
                    >
                      {studentCode}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/14 text-white">
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4" />
                      <path d="m21 2-9.6 9.6" />
                      <circle cx="7.5" cy="15.5" r="5.5" />
                    </svg>
                  </span>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex h-[34px] cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white/14 px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/25"
                  >
                    <span>{copied ? "تم النسخ" : "نسخ الكود"}</span>
                  </button>
                </div>
              </article>
            </div>
          </section>

          {/* Row 2: Daily Sessions + Study Reminders */}
          <section className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[minmax(0,56fr)_minmax(0,44fr)]">
            <article className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#E2E7F0] bg-white p-[22px] shadow-[0_8px_24px_rgba(17,45,78,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[18px] font-bold text-[#112D4E]">
                  حصص اليوم والمواعيد
                </h2>
                <span className="inline-flex items-center rounded-full bg-[#EBF3FA] px-3 py-1 text-[12px] font-semibold text-[#2C5A8F]">
                  المرحلة الأولى
                </span>
              </div>

              <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBD5E1] bg-[#FAFBFD] p-6 text-center">
                <p className="text-[14.5px] font-bold text-[#112D4E]">
                  لا توجد حصص مجدولة حالياً
                </p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[#5A6B82]">
                  قريباً — سيتم عرض جدول حصصك المباشرة هنا فور تفعيل نظام الاشتراكات.
                </p>
              </div>
            </article>

            <article className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#E2E7F0] bg-white p-[22px] shadow-[0_8px_24px_rgba(17,45,78,0.04)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[18px] font-bold text-[#112D4E]">
                  تذكيرات المذاكرة
                </h2>
                <span className="rounded-full bg-[#FFFBF2] px-3 py-1 text-[12px] font-semibold text-[#B45309]">
                  {pendingCount} متبقي
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-2.5">
                {reminders.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBD5E1] bg-[#FAFBFD] p-6 text-center">
                    <p className="text-[14px] font-bold text-[#112D4E]">
                      لا توجد تذكيرات حالياً
                    </p>
                    <p className="mt-1 text-[12.5px] text-[#5A6B82]">
                      ستظهر هنا مهامك وتذكيرات المذاكرة اليومية.
                    </p>
                  </div>
                ) : (
                  reminders.map((item) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E8EDF4] bg-[#FAFBFD] p-3.5 transition-colors hover:bg-[#F4F6FA]"
                  >
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => toggleReminder(item.id)}
                      className="mt-0.5 h-4 w-4 accent-[#112D4E]"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-[13.5px] font-bold ${
                          item.done
                            ? "text-[#7A8CA3] line-through"
                            : "text-[#112D4E]"
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#5A6B82]">
                        {item.meta}
                      </p>
                    </div>
                  </label>
                  ))
                )}
              </div>
            </article>
          </section>
        </div>
      </main>
    </div>
  );
}
