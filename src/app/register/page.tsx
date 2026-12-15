import Link from "next/link";

interface RoleCardItem {
  id: string;
  href: string;
  title: string;
  description: string;
  ctaLabel: string;
  imageSrc: string;
  imageAlt: string;
  gradientClass: string;
}

const ROLE_CARDS: RoleCardItem[] = [
  {
    id: "student",
    href: "/student/register",
    title: "طالب",
    description:
      "تصفّح دليل المدرسين المعتمدين واحصل على كودك الشخصي للدخول الفوري.",
    ctaLabel: "التسجيل كطالب",
    imageSrc: "/images/student_register_cutout.png",
    imageAlt: "طالب يبتسم ويحمل دفتراً",
    gradientClass: "grad-student",
  },
  {
    id: "parent",
    href: "/parent/register",
    title: "ولي أمر",
    description:
      "استعرض أسعار الحصص المعتمدة واربط حسابات أبنائك لإدارتها من مكان واحد.",
    ctaLabel: "التسجيل كولي أمر",
    imageSrc: "/images/parent_register_cutout.png",
    imageAlt: "ولي أمر يبتسم ويحمل جهازاً لوحياً",
    gradientClass: "grad-parent",
  },
  {
    id: "teacher",
    href: "/teacher/register",
    title: "مدرس",
    description:
      "أنشئ ملفك في دليل المدرسين، أضف فيديوك التعريفي وأسعارك، وادعُ طلابك برابطك الخاص.",
    ctaLabel: "التسجيل كمدرس",
    imageSrc: "/images/teacher_register_cutout.png",
    imageAlt: "مدرس يبتسم ويحمل دفتراً وقلماً",
    gradientClass: "grad-teacher",
  },
  {
    id: "agent",
    href: "/agent/register",
    title: "وكيل",
    description:
      "سجّل المدرسين عبر رابط الإحالة الخاص بك وتابع حالة اعتمادهم من لوحتك.",
    ctaLabel: "التسجيل كوكيل",
    imageSrc: "/images/agent_register_cutout.png",
    imageAlt: "وكيل تعليمي يبتسم ويحمل ملفات",
    gradientClass: "grad-agent",
  },
];

function ArrowLeftIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5" />
      <path d="m11 18-6-6 6-6" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function MakanLogo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#112D4E] text-white shadow-sm">
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      </span>
      <span className="text-xl font-extrabold tracking-normal text-[#112D4E]">
        مكان
      </span>
    </span>
  );
}

export default function RegisterRoleChooserPage() {
  return (
    <div className="page-canvas">
      {/* Minimal Top Bar (76px height, transparent, centered 1240px container) */}
      <header className="flex h-[76px] w-full items-center">
        <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between px-6">
          <Link
            href="/"
            className="inline-flex items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue"
            aria-label="منصة مكان"
          >
            <MakanLogo />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-ink-slate transition-colors duration-150 hover:text-deep-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue"
          >
            <ArrowRightIcon />
            <span>العودة للرئيسية</span>
          </Link>
        </div>
      </header>

      {/* Main Centered Content */}
      <main className="flex w-full flex-1 flex-col items-center justify-center px-6 pt-6 pb-12">
        <h1 className="mb-9 text-center text-[28px] font-bold leading-snug text-deep-navy sm:text-[34px]">
          اختر نوع حسابك في مكان
        </h1>

        {/* 4-Column Color-Coded Role Card Grid (Strict RTL Order: Right to Left) */}
        <section
          className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          aria-label="أنواع الحسابات"
        >
          {ROLE_CARDS.map((card) => (
            <Link
              key={card.id}
              href={card.href}
              className="role-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue"
            >
              <div className={`visual-zone ${card.gradientClass}`}>
                <img
                  src={card.imageSrc}
                  alt={card.imageAlt}
                  className="portrait-cutout"
                />
                <div className="white-mist-fade" aria-hidden="true" />
              </div>

              <div className="content-zone">
                <div>
                  <h2 className="mb-2 text-[22px] font-bold leading-[32px] text-deep-navy">
                    {card.title}
                  </h2>
                  <p className="text-[14px] font-normal leading-[24px] text-ink-slate">
                    {card.description}
                  </p>
                </div>

                <div className="cta-pill">
                  <span>{card.ctaLabel}</span>
                  <span className="cta-circle" aria-hidden="true">
                    <ArrowLeftIcon />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </section>

        {/* Footer Escape Hatch */}
        <footer className="mt-8 text-center">
          <p className="text-[15px] font-normal text-ink-slate">
            <span>لديك حساب بالفعل؟</span>
            <Link
              href="/login"
              className="mr-1.5 rounded-sm font-bold text-primary-blue transition-colors duration-150 hover:text-deep-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue"
            >
              تسجيل الدخول
            </Link>
          </p>
        </footer>
      </main>
    </div>
  );
}
