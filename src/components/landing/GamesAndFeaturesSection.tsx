import Link from "next/link";
import {
  ParallaxIllustration,
  ScrollReveal,
  ScrollRevealItem,
  ScrollRevealStagger,
} from "./ScrollReveal";

function CheckCircleBadge() {
  return (
    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EBF3FA] text-[#3F72AF]">
      <svg
        className="h-[13px] w-[13px]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
  );
}

const STEPS = [
  {
    num: "01",
    title: "اختر المادة وشاهد الفيديو التعريفي",
    desc: "تعرّف على أسلوب المدرس قبل التسجيل.",
    active: true,
  },
  {
    num: "02",
    title: "أنشئ حسابك في أقل من دقيقة",
    desc: "حساب فوري للطالب وولي الأمر، وتسجيل مخصص للمدرس والوكيل.",
  },
  {
    num: "03",
    title: "اعرض الأسعار المعتمدة بوضوح",
    desc: "فور تسجيل الدخول تظهر لك أسعار الحصص المعتمدة لكل مدرس.",
  },
  {
    num: "04",
    title: "اربط حساب الطالب بولي الأمر",
    desc: "أضف كود الطالب لربط الحساب وإدارته من لوحة ولي الأمر.",
  },
];

export function GamesAndFeaturesSection() {
  return (
    <>
      {/* SECTION 5 — EDUCATIONAL GAMES 3-ROW ALTERNATING ZIG-ZAG */}
      <section
        id="games"
        className="mx-auto w-full max-w-[1180px] px-4 py-16 md:px-6"
      >
        <ScrollReveal>
          <header className="mb-14 flex flex-col items-center gap-3 text-center">
            <h2 className="text-[28px] font-bold leading-[1.3] text-[#112D4E] text-balance sm:text-[34px]">
              ألعاب تعليمية تحوّل المذاكرة إلى متعة حقيقية
            </h2>
            <p className="text-[16px] leading-[1.6] text-[#52657A] text-pretty">
              تحديات وأنشطة تفاعلية مصممة لكل مرحلة دراسية لتثبيت الفهم وتحفيز
              الاستمرار.
            </p>
          </header>
        </ScrollReveal>

        <div className="flex flex-col gap-16">
          {/* ROW 1 */}
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="flex flex-col items-start text-right">
              <span className="rounded-full bg-[#EBF3FA] px-[14px] py-[6px] text-[13px] font-semibold text-[#3F72AF]">
                التأسيس والابتدائي
              </span>
              <h3 className="mt-4 text-[26px] font-bold leading-[1.35] text-[#112D4E]">
                ألعاب سمسم للغات
              </h3>
              <p className="mt-3 max-w-[490px] text-[15px] leading-[1.7] text-[#475569]">
                شخصيات تفاعلية محبوبة تساعد الطفل على نطق الحروف وتكوين الكلمات
                بالعربية والإنجليزية عبر قصص ومواقف يومية قصيرة.
              </p>
              <ul className="mt-5 flex flex-col gap-[10px]">
                <li className="flex items-center gap-[10px] text-[14px] font-semibold text-[#112D4E]">
                  <CheckCircleBadge />
                  <span>نطق سليم ومفردات أساسية بالعربية والإنجليزية</span>
                </li>
                <li className="flex items-center gap-[10px] text-[14px] font-semibold text-[#112D4E]">
                  <CheckCircleBadge />
                  <span>مناسبة لسن التأسيس والصفوف الأولى</span>
                </li>
              </ul>
            </div>

            <ParallaxIllustration
              className="relative flex h-[380px] items-center justify-center overflow-hidden rounded-[28px] p-6 shadow-[0_20px_48px_rgba(17,45,78,0.08)]"
              style={{
                background: "linear-gradient(180deg, #DCE9F7 0%, #F4F9FC 100%)",
              }}
            >
              <img
                src="/images/sesame_games_vector.png"
                alt="شخصيات تعليمية تتفاعل مع مكعبات الحروف"
                className="h-full w-auto object-contain"
              />
            </ParallaxIllustration>
          </div>

          {/* ROW 2 */}
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <ParallaxIllustration
              className="relative order-2 flex h-[380px] items-center justify-center overflow-hidden rounded-[28px] p-6 shadow-[0_20px_48px_rgba(17,45,78,0.08)] lg:order-1"
              style={{
                background: "linear-gradient(180deg, #FDF1C7 0%, #FFFDF5 100%)",
              }}
            >
              <img
                src="/images/parent_study_vector.png"
                alt="تحديات الرياضيات والعلوم التفاعلية"
                className="h-full w-auto object-contain"
              />
              <div className="absolute top-5 right-5 inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/80 px-[14px] py-2 text-[13px] font-bold text-[#112D4E] shadow-[0_8px_24px_rgba(17,45,78,0.10)] backdrop-blur-md">
                <span aria-hidden="true">⚡</span>
                <span>تحدّي 60 ثانية</span>
              </div>
            </ParallaxIllustration>

            <div className="order-1 flex flex-col items-start text-right lg:order-2">
              <span className="rounded-full bg-[#FEF6DC] px-[14px] py-[6px] text-[13px] font-semibold text-[#9A6B12]">
                الابتدائي والإعدادي
              </span>
              <h3 className="mt-4 text-[26px] font-bold leading-[1.35] text-[#112D4E]">
                تحديات تنافسية في الرياضيات والعلوم
              </h3>
              <p className="mt-3 max-w-[490px] text-[15px] leading-[1.7] text-[#475569]">
                مسابقات ذهنية قصيرة وموقّتة تنمّي سرعة البديهة وتثبّت القواعد
                والمعادلات بأسلوب تحدٍّ ممتع يشجّع الطالب على المحاولة.
              </p>
              <ul className="mt-5 flex flex-col gap-[10px]">
                <li className="flex items-center gap-[10px] text-[14px] font-semibold text-[#112D4E]">
                  <CheckCircleBadge />
                  <span>تدرّج تلقائي يناسب مستوى الصف الدراسي</span>
                </li>
                <li className="flex items-center gap-[10px] text-[14px] font-semibold text-[#112D4E]">
                  <CheckCircleBadge />
                  <span>نتائج فورية وتصحيح مبسّط لكل خطأ</span>
                </li>
              </ul>
            </div>
          </div>

          {/* ROW 3 */}
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="flex flex-col items-start text-right">
              <span className="rounded-full bg-[#E5F6EE] px-[14px] py-[6px] text-[13px] font-semibold text-[#1E7E55]">
                النقاط والجوائز
              </span>
              <h3 className="mt-4 text-[26px] font-bold leading-[1.35] text-[#112D4E]">
                نقاط وأوسمة وجوائز تحفّز الاستمرار
              </h3>
              <p className="mt-3 max-w-[490px] text-[15px] leading-[1.7] text-[#475569]">
                مع كل مرحلة ينهيها الطالب يجمع نقاطاً وأوسمة تقدير حقيقية ترفع
                ترتيبه وتكافئ التزامه الأسبوعي بالمذاكرة.
              </p>
              <ul className="mt-5 flex flex-col gap-[10px]">
                <li className="flex items-center gap-[10px] text-[14px] font-semibold text-[#112D4E]">
                  <CheckCircleBadge />
                  <span>أوسمة إنجاز لكل وحدة دراسية مكتملة</span>
                </li>
                <li className="flex items-center gap-[10px] text-[14px] font-semibold text-[#112D4E]">
                  <CheckCircleBadge />
                  <span>جوائز تشجيعية للطلاب الملتزمين أسبوعياً</span>
                </li>
              </ul>
            </div>

            <ParallaxIllustration
              className="relative flex h-[380px] items-center justify-center overflow-hidden rounded-[28px] p-6 shadow-[0_20px_48px_rgba(17,45,78,0.08)]"
              style={{
                background: "linear-gradient(180deg, #DDF2E9 0%, #F4FAF7 100%)",
              }}
            >
              <img
                src="/images/verified_shield_vector.png"
                alt="أوسمة وجوائز تحفّز الطالب على الاستمرار"
                className="h-[88%] w-auto object-contain mix-blend-multiply"
              />
            </ParallaxIllustration>
          </div>
        </div>
      </section>

      {/* SECTION 6 — PLATFORM FEATURES & SMART LEARNING TOOLS (3x2 BENTO GRID) */}
      <section
        id="features"
        className="mx-auto w-full max-w-[1200px] px-4 md:px-6"
      >
        <ScrollReveal>
          <header className="mb-9 flex flex-col items-start gap-2">
            <h2 className="text-[28px] font-bold leading-[1.3] text-[#112D4E] text-balance sm:text-[34px]">
              أدوات مخصصة لكل دور في مكان
            </h2>
            <p className="text-[16px] leading-[1.6] text-[#52657A] text-pretty">
              تجربة واضحة ومخصصة للطالب وولي الأمر والمدرس والوكيل.
            </p>
          </header>
        </ScrollReveal>

        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* Card 1: Live Classrooms */}
          <article className="flex min-h-[395px] flex-col justify-between gap-5 rounded-[24px] border border-[#112D4E]/6 bg-white p-7 shadow-[0_1px_3px_rgba(17,45,78,0.04),0_16px_40px_-12px_rgba(17,45,78,0.06)]">
            <div
              className="relative flex aspect-[4/3] w-full shrink-0 items-end justify-center overflow-hidden rounded-[16px] pt-3"
              style={{
                background: "linear-gradient(180deg, #5E90CA 0%, #E9F2FB 100%)",
              }}
            >
              <img
                src="/images/live_classroom_vector.png"
                alt="فصول مباشرة وسبورة تفاعلية"
                className="h-full w-auto object-contain object-bottom"
              />
            </div>
            <div className="flex flex-1 flex-col items-start gap-1">
              <span className="rounded-full bg-[#EBF3FA] px-3 py-1 text-[12px] font-semibold text-[#112D4E]">
                للمدرس والطالب
              </span>
              <h3 className="text-[19px] font-bold leading-[1.35] text-[#112D4E]">
                فصول مباشرة وسبورة تفاعلية
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#52657A]">
                شرح حي بأدوات رسم هندسي وتفاعل مباشر بالصوت والصورة.
              </p>
            </div>
          </article>

          {/* Card 2: AI Robot Assistant */}
          <article
            className="relative flex min-h-[395px] flex-col justify-start overflow-hidden rounded-[24px] border border-[#112D4E]/6 p-7 shadow-[0_1px_3px_rgba(17,45,78,0.04),0_16px_40px_-12px_rgba(17,45,78,0.06)]"
            style={{
              background: "linear-gradient(180deg, #EBF3FA 0%, #F7FAFE 100%)",
            }}
          >
            <div className="relative z-10 flex flex-col items-start gap-1">
              <span className="rounded-full bg-white/90 px-3 py-1 text-[12px] font-semibold text-[#112D4E]">
                للطالب
              </span>
              <h3 className="mt-1 text-[20px] font-bold leading-[1.35] text-[#112D4E]">
                المساعد الذكي وتصحيح الواجبات
              </h3>
              <p className="text-[14.5px] leading-[1.65] text-[#52657A]">
                توجيه خطوة بخطوة يشرح المفاهيم ويساعد الطالب على فهم الحل.
              </p>
            </div>
            <img
              src="/images/ai_robot_vector.png"
              alt="روبوت مكان التعليمي الذكي"
              className="pointer-events-none absolute bottom-2 left-4 h-[205px] w-auto select-none object-contain object-bottom"
            />
          </article>

          {/* Card 3: Study Library */}
          <article className="flex min-h-[395px] flex-col justify-between gap-5 rounded-[24px] border border-[#112D4E]/6 bg-white p-7 shadow-[0_1px_3px_rgba(17,45,78,0.04),0_16px_40px_-12px_rgba(17,45,78,0.06)]">
            <div
              className="relative flex aspect-[4/3] w-full shrink-0 items-end justify-center overflow-hidden rounded-[16px] p-3"
              style={{
                background: "linear-gradient(180deg, #E8C86A 0%, #FDF8EA 100%)",
              }}
            >
              <img
                src="/images/study_library_vector.png"
                alt="مكتبة الملازم والملخصات"
                className="h-full w-auto object-contain object-bottom"
              />
            </div>
            <div className="flex flex-1 flex-col items-start gap-1">
              <span className="rounded-full bg-[#F4F6FA] px-3 py-1 text-[12px] font-semibold text-[#112D4E]">
                للطالب
              </span>
              <h3 className="text-[19px] font-bold leading-[1.35] text-[#112D4E]">
                مكتبة الملازم والملخصات
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#52657A]">
                ملفات منظمة ومفهرسة حسب المادة والمنهج للمراجعة السريعة.
              </p>
            </div>
          </article>

          {/* Card 4: Student Code Pass */}
          <article
            className="relative flex min-h-[395px] flex-col justify-start overflow-hidden rounded-[24px] border border-[#112D4E]/6 p-7 shadow-[0_1px_3px_rgba(17,45,78,0.04),0_16px_40px_-12px_rgba(17,45,78,0.06)]"
            style={{
              background: "linear-gradient(180deg, #E8EEF6 0%, #F5F8FC 100%)",
            }}
          >
            <div className="relative z-10 flex flex-col items-start gap-1">
              <span className="rounded-full bg-white/90 px-3 py-1 text-[12px] font-semibold text-[#112D4E]">
                للطالب
              </span>
              <h3 className="mt-1 text-[20px] font-bold leading-[1.35] text-[#112D4E]">
                دخول الطالب بالكود الشخصي
              </h3>
              <p className="text-[14.5px] leading-[1.65] text-[#52657A]">
                تسجيل دخول مباشر بكود الطالب الخاص دون الحاجة لبريد إلكتروني.
              </p>
            </div>
            <img
              src="/images/student_pass_key_vector.png"
              alt="بطاقة كود الطالب والمفتاح الذهبي"
              className="pointer-events-none absolute -bottom-1 left-3 h-[215px] w-auto select-none object-contain mix-blend-multiply"
            />
          </article>

          {/* Card 5: Parent Dashboard */}
          <article className="flex min-h-[395px] flex-col justify-between gap-5 rounded-[24px] border border-[#112D4E]/6 bg-white p-7 shadow-[0_1px_3px_rgba(17,45,78,0.04),0_16px_40px_-12px_rgba(17,45,78,0.06)]">
            <div
              className="relative flex aspect-[4/3] w-full shrink-0 items-end justify-center overflow-hidden rounded-[16px] pt-3"
              style={{
                background: "linear-gradient(180deg, #EE8EA9 0%, #FCEBF0 100%)",
              }}
            >
              <img
                src="/images/parent_child_vector.png"
                alt="لوحة ولي الأمر"
                className="h-full w-auto object-contain object-bottom"
              />
            </div>
            <div className="flex flex-1 flex-col items-start gap-1">
              <span className="rounded-full bg-[#ECF8F2] px-3 py-1 text-[12px] font-semibold text-[#14532D]">
                لولي الأمر
              </span>
              <h3 className="text-[19px] font-bold leading-[1.35] text-[#112D4E]">
                لوحة ولي الأمر
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#52657A]">
                ربط حسابات الأبناء، استعراض أسعار الحصص المعتمدة، ومتابعة مستواهم
                من مكان واحد.
              </p>
            </div>
          </article>

          {/* Card 6: Verified Partner Portal */}
          <article
            className="relative flex min-h-[395px] flex-col justify-start overflow-hidden rounded-[24px] border border-[#112D4E]/6 p-7 shadow-[0_1px_3px_rgba(17,45,78,0.04),0_16px_40px_-12px_rgba(17,45,78,0.06)]"
            style={{
              background: "linear-gradient(180deg, #E9F6F0 0%, #F5FBF8 100%)",
            }}
          >
            <div className="relative z-10 flex flex-col items-start gap-1">
              <span className="rounded-full bg-white/90 px-3 py-1 text-[12px] font-semibold text-[#14532D]">
                للوكلاء والأكاديميات
              </span>
              <h3 className="mt-1 text-[20px] font-bold leading-[1.35] text-[#112D4E]">
                بوابة الوكلاء والأكاديميات
              </h3>
              <p className="text-[14.5px] leading-[1.65] text-[#52657A]">
                إدارة ترشيح المدرسين ومتابعة حالة الاعتماد والتفعيل من مكان واحد.
              </p>
            </div>
            <img
              src="/images/verified_shield_vector.png"
              alt="شارة اعتماد الوكلاء والأكاديميات"
              className="pointer-events-none absolute -bottom-1 left-4 h-[210px] w-auto select-none object-contain mix-blend-multiply"
            />
          </article>
        </div>

        <div className="mt-9 flex justify-center">
          <Link
            href="/register"
            className="inline-flex h-[52px] items-center justify-center gap-3 rounded-full bg-[#112D4E] pr-6 pl-2.5 text-[15px] font-bold text-white shadow-[0_12px_28px_rgba(17,45,78,0.18)] transition-colors duration-150 hover:bg-[#3F72AF]"
          >
            <span>اختر دورك وابدأ الآن</span>
            <span
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/16"
              aria-hidden="true"
            >
              ←
            </span>
          </Link>
        </div>
      </section>

      {/* SECTION 7 — HOW MAKAN WORKS */}
      <section
        id="how-it-works"
        className="mx-auto w-full max-w-[1200px] px-4 py-[72px] md:px-6"
      >
        <ScrollReveal>
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[1.18fr_1fr]">
          <div className="flex flex-col items-start">
            <header className="mb-7 flex flex-col items-start">
              <h2 className="text-[28px] font-bold leading-[1.3] text-[#112D4E] sm:text-[32px]">
                كيف تبدأ في مكان؟
              </h2>
            </header>

            <ol className="flex w-full flex-col">
              {STEPS.map((step, index) => (
                <li
                  key={step.num}
                  className={
                    step.active
                      ? "flex items-start gap-4 rounded-[16px] border-r-[3.5px] border-r-[#3F72AF] bg-[#EBF3FA] px-6 py-5"
                      : `flex items-start gap-4 bg-white px-6 py-[18px] ${
                          index === 1 ? "mt-2 rounded-t-[16px]" : ""
                        } ${
                          index === STEPS.length - 1
                            ? "rounded-b-[16px]"
                            : "border-b border-[#D5DCE6]"
                        }`
                  }
                >
                  <span
                    className={`shrink-0 pt-0.5 text-[32px] font-bold leading-none tabular-nums ${
                      step.active ? "text-[#3F72AF]" : "text-[#3F72AF]/30"
                    }`}
                    dir="ltr"
                  >
                    {step.num}
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3
                      className={`text-[17px] leading-[1.35] text-[#112D4E] ${
                        step.active ? "font-bold" : "font-semibold"
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p className="text-[14px] leading-[1.55] text-[#52657A]">
                      {step.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-6">
              <Link
                href="/register"
                className="inline-flex h-[50px] items-center justify-center gap-3 rounded-full bg-[#112D4E] pr-6 pl-2.5 text-[15px] font-bold text-white shadow-[0_12px_28px_rgba(17,45,78,0.18)] transition-colors duration-150 hover:bg-[#3F72AF]"
              >
                <span>إنشاء حساب</span>
                <span
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/16"
                  aria-hidden="true"
                >
                  ←
                </span>
              </Link>
            </div>
          </div>

          <div className="relative pb-4 pl-4">
            <div
              className="pointer-events-none absolute inset-0 -rotate-4 rounded-[28px] border border-[#EC7B9B]/22 bg-[#FBE8EE]"
              aria-hidden="true"
            />
            <div
              className="relative z-10 flex h-[460px] flex-col items-center justify-end overflow-hidden rounded-[28px] border border-white/35 px-6 pt-9 pb-0 shadow-[0_24px_48px_rgba(236,123,155,0.18)]"
              style={{
                background: "linear-gradient(180deg, #EC7B9B 0%, #FADCE5 100%)",
              }}
            >
              <img
                src="/images/parent_child_vector.png"
                alt="أم وابنتها تتابعان التقدّم الدراسي عبر الجهاز اللوحي"
                className="pointer-events-none block h-[400px] w-auto select-none object-contain object-bottom"
              />
            </div>
          </div>
          </div>
        </ScrollReveal>
      </section>

      {/* SECTION 8 — ROLE ENTRY CTA BAND */}
      <section
        id="role-entry"
        className="mx-auto w-full max-w-[1200px] px-4 md:px-6"
      >
        <ScrollRevealStagger className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
          <article className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-[24px] border border-[#112D4E]/6 bg-[#DDE7F3] p-9">
            <div className="relative z-10 flex flex-col gap-2 pl-28">
              <h2 className="text-[24px] font-bold leading-[1.35] text-[#112D4E]">
                هل أنت مدرس أو وكيل تعليمي؟
              </h2>
              <p className="text-[15px] leading-[1.65] text-[#52657A]">
                أنشئ ملفك في دليل مكان وشارك فيديوك التعريفي وأسعارك، أو سجّل
                كوكيل لترشيح المدرسين.
              </p>
            </div>
            <div className="relative z-10 flex flex-wrap items-center gap-5">
              <Link
                href="/teacher/register"
                className="inline-flex h-[46px] items-center justify-center rounded-[12px] bg-[#3F72AF] px-6 text-[14.5px] font-bold text-white transition-colors duration-150 hover:bg-[#112D4E]"
              >
                التسجيل كمدرس
              </Link>
              <Link
                href="/agent/register"
                className="text-[14.5px] font-semibold text-[#112D4E] transition-colors hover:text-[#3F72AF] hover:underline"
              >
                التسجيل كوكيل
              </Link>
            </div>
            <svg
              className="pointer-events-none absolute -bottom-5 -left-4 h-[144px] w-[144px] -rotate-6 select-none text-[#3F72AF] opacity-[0.14]"
              viewBox="0 0 64 64"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="24" y="10" width="16" height="26" rx="8" />
              <path d="M16 28a16 16 0 0 0 32 0" />
              <path d="M32 44v10M22 54h20" />
              <path d="M27 20h10M27 26h10" />
            </svg>
          </article>

          <article className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-[24px] border border-[#112D4E]/6 bg-[#EEF4FB] p-9">
            <div className="relative z-10 flex flex-col gap-2 pl-28">
              <h2 className="text-[24px] font-bold leading-[1.35] text-[#112D4E]">
                جاهز لبدء التعلّم؟
              </h2>
              <p className="text-[15px] leading-[1.65] text-[#52657A]">
                أنشئ حساب طالب بكود شخصي فوري، أو سجّل كولي أمر لعرض الأسعار وربط
                حسابات أبنائك.
              </p>
            </div>
            <div className="relative z-10 flex flex-wrap items-center gap-5">
              <Link
                href="/student/register"
                className="inline-flex h-[46px] items-center justify-center rounded-[12px] border border-[#3F72AF] bg-white px-6 text-[14.5px] font-bold text-[#3F72AF] transition-colors duration-150 hover:bg-[#EBF3FA]"
              >
                التسجيل كطالب
              </Link>
              <Link
                href="/parent/register"
                className="text-[14.5px] font-semibold text-[#112D4E] transition-colors hover:text-[#3F72AF] hover:underline"
              >
                التسجيل كولي أمر
              </Link>
            </div>
            <svg
              className="pointer-events-none absolute -bottom-5 -left-4 h-[144px] w-[144px] -rotate-6 select-none text-[#3F72AF] opacity-[0.14]"
              viewBox="0 0 64 64"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M24 16v-3a8 8 0 0 1 16 0v3" />
              <rect x="14" y="16" width="36" height="36" rx="10" />
              <path d="M14 28h36" />
              <rect x="22" y="34" width="20" height="12" rx="4" />
              <path d="M28 28v6M36 28v6" />
            </svg>
          </article>
        </ScrollRevealStagger>
      </section>
    </>
  );
}
