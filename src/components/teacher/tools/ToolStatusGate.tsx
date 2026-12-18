"use client";

import Link from "next/link";
import { TeacherToolTopBar } from "@/components/teacher/tools/TeacherToolTopBar";
import { TEACHER_TOOLS_REGISTRY } from "@/lib/teacherToolsRegistry";

export function ToolPreviewBanner() {
  return (
    <div
      role="status"
      className="rounded-2xl border border-[#F2D59B] bg-[#FFFBEB] px-4 py-3 text-[13px] font-medium text-[#92400E] flex flex-wrap items-center justify-between gap-2"
    >
      <span>
        <strong>قوالب جاهزة — النسخة التفاعلية قريباً:</strong> تعرض هذه الأداة
        قوالب استرشادية حالياً، وسيتم تفعيل التوليد التفاعلي والحفظ السحابي
        قريباً.
      </span>
    </div>
  );
}

export function ToolComingSoonView({ slug }: { slug: string }) {
  const meta = TEACHER_TOOLS_REGISTRY[slug] ?? {
    title: "أداة قيد التجهيز",
    description: "نعمل حالياً على تجهيز هذه الأداة لتكون مرتبطة بحسابك مباشرة.",
  };

  return (
    <div className="min-w-0">
      <div className="mx-auto flex w-full max-w-[960px] flex-col gap-6 px-6 py-7 lg:px-8">
        <TeacherToolTopBar title={meta.title} hideStar />

        <section className="rounded-[28px] border border-[#E8EDF4] bg-white p-10 text-center shadow-[0_6px_24px_rgba(17,45,78,0.04)] flex flex-col items-center gap-4">
          <span className="inline-flex items-center rounded-full border border-[#CBD5E1] bg-[#F1F5F9] px-4 py-1 text-xs font-bold text-[#475569]">
            قريباً في منصة مكان
          </span>
          <h2 className="text-xl font-extrabold text-[#112D4E]">
            {meta.title}
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-[#5A6B82]">
            {meta.description} يتم الآن ربطها ببياناتك الحقيقية على الخادم حتى
            تُحفظ أعمالك بأمان دون فقدان.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/teacher/tools"
              className="inline-flex h-11 items-center justify-center rounded-full bg-[#112D4E] px-6 text-sm font-bold text-white transition-colors hover:bg-[#193D68]"
            >
              العودة إلى أدوات المدرس ←
            </Link>
            <Link
              href="/teacher/tools/whiteboard"
              className="inline-flex h-11 items-center justify-center rounded-full border border-[#E2E7F0] bg-[#F8FAFC] px-6 text-sm font-semibold text-[#112D4E] transition-colors hover:bg-[#EEF2F7]"
            >
              جرّب السبورة الذكية الآن
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
