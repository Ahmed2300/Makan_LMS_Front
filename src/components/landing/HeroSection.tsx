import Link from "next/link";
import { MakanLogo } from "./MakanLogo";

interface ShowcaseCard {
  id: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  containerClass: string;
  gradient: string;
  textColorClass: string;
  subtitleColorClass: string;
  imageClass: string;
}

const SHOWCASE_CARDS: ShowcaseCard[] = [
  {
    id: "parent-follow",
    title: "متابعة ولي الأمر",
    subtitle: "تواصل مباشر مع الأبناء",
    imageSrc: "/images/parent_study_vector.png",
    imageAlt: "أم وابنها يتابعان الدروس معاً عبر الحاسوب اللوحي",
    containerClass:
      "hidden xl:flex flex-col justify-between absolute bottom-[-42px] left-1/2 w-[238px] h-[360px] rounded-[28px] pt-[24px] pr-[44px] pl-[18px] pb-0 overflow-hidden z-30 -ml-[548px] -rotate-10 border border-white/30 shadow-[0_24px_48px_rgba(17,45,78,0.16)]",
    gradient: "linear-gradient(180deg, #EC7B9B 0%, #FADCE5 100%)",
    textColorClass: "text-white",
    subtitleColorClass: "text-white/90",
    imageClass: "h-[255px] w-auto object-contain object-bottom",
  },
  {
    id: "ai-assistant",
    title: "مساعد مكان الذكي",
    subtitle: "شرح وتلخيص فوري",
    imageSrc: "/images/ai_robot_vector.png",
    imageAlt: "روبوت مكان التعليمي الذكي يحمل كتاباً مفتوحاً ويلوح بيده",
    containerClass:
      "hidden xl:flex flex-col justify-between absolute bottom-[-42px] left-1/2 w-[238px] h-[360px] rounded-[28px] pt-[24px] px-[22px] pb-0 overflow-hidden z-30 ml-[310px] rotate-10 border border-white/30 shadow-[0_24px_48px_rgba(17,45,78,0.16)]",
    gradient: "linear-gradient(180deg, #BFE3D3 0%, #F2FAF6 100%)",
    textColorClass: "text-[#112D4E]",
    subtitleColorClass: "text-[#2D5A47]",
    imageClass:
      "h-[268px] w-auto max-w-none object-contain object-bottom -rotate-4 translate-x-1.5",
  },
  {
    id: "sesame-games",
    title: "ألعاب سمسم للغات",
    subtitle: "عربي وإنجليزي باللعب",
    imageSrc: "/images/sesame_games_vector.png",
    imageAlt: "دميتان تعليميتان تحملان مكعبات الحروف",
    containerClass:
      "hidden md:flex flex-col justify-between absolute bottom-[-18px] left-1/2 w-[258px] h-[386px] rounded-[28px] pt-[24px] pr-[48px] pl-[20px] pb-0 overflow-hidden z-40 -ml-[356px] -rotate-5 border border-white/30 shadow-[0_24px_48px_rgba(17,45,78,0.16)]",
    gradient: "linear-gradient(180deg, #B8CCE8 0%, #EFF5FD 100%)",
    textColorClass: "text-[#112D4E]",
    subtitleColorClass: "text-[#3B5578]",
    imageClass: "h-[260px] w-auto object-contain object-bottom",
  },
  {
    id: "live-lessons",
    title: "دروس مباشرة ومتابعة",
    subtitle: "تجربة تعليمية هادئة",
    imageSrc: "/images/parent_child_vector.png",
    imageAlt: "أم وابنتها تبتسمان مع الحاسوب اللوحي والدفتر",
    containerClass:
      "hidden md:flex flex-col justify-between absolute bottom-[-18px] left-1/2 w-[258px] h-[386px] rounded-[28px] pt-[24px] px-[22px] pb-0 overflow-hidden z-40 ml-[98px] rotate-5 border border-white/30 shadow-[0_24px_48px_rgba(17,45,78,0.22)]",
    gradient: "linear-gradient(180deg, #0D223C 0%, #2B4E7C 100%)",
    textColorClass: "text-white",
    subtitleColorClass: "text-white/80",
    imageClass: "h-[265px] w-auto object-contain object-bottom",
  },
  {
    id: "certified-teachers",
    title: "نخبة المدرسين المعتمدين",
    subtitle: "فيديوهات تعريفية حقيقية",
    imageSrc: "/images/teacher_female_vector.png",
    imageAlt: "معلمة مبتسمة ترتدي حجاباً ناعماً وسترة كحلية وتحمل كتاباً",
    containerClass:
      "relative z-50 w-[290px] h-[410px] rounded-[28px] pt-[26px] px-[24px] pb-0 flex flex-col justify-between overflow-hidden border border-white/30 shadow-[0_24px_48px_rgba(17,45,78,0.24)]",
    gradient: "linear-gradient(180deg, #27538A 0%, #689BD2 100%)",
    textColorClass: "text-white",
    subtitleColorClass: "text-white/85",
    imageClass: "h-[298px] w-auto object-contain object-bottom",
  },
];

