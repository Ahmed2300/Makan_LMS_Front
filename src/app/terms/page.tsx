import type { Metadata } from "next";
import Link from "next/link";
import { MakanLogo } from "@/components/landing/MakanLogo";
import { FooterSection } from "@/components/landing/FooterSection";

export const metadata: Metadata = {
  title: "الشروط والأحكام — منصة مكان التعليمية",
  description:
    "شروط الاستخدام والأحكام القانونية لمنصة مكان التعليمية (makanedu.com) لجميع الأدوار: الزائر، ولي الأمر، الطالب، المدرس، والوكيل التعليمي.",
};

const SECTIONS = [
  { id: "sec-1", title: "1. التعريفات ومن نحن" },
  { id: "sec-2", title: "2. القبول والأهلية وبوابة السن" },
  { id: "sec-3", title: "3. طبيعة المنصة واستقلالية المدرس" },
  { id: "sec-4", title: "4. الحسابات والأمان" },
  { id: "sec-5", title: "5. المراجعة والاعتماد والـ KYC" },
  { id: "sec-6", title: "6. شفافية الأسعار والرسوم" },
  { id: "sec-7", title: "7. المدفوعات وتقسيم المستحقات (المرحلة 2)" },
  { id: "sec-8", title: "8. الإلغاء والاسترداد والنزاعات" },
  { id: "sec-9", title: "9. الإحالات والعمولات وأوضاع الصرف" },
  { id: "sec-10", title: "10. السلوك المحظور ومنع التحايل" },
  { id: "sec-11", title: "11. سلامة الطفل وحماية القُصّر" },
  { id: "sec-12", title: "12. المحتوى والملكية الفكرية" },
  { id: "sec-13", title: "13. خدمات الأطراف الثالثة" },
  { id: "sec-14", title: "14. التعليق والإنهاء" },
  { id: "sec-15", title: "15. إخلاء وسقف المسؤولية" },
  { id: "sec-16", title: "16. الخصوصية والتعديلات والقانون" },
  { id: "sec-17", title: "17. الملاحق الخاصة بكل دور" },
];

