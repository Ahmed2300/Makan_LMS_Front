import { Suspense } from "react";
import Link from "next/link";
import { ParentSidebar } from "@/components/parent/ParentSidebar";

interface ChildDetailsData {
  id: string;
  name: string;
  code: string;
  grade: string;
  curriculum: string;
  birthDate: string;
  sessionsCompleted: number;
  sessionsRemaining: number;
  teacher?: {
    id: string;
    name: string;
    subject: string;
  };
  recentSessions: {
    title: string;
    date: string;
    status: string;
  }[];
}

const MOCK_CHILDREN: Record<string, ChildDetailsData> = {
  youssef: {
    id: "youssef",
    name: "يوسف أحمد",
    code: "STD-0001",
    grade: "الصف الأول الإعدادي",
    curriculum: "المنهج المصري",
    birthDate: "2013-04-12",
    sessionsCompleted: 3,
    sessionsRemaining: 1,
    teacher: {
      id: "mona",
      name: "أ. منى سعيد",
      subject: "اللغة العربية",
    },
    recentSessions: [
      {
        title: "مراجعة النحو والبلاغة · الحصة 3",
        date: "14 ديسمبر 2026",
        status: "مكتملة",
      },
      {
        title: "تدريبات القراءة والفهم · الحصة 2",
        date: "10 ديسمبر 2026",
        status: "مكتملة",
      },
      {
        title: "تقييم المستوى والتأسيس · الحصة 1",
        date: "06 ديسمبر 2026",
        status: "مكتملة",
      },
    ],
  },
  salma: {
    id: "salma",
    name: "سلمى أحمد",
    code: "STD-0002",
    grade: "الصف الخامس الابتدائي",
    curriculum: "المنهج المصري",
    birthDate: "2016-09-20",
    sessionsCompleted: 0,
    sessionsRemaining: 0,
    recentSessions: [],
  },
};

export function generateStaticParams() {
  return Object.keys(MOCK_CHILDREN).map((id) => ({ id }));
}

async function ChildDetailsLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const child = MOCK_CHILDREN[id] ?? MOCK_CHILDREN.youssef;

  return (
    <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-5 py-6 sm:px-7">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <nav
            aria-label="مسار الصفحة"
            className="flex items-center gap-2 text-[13px] text-[#52657A]"
          >
            <Link href="/parent/dashboard" className="hover:text-[#112D4E]">
              لوحة ولي الأمر
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#112D4E]">{child.name}</span>
          </nav>
          <h1 className="mt-1 text-[24px] font-bold text-[#112D4E]">
            تفاصيل الطالب · {child.name}
          </h1>
        </div>

        <Link
          href="/parent/dashboard"
          className="inline-flex h-10 items-center justify-center rounded-full border border-[#E2E7F0] bg-white px-5 text-[13px] font-semibold text-[#112D4E] hover:bg-[#EEF2F7]"
        >
          العودة للوحة ولي الأمر
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <article className="rounded-[22px] border border-[#E2E7F0] bg-white p-5">
          <p className="text-[12.5px] font-semibold text-[#52657A]">
            كود الطالب
          </p>
          <p
            dir="ltr"
            className="mt-2 text-right font-mono text-[22px] font-bold text-[#112D4E]"
          >
            {child.code}
          </p>
          <p className="mt-1 text-[12.5px] text-[#52657A]">
            {child.grade} · {child.curriculum}
          </p>
        </article>

        <article className="rounded-[22px] bg-[#EBF3FA] p-5">
          <p className="text-[12.5px] font-semibold text-[#3F72AF]">
            الحصص المكتملة
          </p>
          <p className="mt-2 text-[24px] font-bold tabular-nums text-[#112D4E]">
            {child.sessionsCompleted} حصص
          </p>
          <p className="mt-1 text-[12.5px] text-[#52657A]">
            الحصص المتبقية: {child.sessionsRemaining}
          </p>
        </article>

        <article className="rounded-[22px] bg-[#EEF6F2] p-5">
          <p className="text-[12.5px] font-semibold text-[#14532D]">
            المدرس المرتبط
          </p>
          {child.teacher ? (
            <>
              <p className="mt-2 text-[18px] font-bold text-[#112D4E]">
                {child.teacher.name}
              </p>
              <Link
                href={`/teachers/${child.teacher.id}`}
                className="mt-1 inline-block text-[12.5px] font-semibold text-[#14532D] underline"
              >
                {child.teacher.subject} · عرض الملف
              </Link>
            </>
          ) : (
            <>
              <p className="mt-2 text-[15px] font-bold text-[#112D4E]">
                غير مرتبط بمدرس بعد
              </p>
              <Link
                href="/teachers"
                className="mt-1 inline-block text-[12.5px] font-semibold text-[#3F72AF] underline"
              >
                اختر مدرساً من الدليل
              </Link>
            </>
          )}
        </article>
      </div>

      <section className="rounded-[24px] border border-[#E2E7F0] bg-white p-6">
        <h2 className="text-[18px] font-bold text-[#112D4E]">سجل الحصص</h2>
        {child.recentSessions.length > 0 ? (
          <div className="mt-4 flex flex-col gap-3">
            {child.recentSessions.map((session) => (
              <div
                key={session.title}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8EDF4] bg-[#FAFBFD] px-4 py-3.5"
              >
                <div>
                  <p className="text-[14px] font-bold text-[#112D4E]">
                    {session.title}
                  </p>
                  <p className="mt-0.5 text-[12.5px] tabular-nums text-[#52657A]">
                    {session.date}
                  </p>
                </div>
                <span className="rounded-full bg-[#EEF8F1] px-3 py-1 text-[12px] font-semibold text-[#15803D]">
                  {session.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-[14px] text-[#52657A]">
            لا توجد حصص مسجّلة حتى الآن.
          </p>
        )}
      </section>
    </div>
  );
}

export default function ParentChildDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <ParentSidebar />
      <main className="min-w-0 flex-1">
        <Suspense
          fallback={
            <div className="p-8 text-sm font-semibold text-[#52657A]">
              جاري تحميل بيانات الابن...
            </div>
          }
        >
          <ChildDetailsLoader params={params} />
        </Suspense>
      </main>
    </div>
  );
}
