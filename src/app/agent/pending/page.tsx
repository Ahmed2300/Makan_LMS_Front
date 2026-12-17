import type { Metadata } from "next";
import Link from "next/link";
import { MakanLogo } from "@/components/landing/MakanLogo";

export const metadata: Metadata = {
  title: "حسابك بانتظار مكالمة التفعيل — مكان",
  description: "تم استلام طلب تسجيل الوكيل وسيتواصل معك فريق مكان خلال 24 ساعة.",
};

export default function AgentPendingPage() {
  return (
    <div
      dir="rtl"
      className="min-h-dvh bg-[#F9F7F7] text-[#112D4E] antialiased"
    >
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-12">
        {/* RIGHT HALF (50%): Gridded #F9F7F7 Status Zone */}
        <main
          className="flex flex-col justify-between px-6 py-8 lg:col-span-6 lg:px-10"
          style={{
            backgroundColor: "#F9F7F7",
            backgroundImage:
              "linear-gradient(to right, rgba(221, 227, 236, 0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(221, 227, 236, 0.55) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        >
          {/* Top-Right Utility Link */}
          <div className="flex items-center justify-start">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 py-2 text-[14px] font-semibold text-[#4B607F] transition-colors hover:text-[#112D4E]"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
              <span>العودة للرئيسية</span>
            </Link>
          </div>

          {/* Vertically Centered Soft Elevated Confirmation Card */}
          <div className="mx-auto my-6 flex w-full max-w-[480px] flex-col items-center rounded-[28px] border border-[#112D4E]/[0.06] bg-white p-8 text-center shadow-[0_1px_3px_rgba(17,45,78,0.04),0_24px_48px_-12px_rgba(17,45,78,0.08)] sm:p-10">
            {/* Bespoke Minimalist Lineless Editorial Illustration (140x140) */}
            <div
              className="flex h-[140px] w-[140px] shrink-0 items-center justify-center"
              aria-hidden="true"
            >
              <svg
                width="140"
                height="140"
                viewBox="0 0 140 140"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle
                  cx="70"
                  cy="72"
                  r="46"
                  fill="#DBE2EF"
                  fillOpacity="0.45"
                />
                <circle
                  cx="84"
                  cy="56"
                  r="24"
                  fill="#DBE2EF"
                  fillOpacity="0.55"
                />

                <path
                  d="M27 64C23.5 70.5 23.5 78.5 27 85"
                  stroke="#3F72AF"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M111 56C115 62.5 115.5 70 112.5 77"
                  stroke="#3F72AF"
                  strokeOpacity="0.35"
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                <path
                  d="M93 34C99.5 36.5 104.5 41.5 107 48"
                  stroke="#3F72AF"
                  strokeOpacity="0.55"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M97 26C106.5 29.5 113.5 36.5 117 46"
                  stroke="#DBE2EF"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                <g transform="translate(70 74) rotate(-7) translate(-70 -74)">
                  <rect
                    x="46"
                    y="30"
                    width="48"
                    height="86"
                    rx="12"
                    fill="#112D4E"
                  />
                  <rect
                    x="50.5"
                    y="35"
                    width="39"
                    height="76"
                    rx="8.5"
                    fill="#3F72AF"
                  />
                  <rect
                    x="63"
                    y="38.5"
                    width="14"
                    height="3"
                    rx="1.5"
                    fill="#112D4E"
                    fillOpacity="0.65"
                  />
                  <rect
                    x="55"
                    y="50"
                    width="30"
                    height="34"
                    rx="6"
                    fill="#DBE2EF"
                    fillOpacity="0.92"
                  />
                  <circle cx="70" cy="61" r="5" fill="#3F72AF" />
                  <rect
                    x="61"
                    y="70"
                    width="18"
                    height="3"
                    rx="1.5"
                    fill="#112D4E"
                    fillOpacity="0.7"
                  />
                  <rect
                    x="64"
                    y="76"
                    width="12"
                    height="2.5"
                    rx="1.25"
                    fill="#3F72AF"
                    fillOpacity="0.55"
                  />
                  <rect
                    x="58"
                    y="92"
                    width="24"
                    height="9"
                    rx="4.5"
                    fill="#DBE2EF"
                    fillOpacity="0.4"
                  />
                  <circle cx="70" cy="96.5" r="3" fill="#FFFFFF" />
                </g>

                <circle cx="95" cy="96" r="13" fill="#FFFFFF" />
                <circle cx="95" cy="96" r="10.5" fill="#3F72AF" />
                <path
                  d="M90.8 96.2L93.7 99.1L99.5 93.3"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <path
                  d="M37 37L38.7 41.8L43.5 43.5L38.7 45.2L37 50L35.3 45.2L30.5 43.5L35.3 41.8L37 37Z"
                  fill="#E8C86A"
                />
              </svg>
            </div>

            <h1 className="mt-5 text-balance text-[24px] font-bold leading-[1.35] text-[#112D4E]">
              بانتظار مكالمة التفعيل
            </h1>

            <p className="mt-2.5 text-pretty text-[15px] leading-[1.65] text-[#4B607F]">
              سيتواصل معك فريق مكان خلال 24 ساعة لتفعيل حسابك.
            </p>

            {/* Primary CTA: Soft Sage WhatsApp Pill */}
            <a
              href="https://wa.me/201000000000"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full border border-[#CBE0D5] bg-[#EDF3F0] px-6 text-[15px] font-semibold text-[#15803D] transition-colors hover:bg-[#E1ECE6]"
            >
              <svg
                aria-hidden="true"
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>تواصل عبر واتساب</span>
            </a>

            <Link
              href="/login?guard=agent"
              className="mt-4 inline-flex min-h-[44px] items-center justify-center text-[13.5px] font-semibold text-[#4B607F] transition-colors hover:text-[#112D4E]"
            >
              العودة إلى تسجيل الدخول
            </Link>
          </div>

          {/* Bottom Footer */}
          <footer className="text-center text-[12px] text-[#4B607F]">
            © 2026 منصة مكان التعليمية · الشروط والأحكام · سياسة الخصوصية
          </footer>
        </main>

        {/* LEFT HALF (50%): Periwinkle-Indigo Studio Gate Panel */}
        <aside className="hidden p-5 lg:col-span-6 lg:flex">
          <div
            className="relative flex w-full flex-col justify-between overflow-hidden rounded-[28px] px-7 pt-7 pb-0"
            style={{
              background:
                "linear-gradient(180deg, #7C8CE0 0%, #C9D1F5 52%, #F5F7FE 100%)",
            }}
          >
            <div className="relative z-10 mt-14 mb-6 px-4 text-center">
              <h2 className="inline-flex flex-wrap items-center justify-center gap-2.5 text-[27px] font-bold leading-[1.35] text-[#112D4E]">
                <span>سعداء بانضمامك إلى</span>
                <MakanLogo variant="white" size="lg" />
              </h2>
            </div>

            <div className="pointer-events-none relative z-10 mt-auto flex w-full items-end justify-center">
              <img
                src="/images/agent_register_cutout.png"
                alt="شريك وأكاديمية تعليمية في مكان"
                className="block h-[490px] w-auto max-w-[92%] select-none object-contain object-bottom xl:h-[540px]"
              />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[185px]"
              style={{
                background:
                  "linear-gradient(to top, #FFFFFF 0%, rgba(255, 255, 255, 0.85) 38%, rgba(255, 255, 255, 0) 100%)",
              }}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