export default function TermsPage() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F9F7F7] text-[#112D4E]">
      <header className="sticky top-0 z-30 border-b border-[#E8EDF4] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link href="/">
            <MakanLogo />
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/privacy"
              className="text-xs font-semibold text-[#4B607F] transition-colors hover:text-[#112D4E]"
            >
              سياسة الخصوصية
            </Link>
            <Link
              href="/"
              className="text-xs font-bold text-[#3F72AF] transition-colors hover:text-[#112D4E]"
            >
              العودة للرئيسية ←
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 space-y-6">
        {/* Hero Card */}
        <section className="rounded-[28px] border border-[#E2E7F0] bg-white p-7 sm:p-10 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center rounded-full bg-[#EEF2F7] px-3.5 py-1 text-xs font-bold text-[#3F72AF]">
              الإصدار 1.1 · ساري من 18 ديسمبر 2026
            </span>
            <span className="text-xs font-medium text-[#5A6B7C]">
              تخضع لقوانين جمهورية مصر العربية
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#112D4E]">
            الشروط والأحكام — منصة مكان التعليمية (makanedu.com)
          </h1>

          <div className="rounded-2xl border border-[#3F72AF]/20 bg-[#F4F8FD] p-5 space-y-2">
            <p className="text-sm font-bold text-[#112D4E]">
              ملخص سريع لولي الأمر والمستخدم (باختصار):
            </p>
            <p className="text-sm leading-relaxed text-[#334E68]">
              «مكان» سوق تعليمي تقني يربط بين الوكلاء والمدرسين وأولياء الأمور
              والطلاب. التسجيل حالياً مجاني ولا يوجد دفع إلكتروني داخل المنصة في
              المرحلة الأولى؛ وعند تفعيل الدفع لاحقاً ستصلك إشعارات واضحة وموافقة
              مستقلة قبل أي اشتراك. الأطفال دون 16 عاماً لا يسجّلون وحدهم بل عبر
              ولي الأمر فقط. يُطلب من المدرسين والوكلاء مستندات إثبات الهوية (بما
              فيها بطاقة الرقم القومي) للتحقق من صحتهم ولاستيفاء متطلبات «اعرف
              عميلك» (KYC) لدى بوابة الدفع المرخّصة لتقسيم المستحقات لاحقاً. صفة
              «معتمد» تعني مراجعة إدارية داخل «مكان» وليست اعتماداً من وزارة
              التربية والتعليم.
            </p>
          </div>

          {/* Quick TOC */}
          <nav aria-label="فهرس الشروط والأحكام" className="pt-2">
            <p className="mb-2.5 text-xs font-bold text-[#4B607F]">
              محتويات الشروط:
            </p>
            <div className="flex flex-wrap gap-2">
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="rounded-full border border-[#E2E7F0] bg-[#F9FBFD] px-3 py-1.5 text-xs font-medium text-[#334E68] transition-colors hover:border-[#3F72AF] hover:text-[#112D4E]"
                >
                  {s.title}
                </a>
              ))}
            </div>
          </nav>
        </section>

        {/* Body Sections */}
        <article className="rounded-[28px] border border-[#E2E7F0] bg-white p-7 sm:p-10 shadow-2xs space-y-10 text-sm leading-relaxed text-[#334E68]">
          {/* Section 1 */}
          <section id="sec-1" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              1. التعريفات ومن نحن
            </h2>
            <p>
              تدير وتملك منصة مكان التعليمية (<span dir="ltr">makanedu.com</span>)
              الجهة المشغّلة للمنصة في جمهورية مصر العربية، وتُعد النسخة العربية هي
              المرجع القانوني الملزم في التفسير والتنفيذ. وتشمل الأدوار داخل
              المنصة: <strong>الزائر (Guest)</strong>،{" "}
              <strong>ولي الأمر (PAR-XXXX)</strong>،{" "}
              <strong>الطالب (STD-XXXX)</strong>،{" "}
              <strong>المدرس (MK-TXXX / AGXXXX-TXXX)</strong>، و
              <strong>الوكيل التعليمي / الأكاديمية (AG-XXXX)</strong>.
            </p>
            <ul className="list-disc space-y-1 pr-5">
              <li>
                <strong>المرحلة الأولى:</strong> الوضع التشغيلي الحالي للمنصة دون
                تحصيل مدفوعات إلكترونية أونلاين داخل الموقع.
              </li>
              <li>
                <strong>المرحلة الثانية:</strong> المرحلة اللاحقة بعد تفعيل بوابة
                الدفع الإلكتروني المرخّصة لبيع باقات الحصص وتتبعها وتقسيم وتسوية
                المستحقات آلياً (Split Payment).
              </li>
            </ul>
          </section>

          {/* Section 2 */}
          <section id="sec-2" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              2. القبول والأهلية وبوابة السن
            </h2>
            <ul className="list-disc space-y-1.5 pr-5">
              <li>
                <strong>الموافقة الصريحة:</strong> بإنشائك حساباً وتحديد مربع
                الموافقة المستقل، فإنك توافق على الالتزام بهذه الشروط وتقرّ بصحة
                بياناتك.
              </li>
              <li>
                <strong>بوابة السن (دون 16 عاماً):</strong> يُحظر على من هم دون 16
                عاماً التسجيل المستقل. يجب على ولي الأمر إنشاء حسابهم وإدارته من
                لوحته.
              </li>
              <li>
                <strong>الفئة العمرية (16–17 عاماً):</strong> يُسمح لمن أتم 16
                عاماً ولم يبلغ 18 عاماً بإنشاء حساب مجاني للتصفح في المرحلة
                الأولى مع إقراره بإخطار ولي أمره. في المرحلة الثانية، يُحظر إبرام
                أي اشتراك أو التزام مالي إلا عبر حساب ولي الأمر المرتبط أو
                بموافقته الصريحة.
              </li>
              <li>
                <strong>الأهلية الكاملة:</strong> يُشترط في ولي الأمر والمدرس
                والوكيل بلوغ سن الرشد القانوني (21 عاماً في مصر) والتمتع بالأهلية
                القانونية الكاملة للتعاقد.
              </li>
            </ul>
          </section>

          {/* Section 3 */}
          <section id="sec-3" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              3. ما هي منصة «مكان» وما ليست عليه
            </h2>
            <ul className="list-disc space-y-1.5 pr-5">
              <li>
                <strong>وسيط تقني فقط:</strong> توفر «مكان» بنية تقنية للعرض
                والبحث والربط والمراسلة وأدوات مساعدة للتنظيم.
              </li>
              <li>
                <strong>استقلالية المدرسين والوكلاء:</strong> يعمل كل من المدرس
                والوكيل بصفته متعاقداً مستقلاً ولا تربطه بـ «مكان» علاقة عمل أو
                تبعية وظيفية وفق قانون العمل المصري رقم 14 لسنة 2025.
              </li>
              <li>
                <strong>معنى صفة «معتمد»:</strong> تشير عبارة «مدرس معتمد» أو
                «وكيل معتمد» حصراً إلى اجتياز مراجعة إدارية داخلية ومراجعة مستندات
                الهوية لدى فريق «مكان»، ولا تعني اعتماداً حكومياً أو ترخيصاً من
                وزارة التربية والتعليم.
              </li>
              <li>
                <strong>عدم ضمان النتائج:</strong> لا تضمن «مكان» تحقيق درجات
                محددة أو نتائج دراسية معينة.
              </li>
            </ul>
          </section>

          {/* Section 4 */}
          <section id="sec-4" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              4. الحسابات والأمان
            </h2>
            <p>
              تلتزم بتقديم بيانات ومستندات صحيحة وسارية وعدم انتحال شخصية الغير،
              وحماية كلمة المرور وأكواد الدخول وعدم مشاركتها مع غير المصرح لهم
              (باستثناء صلاحية ولي الأمر في إدارة حساب ابنه وإعادة تعيين كلمة
              مروره). كما يُحظر التحايل على آليات التحقق الأمني للمنصة.
            </p>
          </section>

          {/* Section 5 */}
          <section id="sec-5" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              5. المراجعة والاعتماد والتحقق ومستندات «اعرف عميلك» (KYC)
            </h2>
            <ul className="list-disc space-y-1.5 pr-5">
              <li>
                <strong>عدم القبول التلقائي:</strong> يدخل حساب الوكيل والمدرس
                بعد التسجيل في حالة انتظار، ولا يُفعّل ولا يظهر المدرس في الدليل
                العام إلا بعد مراجعة الإدارة واعتمادها (ومكالمة التفعيل للوكيل).
              </li>
              <li>
                <strong>مستندات التحقق والـ KYC (للمدرسين والوكلاء):</strong>{" "}
                تلتزم بصفتك مدرساً أو وكيلاً/أكاديمية بتقديم صورة بطاقة الرقم
                القومي السارية (أو جواز السفر) ومستندات المؤهل أو النشاط (السجل
                التجاري والبطاقة الضريبية للكيانات إن وُجدت) وبيانات الصرف، وذلك
                للتحقق من الهوية ولاستيفاء متطلبات الـ KYC لدى مزوّد بوابة الدفع
                المرخّص في المرحلة الثانية لتفعيل تقسيم وصرف المستحقات (Split
                Payment). ويُعد استكمال الـ KYC شرطاً أساسياً لصرف أي مستحقات
                مالية في المرحلة الثانية.
              </li>
              <li>
                <strong>الرفض والإخفاء:</strong> تملك الإدارة رفض الطلب (مع بيان
                السبب للمدرس) أو تعليق/إخفاء الملف عند تقديم مستندات غير صحيحة أو
                منتهية أو مخالفة الشروط.
              </li>
            </ul>
          </section>

          {/* Section 6 */}
          <section id="sec-6" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              6. شفافية الأسعار والرسوم
            </h2>
            <p>
              لا تُعرض أسعار الحصص للزوار غير المسجّلين، وتُتاح للمستخدمين
              المسجّلين فقط. يحدد المدرس سعر الحصة حسب المنهج والمادة، وتلتزم
              المنصة بعرض السعر الإجمالي شاملاً أي رسوم أو ضرائب مقررة قانوناً
              قبل إتمام أي عملية دفع في المرحلة الثانية.
            </p>
          </section>

          {/* Section 7 */}
          <section id="sec-7" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              7. المدفوعات وتقسيم المستحقات وآلية تفعيل المرحلة الثانية
            </h2>
            <ul className="list-disc space-y-1.5 pr-5">
              <li>
                <strong>المرحلة الأولى (الحالية):</strong> لا تُحصّل «مكان» أي
                مدفوعات إلكترونية عبر الموقع حالياً.
              </li>
              <li>
                <strong>تفعيل المرحلة الثانية:</strong> لا تُطبّق بنود الدفع
                والعمولات إلا بعد نشر إشعار رسمي يسمّي مزوّد الدفع المرخّص
                وتأكيد موافقتك الصريحة داخل حسابك قبل أول معاملة مالية.
              </li>
              <li>
                <strong>بوابة الدفع وتقسيم المبالغ (Split Payment):</strong>{" "}
                تتم جميع المدفوعات عبر مزوّد خدمة دفع مرخّص من البنك المركزي
                المصري. تُحتجز قيمة باقة الـ 4 حصص لدى مزوّد الدفع حتى إتمام
                الحصة الرابعة (بإثبات حضور إلكتروني ومهلة اعتراض 48 ساعة)، ثم
                يُصرف للمدرس أولاً، ثم عمولة الوكيل (إن وُجد) ورسوم المنصة،
                بشرط استكمال مستندات الـ KYC.
              </li>
            </ul>
          </section>

          {/* Section 8 */}
          <section id="sec-8" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              8. الإلغاء والاسترداد والنزاعات المالية (المرحلة الثانية)
            </h2>
            <ul className="list-disc space-y-1.5 pr-5">
              <li>
                <strong>العدول قبل بدء الباقة:</strong> استرداد 100% خلال 14
                يوماً من الشراء إذا لم تُستهلك أي حصة (يُرد خلال 7 أيام عمل لنفس
                وسيلة الدفع وفق القانون 181 لسنة 2018).
              </li>
              <li>
                <strong>الاسترداد التناسبي:</strong> بعد تنفيذ 1–3 حصص، يحق لولي
                الأمر طلب استرداد تناسبي للحصص غير المستهلكة قبل انتهاء صلاحية
                الباقة (60 يوماً من الشراء).
              </li>
              <li>
                <strong>إلغاء الحصة المنفردة والغياب:</strong> الإلغاء/إعادة
                الجدولة مجاني قبل الموعد بـ 12 ساعة على الأقل (بحد أقصى مرتين لكل
                باقة). غياب المدرس أو العطل الصادر منه يمنح حصة تعويضية مجانية أو
                استرداد 100% لقيمة الحصة.
              </li>
              <li>
                <strong>النزاعات:</strong> عند فتح نزاع خلال 48 ساعة من الحصة،
                تُعلّق تسوية المبلغ محل النزاع لحين الفصل فيه خلال 5 أيام عمل.
              </li>
            </ul>
          </section>

          {/* Section 9 */}
          <section id="sec-9" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              9. الإحالات والعمولات وأوضاع صرف الوكلاء
            </h2>
            <ul className="list-disc space-y-1.5 pr-5">
              <li>
                يحصل الوكيل على كود (AG-XXXX) والمدرس على كود (MK-TXXX /
                AGXXXX-TXXX)، ويُحظر الإحالة الذاتية أو الحسابات الوهمية أو أي
                تسويق هرمي.
              </li>
              <li>
                <strong>أوضاع الصرف:</strong> تحدد الإدارة بعد مكالمة التفعيل
                إما <code>DIRECT_TO_TEACHERS</code> (صرف مباشر للمدرس وعمولة
                الوكيل للوكيل) أو <code>VIA_AGENT</code> (تحويل مستحقات المدرسين
                التابعين عبر الوكيل بتفويض صريح من المدرس).
              </li>
              <li>
                <strong>Clawback:</strong> عند استرداد ولي الأمر أو حدوث اعتراض
                بنكي (Chargeback)، تُخصم العمولة المقابلة من التسوية التالية.
              </li>
            </ul>
          </section>

          {/* Section 10 */}
          <section id="sec-10" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              10. قواعد السلوك والاستخدام المحظور ومنع التحايل
            </h2>
            <p>
              يُحظر انتحال الهوية، تقديم مستندات مزوّرة، نشر محتوى مخالف،
              محاولة اختراق المنصة أو كشط بياناتها آلياً، أو إرسال رسائل مزعجة.
              كما يلتزم المدرس والوكيل وولي الأمر بعدم نقل التعامل المالي للطلاب
              القادمين عبر «مكان» إلى خارج المنصة بقصد التهرب من الرسوم لمدة{" "}
              <strong>12 شهراً</strong> من آخر تفاعل، ويترتب على المخالفة تعليق
              أو إنهاء الحساب والمطالبة بالرسوم الفائتة.
            </p>
          </section>

          {/* Section 11 */}
          <section id="sec-11" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              11. سلامة الطفل وحماية القُصّر
            </h2>
            <p>
              يقتصر التواصل مع الطالب القاصر (دون 18 عاماً) على الأغراض
              التعليمية وبعلم ولي الأمر، وتُجرى المحادثات الرسمية عبر حساب ولي
              الأمر. وللإدارة صلاحية التعليق الفوري لأي حساب يُسيء استخدام المنصة
              وحفظ السجلات القانونية وإبلاغ الجهات المختصة عند الاقتضاء.
            </p>
          </section>

          {/* Section 12 */}
          <section id="sec-12" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              12. المحتوى والملكية الفكرية
            </h2>
            <p>
              جميع العلامات التجارية والبرمجيات الخاصة بـ{" "}
              <span dir="ltr">makanedu.com</span> مملوكة حصراً للمنصة وفق القانون
              رقم 82 لسنة 2002. يحتفظ المدرس بملكية نبذته وفيديوه ومواده مع منح
              «مكان» ترخيصاً غير حصري لعرضها داخل المنصة. وتعمل أدوات المدرس
              المساعدة حالياً على متصفح المستخدم وتبقى مسوداتها ملكاً له.
            </p>
          </section>

          {/* Section 13 */}
          <section id="sec-13" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              13. خدمات الأطراف الثالثة
            </h2>
            <p>
              تعتمد المنصة على خدمات مستقلة مثل YouTube/Vimeo للفيديو،
              وCloudflare للحماية والتخزين، وWhatsApp كروابط تواصل اختيارية،
              ومزوّدي الدفع المرخّصين في المرحلة الثانية، ولكلٍ منها سياساته
              وشروطه الخاصة.
            </p>
          </section>

          {/* Section 14 */}
          <section id="sec-14" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              14. التعليق والإنهاء
            </h2>
            <p>
              يحق لك طلب تعطيل أو حذف حسابك في أي وقت. ويجوز لـ «مكان» تعليق أو
              إنهاء الحساب عند مخالفة الشروط أو تقديم مستندات مزوّرة أو وجود خطر
              على سلامة الطلاب، مع إخطارك بالسبب وإتاحة التظلّم خلال 7 أيام عبر{" "}
              <a
                href="mailto:privacy@makanedu.com"
                className="font-semibold text-[#3F72AF] hover:underline"
                dir="ltr"
              >
                privacy@makanedu.com
              </a>
              . وفك ارتباط ولي الأمر بالطالب لا يحذف حساب الطالب تلقائياً.
            </p>
          </section>

          {/* Section 15 */}
          <section id="sec-15" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              15. إخلاء المسؤولية وسقف المسؤولية والتعويض
            </h2>
            <p>
              تُقدّم المنصة «كما هي» دون ضمان خلوّها من الأعطال الطارئة. وفي
              الحدود التي يسمح بها القانون، لا تتجاوز المسؤولية الإجمالية لـ
              «مكان» إجمالي الرسوم المدفوعة لها خلال آخر 3 أشهر (أو 1,000 جنيه
              مصري في المرحلة الأولى المجانية)، ولا يُعفي أي بند من المسؤولية عن
              الغش أو الخطأ الجسيم أو الإضرار بالسلامة الجسدية (م217 مدني مصري).
            </p>
          </section>

          {/* Section 16 */}
          <section id="sec-16" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              16. الخصوصية والتعديلات والقانون الواجب التطبيق
            </h2>
            <p>
              تُعد{" "}
              <Link
                href="/privacy"
                className="font-semibold text-[#3F72AF] hover:underline"
              >
                سياسة الخصوصية
              </Link>{" "}
              جزءاً لا يتجزأ من هذه الشروط. تُخطر بالتعديلات الجوهرية قبل 14
              يوماً على الأقل. وتخضع هذه الشروط لقوانين جمهورية مصر العربية، مع
              حل الشكاوى ودياً خلال 5 أيام عمل وحفظ حق المستهلك في اللجوء إلى
              جهاز حماية المستهلك المصري (19588). للتواصل والدعم: واتساب{" "}
              <a
                href="https://wa.me/201277738972"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#3F72AF] hover:underline"
                dir="ltr"
              >
                012 77738972
              </a>{" "}
              أو{" "}
              <a
                href="https://www.facebook.com/profile.php?id=61597357443571"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#3F72AF] hover:underline"
              >
                صفحتنا الرسمية على فيسبوك
              </a>
              .
            </p>
          </section>

          {/* Section 17 */}
          <section id="sec-17" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              17. الملاحق الخاصة بكل دور
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#E2E7F0] bg-[#F9FBFD] p-4 space-y-1.5">
                <p className="font-bold text-[#112D4E]">
                  ملحق (أ): ولي الأمر (PAR-XXXX)
                </p>
                <p className="text-xs">
                  مسؤول قانونياً عن بيانات أبنائه دون 16 عاماً وإدارة حساباتهم،
                  وصاحب الصفة الوحيد للاشتراكات المدفوعة لمن هم دون 18 عاماً في
                  المرحلة الثانية.
                </p>
              </div>
              <div className="rounded-2xl border border-[#E2E7F0] bg-[#F9FBFD] p-4 space-y-1.5">
                <p className="font-bold text-[#112D4E]">
                  ملحق (ب): الطالب (STD-XXXX)
                </p>
                <p className="text-xs">
                  يقتصر الاستخدام على التعلّم وتصفح الدليل والتفاعل المحترم؛
                  ويُحظر مشاركة الكود أو إجراء معاملات مالية دون موافقة ولي
                  الأمر لمن هم دون 18 عاماً.
                </p>
              </div>
              <div className="rounded-2xl border border-[#E2E7F0] bg-[#F9FBFD] p-4 space-y-1.5">
                <p className="font-bold text-[#112D4E]">
                  ملحق (ج): المدرس (MK-TXXX / AGXXXX-TXXX)
                </p>
                <p className="text-xs">
                  يقرّ بأهليته وعدم مخالفة لوائح جهة عمله، ويتحمل المسؤولية
                  الضريبية، ويلتزم بتقديم بطاقة الرقم القومي ومستندات الـ KYC
                  لتفعيل الصرف عبر بوابة الدفع في المرحلة الثانية.
                </p>
              </div>
              <div className="rounded-2xl border border-[#E2E7F0] bg-[#F9FBFD] p-4 space-y-1.5">
                <p className="font-bold text-[#112D4E]">
                  ملحق (د): الوكيل / الأكاديمية (AG-XXXX)
                </p>
                <p className="text-xs">
                  يقتصر دوره على إحالة المدرسين ومتابعتهم دون الاطلاع على
                  المحادثات أو بيانات الطلاب، ويلتزم بمستندات الهوية/النشاط
                  والـ KYC، وبأمانة التحويل في وضع VIA_AGENT.
                </p>
              </div>
            </div>
            <p className="text-xs text-[#4B607F]">
              <strong>ملحق دول الخليج العربي:</strong> النطاق التشغيلي الأساسي
              الحالي هو جمهورية مصر العربية؛ وللمستخدمين المقيمين في السعودية
              والإمارات والكويت وقطر والبحرين وعُمان، لا تنتقص هذه الشروط من
              الحقوق الآمرة لحماية المستهلك والبيانات في دول إقامتهم.
            </p>
          </section>
        </article>
      </main>

      <FooterSection />
    </div>
  );
}
