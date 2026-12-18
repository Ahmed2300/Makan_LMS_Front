"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ParentSidebar } from "@/components/parent/ParentSidebar";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { Check, Copy, Users } from "@/components/shared/Icons";
import { apiFetch } from "@/lib/api/client";
import { getParentDashboard, type ParentDashboardPayload } from "@/lib/api/parent";
import type { ParentChild } from "@/lib/api/types";
import { useAuth } from "@/context/AuthContext";

interface ExtendedParentDashboard extends ParentDashboardPayload {
  account_settings?: Record<string, unknown>;
}

export default function ParentProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [parentCode, setParentCode] = useState("—");
  const [fullName, setFullName] = useState("");
  const [relation, setRelation] = useState("والد");
  const [country, setCountry] = useState("مصر");
  const [city, setCity] = useState("القاهرة");
  const [children, setChildren] = useState<ParentChild[]>([]);

  useEffect(() => {
    let active = true;
    getParentDashboard()
      .then((dash) => {
        if (!active) return;
        const d = dash as ExtendedParentDashboard;
        const settings = (d?.account_settings ?? {}) as Record<string, unknown>;
        setFullName(
          (typeof settings.display_name === "string" && settings.display_name) ||
            d?.name ||
            user?.name ||
            "",
        );
        setParentCode(d?.display_code || d?.parent_code || user?.parent_code || "—");
        if (typeof settings.relation === "string" && settings.relation) {
          setRelation(settings.relation);
        }
        if (typeof settings.country === "string" && settings.country) {
          setCountry(settings.country);
        }
        if (typeof settings.city === "string" && settings.city) {
          setCity(settings.city);
        }
        const list = d?.linked_students ?? d?.children ?? [];
        setChildren(Array.isArray(list) ? list : []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await apiFetch("/me/account-settings", {
        method: "PUT",
        body: JSON.stringify({
          account_settings: {
            display_name: fullName.trim(),
            relation: relation.trim(),
            country: country.trim(),
            city: city.trim(),
          },
        }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2600);
    } catch {
      setError("تعذّر حفظ التعديلات حالياً. حاول مرة أخرى.");
    } finally {
      setSaving(false);
    }
  }

  function handleCopyCode() {
    navigator.clipboard?.writeText(parentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const initials = (fullName || user?.name || "و").trim().slice(0, 2);

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <ParentSidebar />
      <main className="min-w-0 flex-1">
        <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-5 py-7 sm:px-8">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 flex-col items-start">
              <nav aria-label="مسار الصفحة" className="flex items-center gap-2 text-[13px] text-[#5A6B82]">
                <Link href="/parent/dashboard" className="transition-colors hover:text-[#112D4E]">
                  لوحة ولي الأمر
                </Link>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[#112D4E]">ملفي الشخصي</span>
              </nav>
              <h1 className="mt-1 text-[28px] font-bold leading-[1.3] text-[#112D4E]">
                ملفي الشخصي
              </h1>
              <p className="mt-1 text-[14px] leading-[1.5] text-[#5A6B82]">
                إدارة بياناتك الشخصية ومتابعة حسابك كولي أمر على منصة مكان.
              </p>
            </div>

            <NotificationBell allHref="/parent/notifications" />
          </header>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,66fr)_minmax(0,34fr)]">
            {/* RIGHT MAIN COLUMN (66%) */}
            <section className="min-w-0 overflow-hidden rounded-[24px] border border-[#E8EDF4] bg-white shadow-[0_8px_24px_rgba(17,45,78,0.03)]">
              <div
                aria-hidden="true"
                className="h-[140px] w-full"
                style={{
                  background: "linear-gradient(125deg, #FBE4CE 0%, #FDF1E6 55%, #F9F5F0 100%)",
                }}
              />

              <div className="px-6 pb-7 sm:px-7">
                <div className="-mt-[48px] flex flex-wrap items-end gap-4">
                  <div className="flex h-[96px] w-[96px] shrink-0 items-center justify-center rounded-full border-4 border-white bg-[#112D4E] text-[26px] font-bold text-white shadow-[0_8px_20px_rgba(17,45,78,0.12)]">
                    {initials}
                  </div>
                  <div className="min-w-0 pt-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-[22px] font-bold leading-[1.3] text-[#112D4E]">
                        {loading ? "..." : fullName || "حساب ولي الأمر"}
                      </h2>
                      <span className="rounded-full bg-[#EBF3FA] px-2.5 py-0.5 text-[12px] font-bold text-[#3F72AF]">
                        ولي أمر
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F7F0] px-2.5 py-0.5 text-[12px] font-semibold text-[#15803D]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
                        نشط
                      </span>
                    </div>
                    <p className="mt-1 text-[13.5px] font-medium text-[#5A6B82]">
                      {[city, country].filter(Boolean).join("، ")}
                    </p>
                  </div>
                </div>

                <hr className="my-6 border-[#F0F3F8]" />

                <form onSubmit={handleSave} className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="parent-full-name" className="text-right text-[13.5px] font-semibold text-[#112D4E]">
                        الاسم الكامل
                      </label>
                      <input
                        id="parent-full-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="أدخل اسمك الكامل"
                        className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="parent-relation" className="text-right text-[13.5px] font-semibold text-[#112D4E]">
                        صلة القرابة
                      </label>
                      <select
                        id="parent-relation"
                        value={relation}
                        onChange={(e) => setRelation(e.target.value)}
                        className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                      >
                        <option value="والد">والد</option>
                        <option value="والدة">والدة</option>
                        <option value="وصي">وصي</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="parent-country" className="text-right text-[13.5px] font-semibold text-[#112D4E]">
                        الدولة
                      </label>
                      <select
                        id="parent-country"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                      >
                        <option value="مصر">مصر</option>
                        <option value="السعودية">السعودية</option>
                        <option value="الإمارات">الإمارات</option>
                        <option value="الكويت">الكويت</option>
                        <option value="قطر">قطر</option>
                        <option value="البحرين">البحرين</option>
                        <option value="عُمان">عُمان</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="parent-city" className="text-right text-[13.5px] font-semibold text-[#112D4E]">
                        المدينة / المحافظة
                      </label>
                      <input
                        id="parent-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="القاهرة"
                        className="h-[46px] w-full rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {error && (
                    <p className="rounded-xl bg-[#FEF2F2] px-4 py-2.5 text-[13px] font-medium text-[#B91C1C]">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={saving || loading}
                      className="inline-flex h-[46px] items-center justify-center gap-2 rounded-full bg-[#112D4E] px-7 text-[14px] font-bold text-white transition-colors hover:bg-[#3F72AF] disabled:opacity-60"
                    >
                      {saving && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
                      حفظ التعديلات
                    </button>
                    {saved && (
                      <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#15803D]">
                        <Check className="h-4 w-4" />
                        تم حفظ التعديلات بنجاح
                      </span>
                    )}
                  </div>
                </form>
              </div>
            </section>

            {/* LEFT UTILITY COLUMN (34%) */}
            <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-6">
              <section
                aria-labelledby="parent-pass-title"
                className="relative overflow-hidden rounded-[24px] bg-[#112D4E] p-6 text-white shadow-[0_14px_32px_rgba(17,45,78,0.16)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-5 top-5 h-1.5 w-1.5 rounded-full bg-[#E8C86A]"
                />
                <p id="parent-pass-title" className="text-[12px] font-semibold text-[#B8C9DF]">
                  كود ولي الأمر الثابت
                </p>
                <p dir="ltr" className="mt-1.5 text-[28px] font-bold leading-[1.2] tracking-wide tabular-nums text-white">
                  {parentCode}
                </p>
                <p className="mt-1.5 text-[12.5px] leading-[1.5] text-[#9FB3CC]">
                  معرّف حسابك الثابت على منصة مكان
                </p>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="mt-4 inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/15"
                >
                  {copied ? <Check className="h-4 w-4 text-[#E8C86A]" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? "تم النسخ ✓" : "نسخ الكود"}</span>
                </button>
              </section>

              <section className="rounded-[24px] border border-[#E8EDF4] bg-white p-6 shadow-[0_8px_24px_rgba(17,45,78,0.03)]">
                <div className="flex items-center justify-between gap-2 pb-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[16px] font-bold text-[#112D4E]">الأبناء المرتبطون</h2>
                    <span className="inline-flex items-center justify-center rounded-full bg-[#EBF3FA] px-2 py-0.5 text-[12px] font-bold tabular-nums text-[#3F72AF]">
                      {children.length}
                    </span>
                  </div>
                  <Link
                    href="/parent/dashboard"
                    className="whitespace-nowrap text-[12.5px] font-semibold text-[#3F72AF] transition-colors hover:text-[#112D4E]"
                  >
                    إدارة الأبناء ←
                  </Link>
                </div>

                {children.length === 0 ? (
                  <div className="mt-3 flex flex-col items-center gap-2 rounded-2xl bg-[#F4F6FA] px-4 py-6 text-center">
                    <Users className="h-6 w-6 text-[#5A6B82]" />
                    <p className="text-[13px] font-medium text-[#5A6B82]">
                      لا يوجد أبناء مرتبطون بحسابك بعد.
                    </p>
                    <Link
                      href="/parent/dashboard"
                      className="mt-1 text-[12.5px] font-bold text-[#3F72AF] hover:underline"
                    >
                      إضافة أو ربط طالب ←
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-col divide-y divide-[#F0F3F8]">
                    {children.map((child) => (
                      <div key={child.id} className="flex items-center justify-between gap-3 py-3.5">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EBF3FA] text-[13px] font-bold text-[#112D4E]">
                            {child.name.trim().slice(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-bold leading-[1.35] text-[#112D4E]">
                              {child.name}
                            </p>
                            <p className="truncate text-[12px] leading-[1.4] text-[#5A6B82]">
                              {child.grade_level || "طالب مسجل"}
                            </p>
                          </div>
                        </div>
                        <span
                          dir="ltr"
                          className="shrink-0 rounded-full bg-[#F4F6FA] px-2.5 py-1 font-mono text-[11.5px] font-semibold tabular-nums text-[#112D4E]"
                        >
                          {child.student_code}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
