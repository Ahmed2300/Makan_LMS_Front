import type { Metadata } from "next";
import Link from "next/link";
import { MakanLogo } from "@/components/landing/MakanLogo";
import { FooterSection } from "@/components/landing/FooterSection";

export const metadata: Metadata = {
  title: "سياسة الخصوصية — منصة مكان التعليمية",
  description:
    "سياسة الخصوصية وحماية البيانات الشخصية لمنصة مكان التعليمية (makanedu.com) وفق قانون حماية البيانات المصري رقم 151 لسنة 2020.",
};

const SECTIONS = [
  { id: "sec-1", title: "1. متحكم البيانات ومسؤول حماية البيانات" },
  { id: "sec-2", title: "2. البيانات التي نجمعها حسب الدور" },
  { id: "sec-3", title: "3. أغراض المعالجة والأساس القانوني" },
  { id: "sec-4", title: "4. حماية بيانات الأطفال والقُصّر" },
  { id: "sec-5", title: "5. مشاركة البيانات والأطراف الثالثة" },
  { id: "sec-6", title: "6. نقل البيانات عبر الحدود" },
  { id: "sec-7", title: "7. مدد الاحتفاظ بالبيانات والحذف" },
  { id: "sec-8", title: "8. أمن المعلومات" },
  { id: "sec-9", title: "9. الكوكيز والتخزين المحلي" },
  { id: "sec-10", title: "10. حقوقك وكيفية ممارستها" },
  { id: "sec-11", title: "11. الإخطار عن حوادث الاختراق" },
  { id: "sec-12", title: "12. الرسائل التشغيلية والتسويق" },
  { id: "sec-13", title: "13. المعالجة الآلية والذكاء الاصطناعي" },
  { id: "sec-14", title: "14. التعديلات وإضافات المرحلة الثانية" },
  { id: "sec-15", title: "15. الشكاوى والجهات الرقابية" },
];

