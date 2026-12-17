import type { Metadata } from "next";
import Link from "next/link";
import { MakanLogo } from "@/components/landing/MakanLogo";
import { FooterSection } from "@/components/landing/FooterSection";

export const metadata: Metadata = {
  title: "الشروط والأحكام — مكان",
};

export default function TermsPage() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F9F7F7] text-[#112D4E]">
      <header className="border-b border-[#E8EDF4] bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4">
          <Link href="/">
            <MakanLogo />
          </Link>
          <Link
            href="/"
            className="text-xs font-bold text-[#3F72AF] hover:text-[#112D4E]"
          >
            العودة للرئيسية ←
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-10">
        <article className="rounded-[28px] border border-[#E2E7F0] bg-white p-8 shadow-2xs space-y-5">
          <h1 className="text-2xl font-extrabold text-[#112D4E]">
            الشروط والأحكام — منصة مكان التعليمية
          </h1>
          <p className="text-sm leading-relaxed text-[#4B607F]">
            باستخدامك لمنصة مكان (makanedu.com)، فإنك توافق على الالتزام بضوابط
            الاستخدام التعليمية والأخلاقية المعتمدة لحماية الطلاب وأولياء الأمور
            والمدرسين والوكلاء التعليميين.
          </p>
          <ul className="list-disc space-y-2 pr-5 text-sm leading-relaxed text-[#4B607F]">
            <li>
              التسجيل المباشر للطلاب متاح لمن أتمّوا 16 عاماً فأكثر، بينما يسجل
              الطلاب الأقل من 16 عاماً عبر حساب ولي الأمر فقط.
            </li>
            <li>
              تتم مراجعة طلبات الوكلاء والمدرسين من قِبل إدارة مكان قبل التفعيل
              والنشر في دليل المدرسين.
            </li>
            <li>
              الأسعار المعتمدة للحصص متاحة للمستخدمين المسجلين فقط وفق سياسة
              المنصة.
            </li>
          </ul>
        </article>
      </main>

      <FooterSection />
    </div>
  );
}
