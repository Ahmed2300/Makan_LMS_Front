"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AdminNotificationBell } from "@/components/admin/AdminWidgets";
import {
  createAdminCurriculum,
  createAdminSubject,
  deleteAdminCurriculum,
  deleteAdminSubject,
  formatRelativeOrDateAr,
  getAdminAuditLogs,
  getAdminCurricula,
  getAdminSettings,
  getAdminSubjects,
  upsertAdminSetting,
  type AdminLookupItem,
  type AuditLogItem,
  type PlatformSettingItem,
} from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";

type LookupTabKey = "subjects" | "curricula" | "stages" | "currencies";

const LOOKUP_TABS: Array<{
  key: LookupTabKey;
  label: string;
  placeholder: string;
}> = [
  {
    key: "subjects",
    label: "المواد الدراسية",
    placeholder: "أضف مادة دراسية جديدة...",
  },
  {
    key: "curricula",
    label: "المناهج",
    placeholder: "أضف منهجاً دراسياً جديداً...",
  },
  {
    key: "stages",
    label: "المراحل",
    placeholder: "أضف مرحلة دراسية جديدة...",
  },
  {
    key: "currencies",
    label: "العملات",
    placeholder: "أضف عملة جديدة...",
  },
];

const DEFAULT_STAGES = [
  "المرحلة الابتدائية",
  "المرحلة الإعدادية",
  "المرحلة الثانوية",
];

const DEFAULT_CURRENCIES = [
  "الجنيه المصري (EGP)",
  "الريال السعودي (SAR)",
  "الدرهم الإماراتي (AED)",
  "الدولار الأمريكي (USD)",
];