export default function PrivacyPage() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F9F7F7] text-[#112D4E]">
      <header className="sticky top-0 z-30 border-b border-[#E8EDF4] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link href="/">
            <MakanLogo />
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/terms"
              className="text-xs font-semibold text-[#4B607F] transition-colors hover:text-[#112D4E]"
            >
              الشروط والأحكام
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
              متوافقة مع القانون المصري رقم 151 لسنة 2020 ولائحته التنفيذية
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#112D4E]">
            سياسة الخصوصية — منصة مكان التعليمية (makanedu.com)
          </h1>

          <div className="rounded-2xl border border-[#3F72AF]/20 bg-[#F4F8FD] p-5 space-y-2">
            <p className="text-sm font-bold text-[#112D4E]">
              ملخص سريع لولي الأمر والمستخدم (باختصار):
            </p>
            <p className="text-sm leading-relaxed text-[#334E68]">
              نحترم خصوصيتك وخصوصية أطفالك. نجمع فقط البيانات اللازمة لتشغيل
              حسابك وتأمينه. لا يُطلب من أولياء الأمور أو الطلاب رفع بطاقات شخصية
              عند التسجيل. أما المدرسون والوكلاء، فتطلب منهم «مكان» مستندات إثبات
              الهوية (بما في ذلك صورة بطاقة الرقم القومي أو جواز السفر، والمستندات
              القانونية للوكلاء/الأكاديميات إن وُجدت) بغرض التحقق من الهوية
              والاعتماد الإداري، وكذلك لاستيفاء متطلبات «اعرف عميلك» (KYC)
              ومشاركتها مع مزوّد بوابة الدفع المرخّص عند تفعيل المرحلة الثانية
              لتنفيذ تقسيم المدفوعات وصرف المستحقات. لا نبيع بياناتك لأي طرف، ولا
              نعرض إعلانات موجّهة للأطفال.
            </p>
          </div>

          {/* Quick TOC */}
          <nav aria-label="فهرس سياسة الخصوصية" className="pt-2">
            <p className="mb-2.5 text-xs font-bold text-[#4B607F]">
              محتويات السياسة:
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
              1. متحكم البيانات ومسؤول حماية البيانات (DPO)
            </h2>
            <p className="rounded-xl bg-[#F8FAFC] px-4 py-2.5 text-xs font-medium text-[#4B607F]">
              <strong>باختصار:</strong> هذه هي الجهة المسؤولة قانونياً عن بياناتك
              وطرق التواصل المباشر معها.
            </p>
            <ul className="list-disc space-y-1.5 pr-5">
              <li>
                <strong>متحكم البيانات:</strong> إدارة منصة مكان التعليمية (
                <span dir="ltr">makanedu.com</span>).
              </li>
              <li>
                <strong>بريد الخصوصية والطلبات:</strong>{" "}
                <a
                  href="mailto:privacy@makanedu.com"
                  className="font-semibold text-[#3F72AF] hover:underline"
                  dir="ltr"
                >
                  privacy@makanedu.com
                </a>
              </li>
              <li>
                <strong>هاتف وواتساب الدعم:</strong>{" "}
                <a
                  href="https://wa.me/201277738972"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#3F72AF] hover:underline"
                  dir="ltr"
                >
                  012 77738972
                </a>
              </li>
              <li>
                <strong>صفحة فيسبوك الرسمية:</strong>{" "}
                <a
                  href="https://www.facebook.com/profile.php?id=61597357443571"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#3F72AF] hover:underline"
                >
                  منصة مكان التعليمية على فيسبوك
                </a>
              </li>
              <li>
                <strong>النسخة المرجعية:</strong> النسخة العربية هي المرجع
                القانوني الملزم.
              </li>
            </ul>
          </section>

          {/* Section 2 */}
          <section id="sec-2" className="scroll-mt-24 space-y-4">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              2. البيانات التي نجمعها (حسب كل دور)
            </h2>
            <p className="rounded-xl bg-[#F8FAFC] px-4 py-2.5 text-xs font-medium text-[#4B607F]">
              <strong>باختصار:</strong> نجمع فقط البيانات الضرورية لكل دور؛ والجدول
              التالي يوضح كل بيان ومصدره وهل هو إلزامي أم اختياري.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-[#E2E7F0]">
              <table className="w-full min-w-[680px] text-right text-xs">
                <thead className="bg-[#F4F6FA] text-[#112D4E]">
                  <tr>
                    <th className="p-3.5 font-bold">الدور</th>
                    <th className="p-3.5 font-bold">البيانات المجمّعة</th>
                    <th className="p-3.5 font-bold">المصدر</th>
                    <th className="p-3.5 font-bold">إلزامي / اختياري</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EDF4]">
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      الزائر (Guest)
                    </td>
                    <td className="p-3.5">
                      عنوان الـ IP (للحماية والأمان)، بيانات المتصفح الأساسية،
                      وبيانات التصفح عند تشغيل فيديو مضمّن.
                    </td>
                    <td className="p-3.5">تلقائياً عند التصفح</td>
                    <td className="p-3.5">إلزامي تقنياً للأمان</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      ولي الأمر (PAR-XXXX)
                    </td>
                    <td className="p-3.5">
                      الاسم الكامل، البريد الإلكتروني، رقم الهاتف، كلمة المرور
                      (مشفّرة Hash)، القناة المفضلة للتواصل، وبيانات الأبناء
                      المرتبطين.
                    </td>
                    <td className="p-3.5">يُدخله ولي الأمر ومن لوحته</td>
                    <td className="p-3.5">إلزامي (تفضيل التواصل اختياري)</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      الطالب (STD-XXXX)
                    </td>
                    <td className="p-3.5">
                      الاسم، تاريخ الميلاد، الصف الدراسي، المنهج، كود الطالب،
                      البريد الإلكتروني أو الهاتف (لمن 16+ فقط)، وكود إحالة المدرس.
                    </td>
                    <td className="p-3.5">ولي الأمر (دون 16) أو الطالب (16+)</td>
                    <td className="p-3.5">إلزامي (كود الإحالة اختياري)</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      المدرس (MK-TXXX / AGXXXX-TXXX)
                    </td>
                    <td className="p-3.5">
                      الاسم، النوع، المواد والمراحل، النبذة، التخصص، سنوات الخبرة،
                      لغة التدريس، البريد، الهاتف، كلمة المرور (Hash)، كود الوكيل،
                      رابط فيديو تعريفي، الصورة والغلاف، أسعار الحصص، مستندات إثبات
                      الهوية والمؤهل (بطاقة الرقم القومي أو جواز السفر)، وبيانات
                      الصرف / KYC.
                    </td>
                    <td className="p-3.5">المدرس عند التسجيل والتوثيق</td>
                    <td className="p-3.5">
                      بيانات الحساب ومستندات الهوية إلزامية للاعتماد وصرف
                      المستحقات
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      الوكيل (AG-XXXX)
                    </td>
                    <td className="p-3.5">
                      الاسم/اسم الأكاديمية، العدد المتوقع للمدرسين، الهاتف، البريد،
                      كلمة المرور (Hash)، الصورة والغلاف، مستندات الهوية والنشاط
                      (بطاقة الممثل، السجل التجاري والبطاقة الضريبية إن وُجدت)،
                      بيانات الصرف لمتطلبات KYC، ووضع الصرف المعتمد.
                    </td>
                    <td className="p-3.5">الوكيل + الإدارة (لوضع الصرف)</td>
                    <td className="p-3.5">
                      بيانات الحساب والهوية/KYC إلزامية للاعتماد وصرف العمولات
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      التفاعل والأمان (للجميع)
                    </td>
                    <td className="p-3.5">
                      الرسائل الداخلية بين ولي الأمر والمدرس، الإشعارات، سجلات
                      التدقيق الإداري، وعنوان الـ IP للحماية من الدخول المتكرر.
                    </td>
                    <td className="p-3.5">تلقائياً أثناء الاستخدام</td>
                    <td className="p-3.5">إلزامي للتشغيل والأمان</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl border border-[#E2E7F0] bg-[#F9FBFD] p-4 space-y-2">
              <p className="font-bold text-[#112D4E]">
                توضيح مهم حول مستندات الهوية ومتطلبات «اعرف عميلك» (KYC):
              </p>
              <ul className="list-disc space-y-1 pr-5 text-xs">
                <li>
                  <strong>أولياء الأمور والطلاب:</strong> لا يُطلب منهم رفع بطاقات
                  رقم قومي أو مستندات ورقية عند التسجيل.
                </li>
                <li>
                  <strong>المدرسون والوكلاء:</strong> تُجمع صورة بطاقة الرقم القومي
                  (أو جواز السفر الساري) ومستندات المؤهل أو النشاط للتحقق من
                  الهوية والأهلية قبل النشر في الدليل، ولاستيفاء متطلبات «اعرف
                  عميلك» (KYC) لدى مزوّد بوابة الدفع المرخّص عند تفعيل المرحلة
                  الثانية لتنفيذ تقسيم المدفوعات (Split Settlement).
                </li>
                <li>
                  <strong>سرية التخزين:</strong> تُحفظ جميع مستندات الهوية في تخزين
                  خاص ومشفّر لا يظهر للجمهور ولا لباقي المستخدمين.
                </li>
              </ul>
            </div>
          </section>

          {/* Section 3 */}
          <section id="sec-3" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              3. أغراض المعالجة والأساس القانوني
            </h2>
            <p className="rounded-xl bg-[#F8FAFC] px-4 py-2.5 text-xs font-medium text-[#4B607F]">
              <strong>باختصار:</strong> لا نستخدم بياناتك إلا لأغراض واضحة
              ومشروعة وفق القانون المصري رقم 151 لسنة 2020.
            </p>
            <ul className="list-disc space-y-1.5 pr-5">
              <li>
                <strong>تنفيذ العقد وتقديم الخدمة:</strong> إنشاء الحسابات،
                مراجعة واعتماد الوكلاء والمدرسين، عرض دليل المدرسين، ربط حسابات
                أولياء الأمور بالأبناء، توفير المحادثات والإشعارات، وتفعيل صرف
                المستحقات عبر مزوّد الدفع المرخّص في المرحلة الثانية.
              </li>
              <li>
                <strong>الموافقة الصريحة:</strong> إرسال أي رسائل تسويقية أو عروض
                (فقط إذا اخترت الاشتراك)، ونقل البيانات خارج مصر حيثما يلزم.
              </li>
              <li>
                <strong>الالتزام القانوني:</strong> استيفاء متطلبات KYC ومكافحة
                غسل الأموال لدى مزوّدي الدفع المرخّصين، وحفظ سجلات النظام لمدة
                180 يوماً وفق القانون رقم 175 لسنة 2018، والسجلات المالية 5 سنوات
                في المرحلة الثانية.
              </li>
              <li>
                <strong>المصلحة المشروعة والأمان:</strong> منع الاحتيال وانتحال
                الشخصية والتسجيل الآلي، حماية أمن الحسابات، وضمان سلامة الأطفال.
              </li>
            </ul>
          </section>

          {/* Section 4 */}
          <section id="sec-4" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              4. حماية بيانات الأطفال والقُصّر
            </h2>
            <p className="rounded-xl bg-[#F8FAFC] px-4 py-2.5 text-xs font-medium text-[#4B607F]">
              <strong>باختصار:</strong> لا نسمح لمن هم دون 16 عاماً بالتسجيل
              وحدهم، ولا نستخدم بيانات القُصّر في الإعلانات أو التنميط.
            </p>
            <ul className="list-disc space-y-1.5 pr-5">
              <li>
                <strong>بوابة السن وموافقة ولي الأمر:</strong> لا يجوز لمن هم دون{" "}
                <strong>16 عاماً</strong> إنشاء حساب مستقل؛ يتولى ولي الأمر إنشاء
                الحساب وإدارته وإعادة تعيين كلمة مروره وفك الارتباط.
              </li>
              <li>
                <strong>حماية القُصّر (دون 18 عاماً):</strong> لا نستخدم بيانات أي
                طالب دون 18 عاماً في الإعلانات الموجّهة أو التنميط الآلي
                (Profiling)، ولا نجمع منه بيانات تتجاوز اللازم للخدمة التعليمية.
              </li>
              <li>
                <strong>صور القُصّر:</strong> يُحظر نشر أو استضافة أي صور شخصية
                لطلاب دون 18 عاماً على خدمات استضافة صور عامة، وتُقيّد صلاحيات
                عرض بيانات الطلاب داخل المنصة فقط.
              </li>
            </ul>
          </section>

          {/* Section 5 */}
          <section id="sec-5" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              5. مشاركة البيانات والأطراف الثالثة (المعالِجون)
            </h2>
            <p className="rounded-xl bg-[#F8FAFC] px-4 py-2.5 text-xs font-medium text-[#4B607F]">
              <strong>باختصار:</strong> لا نبيع بياناتك أبداً. نشارك فقط الحد
              الأدنى اللازم مع مزوّدين تقنيين موثوقين، ومع مزوّد بوابة الدفع
              المرخّص لتنفيذ الـ KYC وتقسيم المستحقات.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-[#E2E7F0]">
              <table className="w-full min-w-[640px] text-right text-xs">
                <thead className="bg-[#F4F6FA] text-[#112D4E]">
                  <tr>
                    <th className="p-3.5 font-bold">الطرف الثالث / الفئة</th>
                    <th className="p-3.5 font-bold">الغرض من المعالجة</th>
                    <th className="p-3.5 font-bold">نطاق البيانات</th>
                    <th className="p-3.5 font-bold">الموقع الجغرافي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EDF4]">
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      Cloudflare (Turnstile &amp; CDN)
                    </td>
                    <td className="p-3.5">
                      التحقق الأمني ومنع التسجيل الآلي وحماية الموقع
                    </td>
                    <td className="p-3.5">عنوان IP وبيانات تقنية للجلسة</td>
                    <td className="p-3.5">عالمي / خارج مصر</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      التخزين السحابي الخاص (Cloudflare R2)
                    </td>
                    <td className="p-3.5">
                      استضافة الصور الشخصية والأغلفة ومستندات التحقق والـ KYC في
                      حاوية خاصة مشفّرة
                    </td>
                    <td className="p-3.5">الصور والملفات ومستندات الهوية</td>
                    <td className="p-3.5">سحابي / خارج مصر</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      YouTube / Vimeo
                    </td>
                    <td className="p-3.5">
                      تشغيل الفيديوهات التعريفية المضمّنة للمدرسين عند ضغط المستخدم
                    </td>
                    <td className="p-3.5">عنوان IP وتفاعل التشغيل</td>
                    <td className="p-3.5">الولايات المتحدة / عالمي</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">WhatsApp</td>
                    <td className="p-3.5">
                      روابط تواصل خارجية اختيارية للدعم أو مشاركة الإحالات
                    </td>
                    <td className="p-3.5">ما يختار المستخدم إرساله بنفسه</td>
                    <td className="p-3.5">خارج مصر (متحكم مستقل)</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      مزوّدو الدفع المرخّصون (المرحلة 2)
                    </td>
                    <td className="p-3.5">
                      معالجة مدفوعات أولياء الأمور، واستيفاء الـ KYC وتقسيم
                      المستحقات (Split Settlement) للمدرسين والوكلاء
                    </td>
                    <td className="p-3.5">
                      بيانات الدفع اللازمة (دون تخزين بيانات البطاقة لدى مكان) +
                      مستندات الهوية وبيانات الصرف للمدرسين والوكلاء
                    </td>
                    <td className="p-3.5">مصر (مرخّص من البنك المركزي)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-[#4B607F]">
              <strong>حدود الرؤية بين الأدوار:</strong> لا يطّلع الوكيل على
              محادثات أولياء الأمور أو بيانات الطلاب الشخصية، ولا تظهر مستندات
              الهوية والـ KYC للجمهور أو المستخدمين الآخرين، ويقتصر الاطلاع عليها
              على فريق المراجعة المخوّل ومزوّد الدفع المرخّص لأغراض التوثيق وصرف
              المستحقات فقط.
            </p>
          </section>

          {/* Section 6 */}
          <section id="sec-6" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              6. نقل البيانات عبر الحدود
            </h2>
            <p>
              بسبب اعتماد البنية السحابية على مزوّدين عالميين (مثل Cloudflare
              وYouTube)، قد تُعالج بعض البيانات خارج جمهورية مصر العربية. تلتزم
              «مكان» بضوابط القانون المصري رقم 151 لسنة 2020 وتراخيص مركز حماية
              البيانات الشخصية (PDPC)، ولا ننقل بياناتك خارج الحدود إلا بموافقتك
              الصريحة أو وفق الاستثناءات المقررة قانوناً.
            </p>
          </section>

          {/* Section 7 */}
          <section id="sec-7" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              7. مدد الاحتفاظ بالبيانات والحذف المؤقت (Soft Delete)
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[#E2E7F0]">
              <table className="w-full min-w-[600px] text-right text-xs">
                <thead className="bg-[#F4F6FA] text-[#112D4E]">
                  <tr>
                    <th className="p-3.5 font-bold">فئة البيانات</th>
                    <th className="p-3.5 font-bold">مدة الاحتفاظ</th>
                    <th className="p-3.5 font-bold">السبب / الأساس القانوني</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EDF4]">
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      بيانات الحساب النشط
                    </td>
                    <td className="p-3.5">طوال فترة نشاط الحساب</td>
                    <td className="p-3.5">تقديم الخدمة وتنفيذ العقد</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      البيانات بعد طلب حذف الحساب
                    </td>
                    <td className="p-3.5">
                      تعطيل فوري ثم محو أو تجهيل خلال 30 يوماً
                    </td>
                    <td className="p-3.5">ضمان إتمام المحو الآمن</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      مستندات الهوية والـ KYC للمعتمدين
                    </td>
                    <td className="p-3.5">
                      طوال نشاط الحساب + 5 سنوات بعد إنهاء العلاقة
                    </td>
                    <td className="p-3.5">
                      ضوابط الـ KYC ومكافحة غسل الأموال والبنك المركزي
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      مستندات الطلب المرفوض
                    </td>
                    <td className="p-3.5">
                      حذف نهائي خلال 30 يوماً من الرفض النهائي
                    </td>
                    <td className="p-3.5">تقليل البيانات وحماية الهوية</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      سجلات النظام والأمان وIP والتدقيق
                    </td>
                    <td className="p-3.5">180 يوماً كحد أدنى</td>
                    <td className="p-3.5">
                      التزام قانوني بموجب قانون 175 لسنة 2018
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      المحادثات الداخلية
                    </td>
                    <td className="p-3.5">
                      طوال نشاط الحساب + 180 يوماً بعد الإغلاق
                    </td>
                    <td className="p-3.5">سلامة الطفل وحل النزاعات</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-[#112D4E]">
                      السجلات المالية والفواتير (المرحلة 2)
                    </td>
                    <td className="p-3.5">5 سنوات من نهاية الفترة الضريبية</td>
                    <td className="p-3.5">قوانين الضرائب المصرية</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 8 */}
          <section id="sec-8" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              8. أمن المعلومات
            </h2>
            <p>
              نستخدم تشفير الاتصال (HTTPS)، وتشفير كلمات المرور بتجزئة أحادية
              الاتجاه (Hash)، وفصل الصلاحيات حسب الدور (RBAC)، وتخزيناً خاصاً
              ومشفّراً لمستندات بطاقة الرقم القومي والـ KYC مع روابط وصول مؤقتة
              ومحدودة الصلاحية لا تفتح إلا للمخوّلين، وسجل تدقيق (Audit Logs)
              لكل عملية مراجعة أو وصول للمستندات الحساسة، وتقييد محاولات الدخول
              المتكررة (Rate Limiting).
            </p>
          </section>

          {/* Section 9 */}
          <section id="sec-9" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              9. ملفات تعريف الارتباط والتخزين المحلي (Cookies &amp; localStorage)
            </h2>
            <ul className="list-disc space-y-1.5 pr-5">
              <li>
                <strong>توكنات الجلسة والأمان:</strong> نستخدم تخزيناً محلياً
                وملفات ارتباط وظيفية للحفاظ على تسجيل دخولك، والحماية من CSRF،
                وتزامن تسجيل الخروج عبر التبويبات.
              </li>
              <li>
                <strong>مسودات أدوات المدرس:</strong> تحفظ أدوات المدرس مسوداتك
                محلياً داخل متصفحك ولا تنقلها إلى خوادمنا أو تنشرها تلقائياً.
              </li>
              <li>
                <strong>التتبع والإعلانات:</strong> لا تستخدم المنصة حالياً بكسلات
                إعلانية أو تتبعاً تسويقياً للغير.
              </li>
            </ul>
          </section>

          {/* Section 10 */}
          <section id="sec-10" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              10. حقوقك وكيفية ممارستها
            </h2>
            <p>
              بموجب القانون المصري رقم 151 لسنة 2020، يحق لك (ولولي الأمر نيابةً
              عن ابنه القاصر): <strong>العلم والوصول</strong> لبياناتك،{" "}
              <strong>التصحيح والتحديث</strong>، <strong>المحو وتقييد المعالجة</strong>{" "}
              (فيما لا يخضع لالتزام حفظ قانوني)، و<strong>سحب الموافقة</strong>{" "}
              على الرسائل التسويقية. أرسل طلبك إلى{" "}
              <a
                href="mailto:privacy@makanedu.com"
                className="font-semibold text-[#3F72AF] hover:underline"
                dir="ltr"
              >
                privacy@makanedu.com
              </a>{" "}
              ونرد عليك خلال <strong>15 يوماً</strong> (وبحد أقصى 30 يوماً
              للطلبات المعقّدة).
            </p>
          </section>

          {/* Section 11 */}
          <section id="sec-11" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              11. الإخطار عن حوادث اختراق البيانات
            </h2>
            <p>
              في حال وقوع خرق أمني قد يؤثر على بياناتك الشخصية (بما في ذلك
              مستندات الهوية)، تلتزم «مكان» بإخطار مركز حماية البيانات الشخصية
              (PDPC) خلال <strong>72 ساعة</strong> من العلم بالواقعة، وإخطار
              المستخدمين المتأثرين خلال <strong>3 أيام عمل</strong> مع بيان
              الإجراءات المتخذة لحماية حساباتهم.
            </p>
          </section>

          {/* Section 12 */}
          <section id="sec-12" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              12. الرسائل التشغيلية مقابل التسويق المباشر
            </h2>
            <p>
              الرسائل التشغيلية (حالة الحساب، الموافقات وطلبات استكمال الـ KYC،
              المحادثات، وتنبيهات الأمان) تُرسل لتشغيل الخدمة. أما الرسائل
              التسويقية فلا تُرسل إلا بعد موافقتك الصريحة المنفصلة (Opt-in)،
              ويمكنك إلغاء الاشتراك منها في أي وقت.
            </p>
          </section>

          {/* Section 13 */}
          <section id="sec-13" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              13. المعالجة الآلية والذكاء الاصطناعي
            </h2>
            <p>
              لا تستخدم «مكان» حالياً أنظمة ذكاء اصطناعي تعالج بياناتك الشخصية
              على الخادم، ولا تتخذ قرارات آلية مؤثرة قانونياً دون مراجعة بشرية
              (تتم مراجعة طلبات الوكلاء والمدرسين ومستندات التحقق بشرياً من
              الإدارة).
            </p>
          </section>

          {/* Section 14 */}
          <section id="sec-14" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              14. التعديلات وإضافات المرحلة الثانية
            </h2>
            <p>
              عند تحديث هذه السياسة أو عند الانتقال إلى المرحلة الثانية (المدفوعات
              الإلكترونية وتقسيم المستحقات)، سنخطرك قبل السريان بـ{" "}
              <strong>14 يوماً على الأقل</strong> ونطلب إعادة موافقتك الصريحة على
              إضافات معالجة بيانات الدفع ومشاركة بيانات الـ KYC مع مزوّد الدفع
              المحدّد بالاسم قبل إتمام أول معاملة مالية.
            </p>
          </section>

          {/* Section 15 */}
          <section id="sec-15" className="scroll-mt-24 space-y-2">
            <h2 className="text-lg font-extrabold text-[#112D4E]">
              15. الشكاوى والجهات الرقابية
            </h2>
            <p>
              إذا لم تُحل شكواك عبر{" "}
              <a
                href="mailto:privacy@makanedu.com"
                className="font-semibold text-[#3F72AF] hover:underline"
                dir="ltr"
              >
                privacy@makanedu.com
              </a>{" "}
              خلال 15 يوماً، يحق لك التقدم بشكوى رسمية إلى{" "}
              <strong>مركز حماية البيانات الشخصية المصري (PDPC)</strong> وفقاً
              للقانون رقم 151 لسنة 2020. كما يحتفظ المستخدمون المقيمون في دول
              الخليج العربي بحقهم في التواصل مع الجهات الرقابية المختصة في دولهم.
            </p>
          </section>
        </article>
      </main>

      <FooterSection />
    </div>
  );
}
