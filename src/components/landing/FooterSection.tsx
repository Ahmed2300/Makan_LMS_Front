import Link from "next/link";
import { MakanLogo } from "./MakanLogo";

const WHATSAPP_URL =
  process.env.NEXT_PUBLIC_WHATSAPP_URL || "https://wa.me/201277738972";

export function FooterSection() {
  return (
    <footer className="w-full px-4 pb-6 md:px-6">
      <div className="relative mx-auto max-w-[1240px] overflow-hidden rounded-[28px] border border-[#D5DCE6] bg-white px-7 py-14 shadow-[0_16px_48px_rgba(17,45,78,0.04)] md:px-12">
        <div className="relative z-10 grid grid-cols-1 items-start gap-8 md:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.8fr_1.05fr]">
          {/* Column 1: Brand Identity */}
          <div className="flex flex-col items-start">
            <Link href="/#top" aria-label="منصة مكان التعليمية">
              <MakanLogo size="lg" />
            </Link>
            <p className="mt-4 max-w-[300px] text-[14px] leading-[1.75] text-[#4B607F]">
              منصة تعليمية متكاملة تجمع نخبة المدرسين المعتمدين، الألعاب
              التفاعلية، والمساعد الذكي في مساحة هادئة وآمنة.
            </p>
            <div className="mt-4 inline-flex items-center gap-2">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8C86A]"
                aria-hidden="true"
              />
              <span className="text-[13px] font-semibold text-[#112D4E]">
                تعلّم بوضوح · متابعة مستمرة
              </span>
            </div>
          </div>

          {/* Column 2: Platform */}
          <div className="flex flex-col items-start">
            <h3 className="mb-4 text-[15px] font-bold text-[#112D4E]">
              المنصة
            </h3>
            <nav aria-label="روابط المنصة" className="flex flex-col items-start">
              <Link
                href="/#directory"
                className="text-[14px] leading-[2.1] text-[#4B607F] transition-colors hover:text-[#3F72AF]"
              >
                دليل المدرسين
              </Link>
              <Link
                href="/#games"
                className="text-[14px] leading-[2.1] text-[#4B607F] transition-colors hover:text-[#3F72AF]"
              >
                الألعاب التعليمية
              </Link>
              <Link
                href="/#features"
                className="text-[14px] leading-[2.1] text-[#4B607F] transition-colors hover:text-[#3F72AF]"
              >
                المساعد الذكي
              </Link>
              <Link
                href="/#achievements"
                className="text-[14px] leading-[2.1] text-[#4B607F] transition-colors hover:text-[#3F72AF]"
              >
                إنجازاتنا
              </Link>
            </nav>
          </div>

          {/* Column 3: Start by Role */}
          <div className="flex flex-col items-start">
            <h3 className="mb-4 text-[15px] font-bold text-[#112D4E]">
              ابدأ حسب دورك
            </h3>
            <nav aria-label="روابط الأدوار" className="flex flex-col items-start">
              <Link
                href="/student/register"
                className="text-[14px] leading-[2.1] text-[#4B607F] transition-colors hover:text-[#3F72AF]"
              >
                دخول الطالب
              </Link>
              <Link
                href="/parent/register"
                className="text-[14px] leading-[2.1] text-[#4B607F] transition-colors hover:text-[#3F72AF]"
              >
                بوابة ولي الأمر
              </Link>
              <Link
                href="/teacher/register"
                className="text-[14px] leading-[2.1] text-[#4B607F] transition-colors hover:text-[#3F72AF]"
              >
                انضم كمدرس
              </Link>
              <Link
                href="/agent/register"
                className="text-[14px] leading-[2.1] text-[#4B607F] transition-colors hover:text-[#3F72AF]"
              >
                الوكلاء والأكاديميات
              </Link>
            </nav>
          </div>

          {/* Column 4: Support & Legal */}
          <div className="flex flex-col items-start">
            <h3 className="mb-4 text-[15px] font-bold text-[#112D4E]">
              الدعم والقانونية
            </h3>
            <div className="flex flex-col items-start">
              <Link
                href="/terms"
                className="text-[14px] leading-[2.1] text-[#4B607F] transition-colors hover:text-[#3F72AF]"
              >
                الشروط والأحكام
              </Link>
              <Link
                href="/privacy"
                className="text-[14px] leading-[2.1] text-[#4B607F] transition-colors hover:text-[#3F72AF]"
              >
                سياسة الخصوصية
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[42px] items-center gap-2 rounded-full border border-[#2E6B4E]/16 bg-[#EFF6F2] px-[18px] text-[#14532D] transition-opacity hover:opacity-90"
              >
                <svg
                  className="h-[17px] w-[17px] shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
                <span className="whitespace-nowrap text-[13.5px] font-semibold">
                  واتساب: <span dir="ltr">012 77738972</span>
                </span>
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61597357443571"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="صفحة منصة مكان على فيسبوك"
                className="inline-flex h-[42px] items-center gap-2 rounded-full border border-[#3F72AF]/20 bg-[#EEF4FB] px-4 text-[#112D4E] transition-opacity hover:opacity-90"
              >
                <svg
                  className="h-[16px] w-[16px] shrink-0 text-[#3F72AF]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.87.24-1.46 1.5-1.46h1.6V4.96c-.28-.04-1.23-.12-2.34-.12-2.31 0-3.9 1.41-3.9 4v2.16H7.8v3h2.66v8h3.04z" />
                </svg>
                <span className="whitespace-nowrap text-[13.5px] font-semibold">
                  فيسبوك
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="relative z-10 mt-9 flex flex-col items-start justify-between gap-4 border-t border-[#D5DCE6] pt-6 sm:flex-row sm:items-center">
          <span className="text-[13px] text-[#4B607F]">
            © 2026 منصة مكان التعليمية. جميع الحقوق محفوظة.
          </span>
          <span className="text-[13px] text-[#4B607F]">
            <span dir="ltr" className="inline-block">
              makanedu.com
            </span>{" "}
            · العربية
          </span>
        </div>

        {/* Subtle Signature Detail */}
        <svg
          className="pointer-events-none absolute -bottom-8 -left-6 h-[190px] w-[190px] select-none text-[#3F72AF] opacity-[0.06]"
          viewBox="0 0 120 120"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M58 52c-11-5.5-24-5.5-35-1.5v42c11-4 24-4 35 1.5 11-5.5 24-5.5 35-1.5v-42c-11-4-24-4-35 1.5z" />
          <path d="M58 52v42" />
          <path d="M34 65h14M34 75h12M68 65h14M68 75h12" />
          <path d="M36 16c1.8 11 5 14.2 16 16-11 1.8-14.2 5-16 16-1.8-11-5-14.2-16-16 11-1.8 14.2-5 16-16z" />
        </svg>
      </div>
    </footer>
  );
}