export function HeroSection() {
  return (
    <div className="relative overflow-hidden bg-[#F9F7F7]">
      {/* Soft Editorial Cloudy Sky Background */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 65% 45% at 50% 0%, #D8E6F5 0%, #DBE2EF 45%, #F9F7F7 100%)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 42% 28% at 86% 8%, rgba(255, 255, 255, 0.72) 0%, rgba(249, 247, 247, 0.25) 55%, rgba(249, 247, 247, 0) 100%), radial-gradient(ellipse 58% 36% at 50% 24%, rgba(255, 255, 255, 0.66) 0%, rgba(249, 247, 247, 0.22) 60%, rgba(249, 247, 247, 0) 100%)",
          }}
        />
      </div>

      {/* Delicate 36px Architectural Grid */}
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(63, 114, 175, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(63, 114, 175, 0.08) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />

      {/* SECTION 1 — FLOATING-PILL NAVBAR */}
      <header className="relative z-30 px-4 pt-6 md:px-6">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-2">
          <Link
            href="#top"
            className="inline-flex shrink-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3F72AF]"
            aria-label="منصة مكان التعليمية"
          >
            <MakanLogo size="lg" />
          </Link>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden h-[48px] items-center gap-[28px] rounded-full border border-[#D5DCE6] bg-white px-[28px] shadow-[0_10px_28px_rgba(17,45,78,0.05)] md:inline-flex"
          >
            <a
              href="#directory"
              className="whitespace-nowrap text-[14px] font-semibold text-[#112D4E] transition-colors duration-150 hover:text-[#3F72AF]"
            >
              دليل المدرسين
            </a>
            <a
              href="#games"
              className="whitespace-nowrap text-[14px] font-semibold text-[#112D4E] transition-colors duration-150 hover:text-[#3F72AF]"
            >
              الألعاب
            </a>
            <a
              href="#features"
              className="whitespace-nowrap text-[14px] font-semibold text-[#112D4E] transition-colors duration-150 hover:text-[#3F72AF]"
            >
              المساعد الذكي
            </a>
            <a
              href="#achievements"
              className="whitespace-nowrap text-[14px] font-semibold text-[#112D4E] transition-colors duration-150 hover:text-[#3F72AF]"
            >
              إنجازاتنا
            </a>
          </nav>

          <div className="inline-flex h-[48px] shrink-0 items-center rounded-full border border-[#D5DCE6] bg-white p-1 shadow-[0_8px_24px_rgba(17,45,78,0.05)]">
            <Link
              href="/login"
              className="inline-flex h-[40px] items-center justify-center whitespace-nowrap px-[14px] text-[14px] font-semibold text-[#112D4E] transition-colors duration-150 hover:text-[#3F72AF] sm:px-[18px]"
            >
              تسجيل الدخول
            </Link>
            <Link
              href="/register"
              className="inline-flex h-[40px] items-center justify-center whitespace-nowrap rounded-full bg-[#3F72AF] px-[16px] text-[14px] font-bold text-white transition-colors duration-150 hover:bg-[#112D4E] sm:px-[20px]"
            >
              إنشاء حساب
            </Link>
          </div>
        </div>
      </header>

      {/* SECTION 2 — EDITORIAL HERO HEADER & LAYERED 5-CARD SHOWCASE DECK */}
      <section className="relative z-10 mx-auto w-full max-w-[1260px] px-4 pt-8 pb-0 md:px-6">
        <div className="mx-auto flex max-w-[880px] flex-col items-center text-center">
          <h1 className="text-[32px] font-extrabold leading-[1.28] text-[#112D4E] text-balance sm:text-[42px] lg:text-[54px] lg:leading-[1.24]">
            مكانك الأذكى للتعلّم
            <br />
            والمتابعة مع{" "}
            <span className="relative inline-block">
              نخبة المدرسين
              <svg
                className="pointer-events-none absolute -bottom-2.5 right-0 h-[14px] w-full"
                viewBox="0 0 260 14"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M4 10.5C78 3.5 182 2.5 256 9.5"
                  stroke="#E8C86A"
                  strokeWidth={4}
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-[22px] max-w-[680px] text-[16px] font-normal leading-[1.6] text-[#4B607F] text-pretty sm:text-[17px]">
            دليل مدرسين معتمدين، ألعاب تعليمية، ومساعد ذكي لمتابعة أبنائك في مكان
            واحد.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#directory"
              className="inline-flex h-[50px] items-center justify-center gap-2 rounded-full bg-[#3F72AF] px-8 text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(63,114,175,0.22)] transition-colors duration-150 hover:bg-[#112D4E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#112D4E]"
            >
              <span>استكشف المدرسين الآن</span>
              <svg
                className="h-[18px] w-[18px] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 12H5" />
                <path d="M11 6l-6 6 6 6" />
              </svg>
            </a>

            <Link
              href="/login"
              className="inline-flex h-[50px] items-center justify-center gap-2 rounded-full border border-[#D5DCE6] bg-white px-6 text-[15px] font-semibold text-[#112D4E] transition-colors duration-150 hover:border-[#3F72AF] hover:bg-[#DBE2EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3F72AF]"
            >
              <svg
                className="h-[18px] w-[18px] shrink-0 text-[#3F72AF]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="7.5" cy="15.5" r="4.5" />
                <path d="M11 12l9-9" />
                <path d="M17 6l3 3" />
                <path d="M14.5 8.5l2.5 2.5" />
              </svg>
              <span>دخول الطالب بالكود</span>
            </Link>
          </div>
        </div>

        {/* SYMMETRICAL 5-CARD FANNED ARC SHOWCASE DECK */}
        <div className="relative mx-auto mt-8 w-full max-w-[1200px]">
          <div className="relative flex min-h-[430px] items-end justify-center pt-10 md:min-h-[470px]">
            {SHOWCASE_CARDS.map((card) => (
              <div
                key={card.id}
                className={card.containerClass}
                style={{ background: card.gradient }}
              >
                <div className="relative z-10 flex flex-col items-start gap-[3px]">
                  <h2
                    className={`text-[19px] font-bold leading-[1.25] ${card.textColorClass}`}
                  >
                    {card.title}
                  </h2>
                  <p
                    className={`text-[12.5px] font-normal leading-[1.4] ${card.subtitleColorClass}`}
                  >
                    {card.subtitle}
                  </p>
                </div>

                <div className="pointer-events-none relative mt-auto flex h-[290px] items-end justify-center select-none">
                  <img
                    src={card.imageSrc}
                    alt={card.imageAlt}
                    className={`relative z-10 block drop-shadow-[0_16px_24px_rgba(17,45,78,0.22)] ${card.imageClass}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOFT BOTTOM EDGE ATMOSPHERIC FADE */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[120px]"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(to top, #F9F7F7 0%, rgba(249, 247, 247, 0.72) 48%, rgba(249, 247, 247, 0) 100%)",
        }}
      />

      {/* FOREGROUND ATMOSPHERIC BOTTOM MIST FADE */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[60] h-[88px]"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(to top, #F9F7F7 0%, rgba(249, 247, 247, 0.72) 35%, rgba(249, 247, 247, 0.22) 70%, rgba(249, 247, 247, 0) 100%)",
        }}
      />
    </div>
  );
}
