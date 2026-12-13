import Link from "next/link";

const portals = [
  {
    href: "/agent/register",
    title: "تسجيل وكيل / أكاديمية",
    description: "أنشئ حسابك كوكيل بانتظار اعتماد الإدارة ومكالمة التفعيل.",
  },
  {
    href: "/teacher/register",
    title: "تسجيل مدرس",
    description: "سجّل مباشرًا أو عبر رابط/كود الوكيل بدون صورة بطاقة.",
  },
  {
    href: "/student/register",
    title: "تسجيل طالب",
    description: "احصل على كود دخول دائم بكلمة مرور دون اشتراط بريد إلكتروني.",
  },
  {
    href: "/parent/register",
    title: "تسجيل ولي أمر",
    description: "اربط حسابات أبنائك عبر أكوادهم للمتابعة واستعادة كلمة المرور.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-16">
      <header className="mb-12 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-brand-900 sm:text-4xl">
          منصة مكان التعليمية
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-muted">
          بوابة المرحلة الأولى (MVP) لتسجيل الوكلاء والمدرسين والطلاب وأولياء الأمور ودليل المدرسين المعتمدين.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        {portals.map((portal) => (
          <Link
            key={portal.href}
            href={portal.href}
            className="rounded-xl border border-line bg-surface p-6 transition hover:border-brand-700 hover:bg-tint-50"
          >
            <h2 className="text-lg font-bold text-brand-900">{portal.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {portal.description}
            </p>
          </Link>
        ))}
      </section>

      <footer className="mt-12 flex flex-wrap items-center justify-center gap-6 border-t border-line pt-6 text-sm text-muted">
        <Link href="/teachers" className="hover:text-brand-900">
          دليل المدرسين
        </Link>
        <Link href="/login" className="hover:text-brand-900">
          تسجيل الدخول
        </Link>
        <Link href="/terms" className="hover:text-brand-900">
          الشروط والأحكام
        </Link>
        <Link href="/privacy" className="hover:text-brand-900">
          سياسة الخصوصية
        </Link>
      </footer>
    </main>
  );
}
