import type { Metadata } from "next";
import Link from "next/link";
import { MakanLogo } from "@/components/landing/MakanLogo";
import { FooterSection } from "@/components/landing/FooterSection";

export const metadata: Metadata = {
  title: "سياسة الخصوصية — مكان",
};

export default function PrivacyPage() {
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
            سياسة الخصوصية — منصة مكان التعليمية
          </h1>
          <p className="text-sm leading-relaxed text-[#4B607F]">
            تلتزم منصة مكان بحماية خصوصية بيانات المستخدمين وعدم مشاركتها مع أي
            أطراف خارجية غير مصرح لها.
          </p>
          <ul className="list-disc space-y-2 pr-5 text-sm leading-relaxed text-[#4B607F]">
            <li>
              تُستخدم بيانات الاتصال (رقم الهاتف والبريد الإلكتروني) لتأكيد الهوية
              وإدارة الإشعارات والرسائل داخل المنصة فقط.
            </li>
            <li>
              لا تطلب منصة مكان رفع بطاقات شخصية أو مستندات ورقية أثناء التسجيل
              في المرحلة الحالية.
            </li>
            <li>
              يملك ولي الأمر التحكم الكامل في إدارة حسابات أبنائه المرتبطين وإعادة
              تعيين كلمات المرور الخاصة بهم.
            </li>
          </ul>
        </article>
      </main>

      <FooterSection />
    </div>
  );
}