function extractSettingObject(
  list: PlatformSettingItem[],
  key: string,
): Record<string, unknown> | null {
  const found = list.find((s) => s.key === key);
  if (
    found &&
    found.value_json &&
    typeof found.value_json === "object" &&
    !Array.isArray(found.value_json)
  ) {
    return found.value_json as Record<string, unknown>;
  }
  return null;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<PlatformSettingItem[]>([]);
  const [subjects, setSubjects] = useState<AdminLookupItem[]>([]);
  const [curricula, setCurricula] = useState<AdminLookupItem[]>([]);
  const [stages, setStages] = useState<string[]>(DEFAULT_STAGES);
  const [currencies, setCurrencies] = useState<string[]>(DEFAULT_CURRENCIES);
  const [recentLogs, setRecentLogs] = useState<AuditLogItem[]>([]);

  // Card 1 General & Security Form
  const [supportWhatsapp, setSupportWhatsapp] = useState("+20 10 0000 0000");
  const [supportEmail, setSupportEmail] = useState("support@makanedu.com");
  const [lockoutDuration, setLockoutDuration] = useState("15");
  const [resetLinkExpiry, setResetLinkExpiry] = useState("30");

  // Card 2 Lookups
  const [activeTab, setActiveTab] = useState<LookupTabKey>("subjects");
  const [newLookupValue, setNewLookupValue] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSavingGeneral, setIsSavingGeneral] = useState(false);
  const [isMutatingLookup, setIsMutatingLookup] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [settingsRes, subjectsRes, curriculaRes, logsRes] =
        await Promise.all([
          getAdminSettings(),
          getAdminSubjects(),
          getAdminCurricula(),
          getAdminAuditLogs(1).catch(() => ({ items: [] })),
        ]);

      setSettings(settingsRes ?? []);
      setSubjects(subjectsRes ?? []);
      setCurricula(curriculaRes ?? []);
      setRecentLogs(logsRes.items ?? []);

      const generalObj = extractSettingObject(
        settingsRes ?? [],
        "general_security",
      );
      if (generalObj) {
        if (typeof generalObj.support_whatsapp === "string") {
          setSupportWhatsapp(generalObj.support_whatsapp);
        }
        if (typeof generalObj.support_email === "string") {
          setSupportEmail(generalObj.support_email);
        }
        if (generalObj.lockout_minutes != null) {
          setLockoutDuration(String(generalObj.lockout_minutes));
        }
        if (generalObj.reset_expiry_minutes != null) {
          setResetLinkExpiry(String(generalObj.reset_expiry_minutes));
        }
      }

      const stagesObj = extractSettingObject(
        settingsRes ?? [],
        "lookups.stages",
      );
      if (stagesObj && Array.isArray(stagesObj.items)) {
        setStages(stagesObj.items.map(String));
      }

      const currenciesObj = extractSettingObject(
        settingsRes ?? [],
        "lookups.currencies",
      );
      if (currenciesObj && Array.isArray(currenciesObj.items)) {
        setCurrencies(currenciesObj.items.map(String));
      }
    } catch {
      setFeedback({
        type: "error",
        text: "تعذر تحميل إعدادات المنصة.",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleSaveGeneralSettings() {
    setFeedback(null);
    setIsSavingGeneral(true);
    try {
      await upsertAdminSetting({
        key: "general_security",
        category: "security",
        description: "الإعدادات العامة للتواصل وسياسات أمان الحسابات",
        is_public: true,
        value_json: {
          support_whatsapp: supportWhatsapp.trim(),
          support_email: supportEmail.trim(),
          lockout_minutes: Number(lockoutDuration) || 15,
          reset_expiry_minutes: Number(resetLinkExpiry) || 30,
        },
      });
      setFeedback({
        type: "success",
        text: "تم حفظ الإعدادات العامة والأمان بنجاح.",
      });
      await loadAll();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "تعذر حفظ الإعدادات.",
      });
    } finally {
      setIsSavingGeneral(false);
    }
  }

  async function handleAddLookupItem() {
    const val = newLookupValue.trim();
    if (!val) return;

    setFeedback(null);
    setIsMutatingLookup(true);
    try {
      if (activeTab === "subjects") {
        const slug = `subject-${Date.now().toString(36)}`;
        await createAdminSubject({
          slug,
          name_ar: val,
          name_en: val,
          is_active: true,
        });
      } else if (activeTab === "curricula") {
        const slug = `curriculum-${Date.now().toString(36)}`;
        await createAdminCurriculum({
          slug,
          name_ar: val,
          name_en: val,
          is_active: true,
        });
      } else if (activeTab === "stages") {
        const next = Array.from(new Set([...stages, val]));
        await upsertAdminSetting({
          key: "lookups.stages",
          category: "lookups",
          description: "المراحل الدراسية المعيارية",
          is_public: true,
          value_json: { items: next },
        });
        setStages(next);
      } else {
        const next = Array.from(new Set([...currencies, val]));
        await upsertAdminSetting({
          key: "lookups.currencies",
          category: "lookups",
          description: "العملات المعيارية المعتمدة",
          is_public: true,
          value_json: { items: next },
        });
        setCurrencies(next);
      }

      setNewLookupValue("");
      setFeedback({
        type: "success",
        text: `تمت إضافة (${val}) بنجاح.`,
      });
      await loadAll();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "تعذر إضافة العنصر.",
      });
    } finally {
      setIsMutatingLookup(false);
    }
  }

  async function handleRemoveLookupChip(item: {
    id?: string;
    label: string;
  }) {
    setFeedback(null);
    setIsMutatingLookup(true);
    try {
      if (activeTab === "subjects" && item.id) {
        await deleteAdminSubject(item.id);
      } else if (activeTab === "curricula" && item.id) {
        await deleteAdminCurriculum(item.id);
      } else if (activeTab === "stages") {
        const next = stages.filter((s) => s !== item.label);
        await upsertAdminSetting({
          key: "lookups.stages",
          category: "lookups",
          description: "المراحل الدراسية المعيارية",
          is_public: true,
          value_json: { items: next },
        });
        setStages(next);
      } else if (activeTab === "currencies") {
        const next = currencies.filter((c) => c !== item.label);
        await upsertAdminSetting({
          key: "lookups.currencies",
          category: "lookups",
          description: "العملات المعيارية المعتمدة",
          is_public: true,
          value_json: { items: next },
        });
        setCurrencies(next);
      }

      setFeedback({
        type: "success",
        text: `تمت إزالة (${item.label}).`,
      });
      await loadAll();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "تعذر إزالة العنصر.",
      });
    } finally {
      setIsMutatingLookup(false);
    }
  }

  const activeChips = useMemo<Array<{ id?: string; label: string }>>(() => {
    if (activeTab === "subjects") {
      return subjects.map((s) => ({ id: s.id, label: s.name_ar }));
    }
    if (activeTab === "curricula") {
      return curricula.map((c) => ({ id: c.id, label: c.name_ar }));
    }
    if (activeTab === "stages") {
      return stages.map((s) => ({ label: s }));
    }
    return currencies.map((c) => ({ label: c }));
  }, [activeTab, subjects, curricula, stages, currencies]);

  const latestModifiedText = useMemo(() => {
    const latestSetting = settings[0]?.updated_at;
    const latestAudit = recentLogs[0]?.created_at;
    const refIso = latestSetting ?? latestAudit;
    if (!refIso) return "آخر تعديل: محدّث الآن";
    return `آخر تعديل: مدير النظام · ${formatRelativeOrDateAr(refIso)}`;
  }, [settings, recentLogs]);

  const timelineItems = useMemo(() => {
    const relevant = recentLogs.slice(0, 3);
    return relevant.map((log, idx) => {
      const dotColor =
        idx === 0
          ? "bg-[#3F72AF]"
          : idx === 1
            ? "bg-[#16A34A]"
            : "bg-[#D97706]";
      const a = log.action.toLowerCase();
      let title = log.action;
      if (a.includes("setting")) title = "تحديث الإعدادات العامة للمنصة";
      else if (a.includes("subject.created")) title = "إضافة مادة دراسية جديدة";
      else if (a.includes("subject.deleted")) title = "حذف مادة دراسية";
      else if (a.includes("curriculum")) title = "تحديث قائمة المناهج الدراسية";
      else if (a.includes("approve")) title = "اعتماد وتفعيل حساب جديد";
      else if (a.includes("reject")) title = "رفض طلب تسجيل";
      else if (a.includes("login")) title = "تسجيل دخول لبوابة الإدارة";
      return {
        id: log.id,
        title,
        subtitle: `مدير النظام · ${formatRelativeOrDateAr(log.created_at)}`,
        dotColor,
      };
    });
  }, [recentLogs]);

  const currentPlaceholder =
    LOOKUP_TABS.find((t) => t.key === activeTab)?.placeholder ??
    "أضف عنصراً جديداً...";

  return (
    <>
      {/* Top Header Row */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] leading-[1.3] font-bold text-[#112D4E]">
            إعدادات المنصة
          </h1>
          <p className="mt-1 text-[13.5px] font-normal text-[#5A6B7C]">
            التحكم في بيانات التواصل، إعدادات الأمان، والقوائم المعيارية.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden shrink-0 items-center gap-2 rounded-full border border-[#112D4E]/[0.08] bg-white px-4 py-2 text-[12.5px] tabular-nums text-[#52657A] sm:inline-flex">
            <svg
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 text-[#5A6B7C]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>{latestModifiedText}</span>
          </div>

          <AdminNotificationBell />
        </div>
      </header>

      {feedback && (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-[13.5px] font-semibold ${
            feedback.type === "success"
              ? "border-[#CBE0D5] bg-[#EEF8F1] text-[#15803D]"
              : "border-[#FECDD3] bg-[#FDF2F5] text-[#BE123C]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[66fr_34fr]">
          <div className="flex flex-col gap-6">
            <div className="h-[290px] animate-pulse rounded-[24px] bg-white" />
            <div className="h-[240px] animate-pulse rounded-[24px] bg-white" />
          </div>
          <div className="h-[310px] animate-pulse rounded-[24px] bg-white" />
        </div>
      ) : (
        /* TWO-COLUMN BENTO SETTINGS WORKSPACE (66% Right · 34% Left, 24px gap) */
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,66fr)_minmax(0,34fr)]">
          {/* RIGHT SETTINGS COLUMN (66%, 24px vertical gap) */}
          <div className="flex flex-col gap-6">
            {/* Card 1 — الإعدادات العامة والأمان */}
            <section
              aria-labelledby="general-settings-heading"
              className="rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
            >
              <h2
                id="general-settings-heading"
                className="text-[17px] leading-[1.4] font-bold text-[#112D4E]"
              >
                الإعدادات العامة والأمان
              </h2>

              <div className="mt-[18px] grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Field 1 */}
                <div className="flex flex-col">
                  <label
                    htmlFor="support-whatsapp"
                    className="mb-2 text-[13.5px] font-semibold text-[#112D4E]"
                  >
                    رقم واتساب الدعم الرسمي
                  </label>
                  <input
                    id="support-whatsapp"
                    type="text"
                    dir="ltr"
                    value={supportWhatsapp}
                    onChange={(e) => setSupportWhatsapp(e.target.value)}
                    className="h-[52px] w-full rounded-[16px] border border-[#112D4E]/[0.08] bg-[#F4F6FA] px-4 text-right text-[14px] font-semibold tabular-nums text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/15 focus:outline-none"
                  />
                  <p className="mt-1.5 text-[12px] font-normal text-[#5A6B7C]">
                    يظهر في تذييل الموقع وشاشات المساعدة
                  </p>
                </div>

                {/* Field 2 */}
                <div className="flex flex-col">
                  <label
                    htmlFor="support-email"
                    className="mb-2 text-[13.5px] font-semibold text-[#112D4E]"
                  >
                    البريد الإلكتروني للدعم
                  </label>
                  <input
                    id="support-email"
                    type="email"
                    dir="ltr"
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    className="h-[52px] w-full rounded-[16px] border border-[#112D4E]/[0.08] bg-[#F4F6FA] px-4 text-right text-[14px] font-semibold text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/15 focus:outline-none"
                  />
                </div>

                {/* Field 3 */}
                <div className="flex flex-col">
                  <label
                    htmlFor="lockout-duration"
                    className="mb-2 text-[13.5px] font-semibold text-[#112D4E]"
                  >
                    مدة قفل الحساب بعد 5 محاولات (دقيقة)
                  </label>
                  <input
                    id="lockout-duration"
                    type="text"
                    dir="rtl"
                    value={lockoutDuration}
                    onChange={(e) => setLockoutDuration(e.target.value)}
                    className="h-[52px] w-full rounded-[16px] border border-[#112D4E]/[0.08] bg-[#F4F6FA] px-4 text-right text-[14px] font-semibold tabular-nums text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/15 focus:outline-none"
                  />
                </div>

                {/* Field 4 */}
                <div className="flex flex-col">
                  <label
                    htmlFor="reset-link-expiry"
                    className="mb-2 text-[13.5px] font-semibold text-[#112D4E]"
                  >
                    صلاحية رابط استعادة كلمة المرور (دقيقة)
                  </label>
                  <input
                    id="reset-link-expiry"
                    type="text"
                    dir="rtl"
                    value={resetLinkExpiry}
                    onChange={(e) => setResetLinkExpiry(e.target.value)}
                    className="h-[52px] w-full rounded-[16px] border border-[#112D4E]/[0.08] bg-[#F4F6FA] px-4 text-right text-[14px] font-semibold tabular-nums text-[#112D4E] transition-colors focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/15 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-start border-t border-[#EEF2F6] pt-4">
                <button
                  type="button"
                  disabled={isSavingGeneral}
                  onClick={handleSaveGeneralSettings}
                  className="inline-flex h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#112D4E] px-7 text-[14px] font-semibold text-white transition-colors hover:bg-[#193d68] disabled:opacity-60"
                >
                  <span>
                    {isSavingGeneral ? "جاري الحفظ..." : "حفظ الإعدادات"}
                  </span>
                </button>
              </div>
            </section>

            {/* Card 2 — القوائم المعيارية (Lookups) */}
            <section
              aria-labelledby="lookups-heading"
              className="rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="lookups-heading"
                  className="text-[17px] leading-[1.4] font-bold text-[#112D4E]"
                >
                  القوائم المعيارية
                </h2>

                {/* Clean segmented tabs (#F4F6FA, 12px radius, 4px padding) */}
                <div
                  role="tablist"
                  aria-label="تصنيف القوائم المعيارية"
                  className="inline-flex flex-wrap items-center gap-1 rounded-[12px] bg-[#F4F6FA] p-1"
                >
                  {LOOKUP_TABS.map((tab) => {
                    const selected = activeTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveTab(tab.key)}
                        className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-[13px] transition-all ${
                          selected
                            ? "bg-white font-bold text-[#112D4E] shadow-[0_1px_2px_rgba(17,45,78,0.08)]"
                            : "bg-transparent font-medium text-[#52657A] hover:text-[#112D4E]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inline Add Bar */}
              <div className="mt-4 flex items-center gap-2.5">
                <input
                  type="text"
                  dir="rtl"
                  value={newLookupValue}
                  onChange={(e) => setNewLookupValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void handleAddLookupItem();
                    }
                  }}
                  placeholder={currentPlaceholder}
                  aria-label="أضف عنصراً جديداً إلى القائمة المعيارية"
                  className="h-[46px] min-w-0 flex-1 rounded-[16px] border border-[#112D4E]/[0.08] bg-[#F4F6FA] px-4 text-right text-[13.5px] text-[#112D4E] transition-colors placeholder:text-[#5A6B7C] focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/15 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isMutatingLookup}
                  onClick={handleAddLookupItem}
                  className="inline-flex h-[46px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#3F72AF] px-5 text-[13.5px] font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
                >
                  <span>+ إضافة</span>
                </button>
              </div>

              {/* Wrapping Soft Pastel Chips Area */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {activeChips.length === 0 ? (
                  <p className="text-[13px] text-[#5A6B7C]">
                    لا توجد عناصر مضافة في هذه القائمة بعد.
                  </p>
                ) : (
                  activeChips.map((chip) => (
                    <span
                      key={chip.id ?? chip.label}
                      className="inline-flex items-center gap-2 rounded-full border border-[#3F72AF]/[0.14] bg-[#EBF3FA] px-3.5 py-2 text-[13px] font-semibold text-[#112D4E]"
                    >
                      <span>{chip.label}</span>
                      <button
                        type="button"
                        disabled={isMutatingLookup}
                        aria-label={`إزالة ${chip.label}`}
                        onClick={() => handleRemoveLookupChip(chip)}
                        className="cursor-pointer border-0 bg-transparent p-0 text-[#4B607F] transition-colors hover:text-[#112D4E]"
                      >
                        <svg
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M18 6 6 18" />
                          <path d="m6 6 12 12" />
                        </svg>
                      </button>
                    </span>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* LEFT STICKY AUDIT COLUMN (34%) */}
          <aside
            aria-labelledby="audit-log-heading"
            className="rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)] lg:sticky lg:top-8"
          >
            <h2
              id="audit-log-heading"
              className="text-[17px] leading-[1.4] font-bold text-[#112D4E]"
            >
              سجل آخر التعديلات
            </h2>

            {timelineItems.length === 0 ? (
              <p className="mt-4 text-[13px] text-[#5A6B7C]">
                لم تُسجّل تعديلات حديثة بعد.
              </p>
            ) : (
              <ul className="mt-4 flex flex-col gap-3.5">
                {timelineItems.map((item, idx) => (
                  <li
                    key={item.id}
                    className={`flex items-center gap-2.5 ${
                      idx < timelineItems.length - 1
                        ? "border-b border-[#EEF2F6] pb-3.5"
                        : ""
                    }`}
                  >
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${item.dotColor}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-[13.5px] leading-[1.45] font-semibold text-[#112D4E]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[12px] font-normal tabular-nums text-[#5A6B7C]">
                        {item.subtitle}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {/* Soft Ice-Blue info callout */}
            <div className="mt-5 rounded-[16px] bg-[#EBF3FA] p-3.5">
              <p className="text-[12.5px] leading-[1.6] font-normal text-[#112D4E]">
                أي تعديل في القوائم المعيارية ينعكس فوراً في نماذج المدرسين
                وفلاتر الدليل العام.
              </p>
            </div>

            {/* Quiet Steel Blue footer link */}
            <div className="mt-4 border-t border-[#EEF2F6] pt-3.5">
              <Link
                href="/admin/audit-logs"
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#3F72AF] transition-colors hover:underline"
              >
                <span>عرض سجل التدقيق الكامل</span>
                <span aria-hidden="true">←</span>
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
