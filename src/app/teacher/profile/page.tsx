"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";

interface PriceRow {
  id: string;
  countryLabel: string;
  unitLabel: string;
  currencyShort: string;
  amount: string;
}

type ProfileStatus = "draft_unsent" | "draft_saved" | "pending_review";

const CURRENCY_OPTIONS = [
  { id: "egp", countryLabel: "مصر (EGP)", unitLabel: "ج.م / حصة", currencyShort: "ج.م", defaultAmount: "150" },
  { id: "sar", countryLabel: "السعودية (SAR)", unitLabel: "ر.س / حصة", currencyShort: "ر.س", defaultAmount: "35" },
  { id: "aed", countryLabel: "الإمارات (AED)", unitLabel: "د.إ / حصة", currencyShort: "د.إ", defaultAmount: "40" },
  { id: "kwd", countryLabel: "الكويت (KWD)", unitLabel: "د.ك / حصة", currencyShort: "د.ك", defaultAmount: "4" },
  { id: "qar", countryLabel: "قطر (QAR)", unitLabel: "ر.ق / حصة", currencyShort: "ر.ق", defaultAmount: "40" },
  { id: "jod", countryLabel: "الأردن (JOD)", unitLabel: "د.أ / حصة", currencyShort: "د.أ", defaultAmount: "8" },
];

const INITIAL_PRICING: PriceRow[] = [
  {
    id: "egp",
    countryLabel: "مصر (EGP)",
    unitLabel: "ج.م / حصة",
    currencyShort: "ج.م",
    amount: "150",
  },
  {
    id: "sar",
    countryLabel: "السعودية (SAR)",
    unitLabel: "ر.س / حصة",
    currencyShort: "ر.س",
    amount: "35",
  },
];

const BIO_MAX = 300;

function isValidVideoUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  return /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be|vimeo\.com)\/.+/i.test(
    trimmed,
  );
}

interface ChipGroupProps {
  label: string;
  addLabel: string;
  placeholder: string;
  items: string[];
  onRemove: (item: string) => void;
  onAdd: (item: string) => void;
}

function ChipGroup({
  label,
  addLabel,
  placeholder,
  items,
  onRemove,
  onAdd,
}: ChipGroupProps) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");

  function handleConfirm() {
    const val = draft.trim();
    if (val && !items.includes(val)) {
      onAdd(val);
    }
    setDraft("");
    setAdding(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13.5px] font-semibold text-[#112D4E]">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        {items.map((item) => (
          <span
            key={item}
            className="inline-flex items-center gap-2 rounded-full border border-[#3F72AF]/12 bg-[#EBF3FA] px-3.5 py-1.5 text-[13px] font-semibold text-[#112D4E]"
          >
            <span>{item}</span>
            <button
              type="button"
              onClick={() => onRemove(item)}
              aria-label={`إزالة ${item}`}
              className="text-[#3F72AF] transition-colors duration-150 hover:text-[#112D4E]"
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
        ))}

        {adding ? (
          <div className="inline-flex items-center gap-1.5">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleConfirm();
                } else if (e.key === "Escape") {
                  setDraft("");
                  setAdding(false);
                }
              }}
              placeholder={placeholder}
              autoFocus
              className="h-8 w-40 rounded-full border border-[#3F72AF] bg-white px-3 text-[13px] font-medium text-[#112D4E] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleConfirm}
              className="rounded-full bg-[#112D4E] px-3 py-1 text-[12px] font-semibold text-white hover:bg-[#3F72AF]"
            >
              إضافة
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#3F72AF] px-3.5 py-1.5 text-[13px] font-semibold text-[#3F72AF] transition-colors duration-150 hover:bg-[#EBF3FA]/60"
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
              <path d="M5 12h14" />
              <path d="M12 5v14" />
            </svg>
            <span>{addLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default function TeacherProfileEditorPage() {
  const [displayName, setDisplayName] = useState("أ. منى سعيد");
  const [experience, setExperience] = useState("8 سنوات");
  const [bio, setBio] = useState(
    "معلمة لغة عربية بخبرة 8 سنوات في تدريس المنهجين المصري والسعودي للمرحلتين الإعدادية والثانوية، مع تركيز على تبسيط النحو والبلاغة وتدريبات الفهم القرائي.",
  );

  const [subjects, setSubjects] = useState<string[]>([
    "اللغة العربية",
    "النحو والبلاغة",
  ]);
  const [curricula, setCurricula] = useState<string[]>([
    "المنهج المصري",
    "المنهج السعودي",
  ]);
  const [stages, setStages] = useState<string[]>([
    "المرحلة الإعدادية",
    "المرحلة الثانوية",
  ]);

  const [videoUrl, setVideoUrl] = useState("https://youtu.be/makan-intro-01");
  const [pricingRows, setPricingRows] = useState<PriceRow[]>(INITIAL_PRICING);
  const [status, setStatus] = useState<ProfileStatus>("draft_unsent");

  const [avatarUrl, setAvatarUrl] = useState("/images/teacher_female_vector.png");
  const [coverUrl, setCoverUrl] = useState<string | null>(null);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const videoValid = useMemo(() => isValidVideoUrl(videoUrl), [videoUrl]);

  const availableCurrencies = useMemo(
    () =>
      CURRENCY_OPTIONS.filter(
        (opt) => !pricingRows.some((row) => row.id === opt.id),
      ),
    [pricingRows],
  );

  function handleAddCurrency() {
    const next = availableCurrencies[0];
    if (!next) return;
    setPricingRows((prev) => [
      ...prev,
      {
        id: next.id,
        countryLabel: next.countryLabel,
        unitLabel: next.unitLabel,
        currencyShort: next.currencyShort,
        amount: next.defaultAmount,
      },
    ]);
  }

  function handlePriceChange(id: string, value: string) {
    const numeric = value.replace(/[^\d.]/g, "");
    setPricingRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, amount: numeric } : row)),
    );
  }

  function handleRemovePrice(id: string) {
    if (pricingRows.length <= 1) return;
    setPricingRows((prev) => prev.filter((row) => row.id !== id));
  }

  function handleImageSelect(
    file: File | undefined,
    setter: (url: string) => void,
  ) {
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setter(objectUrl);
  }

  const statusMeta = useMemo(() => {
    switch (status) {
      case "pending_review":
        return {
          text: "تم الإرسال للمراجعة",
          bg: "#EEF8F1",
          color: "#15803D",
          dot: "#15803D",
        };
      case "draft_saved":
        return {
          text: "تم حفظ المسودة",
          bg: "#EBF3FA",
          color: "#3F72AF",
          dot: "#3F72AF",
        };
      default:
        return {
          text: "مسودة غير مرسلة",
          bg: "#FEF6DC",
          color: "#9A6B12",
          dot: "#9A6B12",
        };
    }
  }, [status]);

  const previewMetaText = useMemo(() => {
    const parts: string[] = [];
    if (subjects.length > 0) parts.push(subjects[0]);
    if (curricula.length > 0) parts.push(curricula.join(" و"));
    if (stages.length > 0) parts.push(stages.join(" و"));
    if (parts.length === 0 && experience.trim()) {
      parts.push(`${experience.trim()} خبرة`);
    }
    return parts.join(" · ") || "أضف المواد والمناهج الدراسية";
  }, [subjects, curricula, stages, experience]);

  const previewPricesSummary = useMemo(() => {
    const items = pricingRows
      .filter((r) => r.amount.trim() !== "")
      .map((r) => `${r.amount} ${r.currencyShort}`);
    if (items.length === 0) return "أضف أسعار الحصص";
    return `الأسعار (${items.join(" · ")}) تظهر للمسجّلين فقط`;
  }, [pricingRows]);

  return (
    <div id="profile-editor" className="min-w-0">
      <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 p-5 sm:p-8">
          {/* Top Header */}
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <nav
                aria-label="مسار الصفحة"
                className="flex items-center gap-2 text-[13px] text-[#52657A]"
              >
                <Link
                  href="/teacher/dashboard"
                  className="transition-colors duration-150 hover:text-[#112D4E]"
                >
                  لوحة المدرس
                </Link>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[#112D4E]">
                  الملف الشخصي
                </span>
              </nav>
              <h1 className="mt-1 text-[24px] font-bold leading-[1.3] text-[#112D4E] sm:text-[26px]">
                تعديل الملف والأسعار
              </h1>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span
                role="status"
                className="inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-semibold"
                style={{
                  backgroundColor: statusMeta.bg,
                  color: statusMeta.color,
                }}
              >
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: statusMeta.dot }}
                  aria-hidden="true"
                />
                <span>{statusMeta.text}</span>
              </span>

              <button
                type="button"
                aria-label="الإشعارات"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E8EDF4] bg-white text-[#112D4E] shadow-[0_2px_8px_rgba(17,45,78,0.04)] transition-colors duration-150 hover:bg-[#EEF2F7]"
              >
                <span className="relative inline-flex items-center justify-center">
                  <svg
                    aria-hidden="true"
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                  </svg>
                  <span
                    className="absolute -top-0.5 -right-0.5 box-content h-2 w-2 rounded-full border-2 border-white bg-[#3F72AF]"
                    aria-hidden="true"
                  />
                </span>
              </button>
            </div>
          </header>

          {/* 2-Column Asymmetric Editor Grid */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,66fr)_minmax(0,34fr)]">
            {/* RIGHT 66%: Editor Form Cards */}
            <div className="flex min-w-0 flex-col gap-5">
              {/* CARD 1: الهوية والنبذة التعريفية */}
              <section
                aria-labelledby="identity-card-title"
                className="flex flex-col gap-5 rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2
                    id="identity-card-title"
                    className="text-[18px] font-bold leading-[1.4] text-[#112D4E]"
                  >
                    الهوية والنبذة التعريفية
                  </h2>
                  <span className="text-[13px] font-normal text-[#52657A]">
                    تظهر في أعلى ملفك
                  </span>
                </div>

                {/* Cover & Overlapping Portrait Uploader */}
                <div>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleImageSelect(e.target.files?.[0], (url) =>
                        setCoverUrl(url),
                      )
                    }
                  />
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleImageSelect(e.target.files?.[0], (url) =>
                        setAvatarUrl(url),
                      )
                    }
                  />

                  <div
                    className="relative flex h-[120px] items-start justify-end overflow-hidden rounded-[18px] p-3.5"
                    style={
                      coverUrl
                        ? {
                            backgroundImage: `url(${coverUrl})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                          }
                        : {
                            background:
                              "linear-gradient(135deg, #FCE6ED 0%, #DBE2EF 100%)",
                          }
                    }
                  >
                    <button
                      type="button"
                      onClick={() => coverInputRef.current?.click()}
                      className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#112D4E] shadow-[0_4px_12px_rgba(17,45,78,0.08)] transition-colors duration-150 hover:bg-[#F4F6FA]"
                    >
                      <svg
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                        <circle cx="12" cy="13" r="3" />
                      </svg>
                      <span>تغيير الغلاف</span>
                    </button>
                  </div>

                  <div className="relative z-10 -mt-[40px] flex items-end justify-between px-4">
                    <div className="relative inline-flex">
                      <div
                        className="flex h-[96px] w-[88px] items-end justify-center overflow-hidden rounded-[18px] border-[3px] border-white shadow-[0_8px_20px_rgba(17,45,78,0.12)]"
                        style={{
                          background:
                            "linear-gradient(155deg, #EC7B9B 0%, #FCE6ED 100%)",
                        }}
                      >
                        <img
                          src={avatarUrl}
                          alt={displayName || "صورة المدرس"}
                          className="block h-full w-full object-cover object-top"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => avatarInputRef.current?.click()}
                        aria-label="تغيير الصورة الشخصية"
                        className="absolute -bottom-1 -left-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#112D4E] text-white shadow-[0_3px_8px_rgba(17,45,78,0.20)] transition-colors duration-150 hover:bg-[#3F72AF]"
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
                          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                          <circle cx="12" cy="13" r="3" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Display Name + Years of Experience */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="display-name-input"
                      className="text-right text-[13.5px] font-semibold text-[#112D4E]"
                    >
                      الاسم المعروض
                    </label>
                    <input
                      id="display-name-input"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="اكتب اسمك كما يظهر للطلاب"
                      className="h-[52px] w-full rounded-[16px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14.5px] font-medium text-[#112D4E] placeholder:text-[#64748B] focus:border-[#3F72AF] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#3F72AF]/12"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="experience-input"
                      className="text-right text-[13.5px] font-semibold text-[#112D4E]"
                    >
                      سنوات الخبرة
                    </label>
                    <input
                      id="experience-input"
                      type="text"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      placeholder="مثال: 8 سنوات"
                      className="h-[52px] w-full rounded-[16px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14.5px] font-medium tabular-nums text-[#112D4E] placeholder:text-[#64748B] focus:border-[#3F72AF] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#3F72AF]/12"
                    />
                  </div>
                </div>

                {/* Bio Textarea */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="bio-textarea"
                      className="text-right text-[13.5px] font-semibold text-[#112D4E]"
                    >
                      النبذة التعريفية
                    </label>
                    <span className="text-[12px] font-normal tabular-nums text-[#52657A]">
                      {bio.length} / {BIO_MAX} حرف
                    </span>
                  </div>
                  <textarea
                    id="bio-textarea"
                    rows={3}
                    maxLength={BIO_MAX}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="عرّف الطلاب وأولياء الأمور بأسلوبك في التدريس وخبراتك..."
                    className="min-h-[96px] w-full resize-none rounded-[16px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 py-3 text-right text-[14px] font-normal leading-relaxed text-[#112D4E] placeholder:text-[#64748B] focus:border-[#3F72AF] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#3F72AF]/12"
                  />
                </div>
              </section>

              {/* CARD 2: المواد والمناهج الدراسية */}
              <section
                aria-labelledby="subjects-card-title"
                className="flex flex-col gap-5 rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2
                    id="subjects-card-title"
                    className="text-[18px] font-bold leading-[1.4] text-[#112D4E]"
                  >
                    المواد والمناهج الدراسية
                  </h2>
                  <span className="text-[13px] font-normal text-[#52657A]">
                    تُستخدم في بحث الدليل
                  </span>
                </div>

                <ChipGroup
                  label="المواد الدراسية"
                  addLabel="إضافة مادة"
                  placeholder="اسم المادة..."
                  items={subjects}
                  onAdd={(val) => setSubjects((prev) => [...prev, val])}
                  onRemove={(val) =>
                    setSubjects((prev) => prev.filter((item) => item !== val))
                  }
                />

                <ChipGroup
                  label="المناهج التعليمية"
                  addLabel="إضافة منهج"
                  placeholder="اسم المنهج..."
                  items={curricula}
                  onAdd={(val) => setCurricula((prev) => [...prev, val])}
                  onRemove={(val) =>
                    setCurricula((prev) => prev.filter((item) => item !== val))
                  }
                />

                <ChipGroup
                  label="المراحل الدراسية"
                  addLabel="إضافة مرحلة"
                  placeholder="اسم المرحلة..."
                  items={stages}
                  onAdd={(val) => setStages((prev) => [...prev, val])}
                  onRemove={(val) =>
                    setStages((prev) => prev.filter((item) => item !== val))
                  }
                />
              </section>

              {/* CARD 3: الفيديو التعريفي */}
              <section
                aria-labelledby="video-card-title"
                className="flex flex-col gap-4 rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2
                    id="video-card-title"
                    className="text-[18px] font-bold leading-[1.4] text-[#112D4E]"
                  >
                    الفيديو التعريفي
                  </h2>
                  <span className="text-[13px] font-normal tabular-nums text-[#52657A]">
                    1–2 دقيقة تعريفي
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="intro-video-url"
                    className="text-right text-[13.5px] font-semibold text-[#112D4E]"
                  >
                    رابط الفيديو (YouTube أو Vimeo)
                  </label>
                  <input
                    id="intro-video-url"
                    type="url"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://youtu.be/..."
                    dir="ltr"
                    className="h-[52px] w-full rounded-[16px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14.5px] font-medium tabular-nums text-[#112D4E] placeholder:text-[#64748B] focus:border-[#3F72AF] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#3F72AF]/12"
                  />
                </div>

                {videoValid ? (
                  <div className="flex items-center justify-between gap-3 rounded-[16px] bg-[#ECF8F2] p-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#14532D] text-white">
                        <svg
                          aria-hidden="true"
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polygon points="6 3 20 12 6 21 6 3" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-bold tabular-nums text-[#112D4E]">
                          تم التحقق من الفيديو · 01:45 دقيقة
                        </p>
                        <p className="truncate text-[12.5px] font-normal text-[#52657A]">
                          سيظهر مشغّل الفيديو مباشرة في بطاقة ملفك
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12.5px] font-semibold text-[#14532D]">
                      <svg
                        aria-hidden="true"
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      <span>صالح</span>
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 rounded-[16px] bg-[#FFF3ED] p-3.5">
                    <p className="text-[13px] font-medium text-[#C2410C]">
                      أدخل رابط فيديو صالح من YouTube أو Vimeo لعرضه في بطاقة ملفك.
                    </p>
                  </div>
                )}
              </section>

              {/* CARD 4: أسعار الحصص */}
              <section
                aria-labelledby="pricing-card-title"
                className="flex flex-col gap-4 rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2
                      id="pricing-card-title"
                      className="text-[18px] font-bold leading-[1.4] text-[#112D4E]"
                    >
                      أسعار الحصص
                    </h2>
                    <p className="mt-0.5 text-[13px] font-normal text-[#52657A]">
                      حدّد سعر الحصة الواحدة لكل دولة أو عملة متاحة.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddCurrency}
                    disabled={availableCurrencies.length === 0}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F4F6FA] px-4 py-2 text-[13px] font-semibold text-[#112D4E] transition-colors duration-150 hover:bg-[#EBF3FA] disabled:cursor-not-allowed disabled:opacity-50"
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
                      <path d="M5 12h14" />
                      <path d="M12 5v14" />
                    </svg>
                    <span>إضافة عملة</span>
                  </button>
                </div>

                <div className="flex flex-col gap-3">
                  {pricingRows.map((row) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[1.2fr_0.9fr_1fr_auto]"
                    >
                      <div className="flex h-[50px] items-center justify-between rounded-[14px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-[14px] font-semibold text-[#112D4E]">
                        <span>{row.countryLabel}</span>
                      </div>

                      <input
                        type="text"
                        inputMode="numeric"
                        value={row.amount}
                        onChange={(e) =>
                          handlePriceChange(row.id, e.target.value)
                        }
                        aria-label={`السعر بـ ${row.countryLabel}`}
                        className="h-[50px] w-full rounded-[14px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[15px] font-bold tabular-nums text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#3F72AF]/12"
                      />

                      <div className="flex h-[50px] items-center rounded-[14px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-[13.5px] font-medium text-[#52657A]">
                        <span>{row.unitLabel}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemovePrice(row.id)}
                        disabled={pricingRows.length <= 1}
                        aria-label={`حذف ${row.countryLabel}`}
                        className="flex h-10 w-10 items-center justify-center justify-self-end rounded-full text-[#52657A] transition-colors duration-150 hover:bg-[#F4F6FA] hover:text-[#112D4E] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <svg
                          aria-hidden="true"
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 6h18" />
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* LEFT 34%: Sticky Publish Action & Live Preview */}
            <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-8">
              {/* CARD A: Publish Action Card */}
              <section
                aria-labelledby="publish-card-title"
                className="flex flex-col gap-4 rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
              >
                <div>
                  <h2
                    id="publish-card-title"
                    className="text-[17px] font-bold leading-[1.4] text-[#112D4E]"
                  >
                    إرسال الملف للمراجعة
                  </h2>
                  <p className="mt-1 text-[14px] font-normal leading-[1.55] text-[#52657A]">
                    بعد الإرسال، يراجع فريق مكان بياناتك خلال 24 ساعة قبل ظهورك
                    في الدليل.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStatus("pending_review")}
                    className="inline-flex h-[52px] w-full items-center justify-between rounded-full bg-[#112D4E] pr-6 pl-2.5 text-[14.5px] font-bold text-white shadow-[0_12px_28px_rgba(17,45,78,0.22)] transition-colors duration-150 hover:bg-[#3F72AF]"
                  >
                    <span>إرسال للمراجعة</span>
                    <span
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/16"
                      aria-hidden="true"
                    >
                      ←
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStatus("draft_saved")}
                    className="inline-flex h-[46px] w-full items-center justify-center rounded-full bg-[#F4F6FA] text-[14px] font-semibold text-[#112D4E] transition-colors duration-150 hover:bg-[#EBF3FA]"
                  >
                    حفظ كمسودة
                  </button>
                </div>
              </section>

              {/* CARD B: Live Directory Card Preview */}
              <section
                aria-labelledby="parent-preview-title"
                className="flex flex-col gap-3.5 rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2
                    id="parent-preview-title"
                    className="text-[15.5px] font-bold leading-[1.4] text-[#112D4E]"
                  >
                    معاينة بطاقتك في الدليل
                  </h2>
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#52657A]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </div>

                <div className="flex flex-col gap-3 rounded-[20px] border border-[#112D4E]/[0.06] bg-white p-3.5 shadow-[0_6px_20px_rgba(17,45,78,0.05)]">
                  <div
                    className="relative flex aspect-video w-full items-end justify-center overflow-hidden rounded-[16px]"
                    style={{
                      background:
                        "linear-gradient(155deg, #EC7B9B 0%, #FCE6ED 100%)",
                    }}
                  >
                    <img
                      src={avatarUrl}
                      alt={displayName || "صورة المدرس"}
                      className="block h-full w-full object-cover object-top"
                    />
                    {videoValid && (
                      <span
                        className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#112D4E]/72 px-2.5 py-1 text-[11.5px] font-semibold tabular-nums text-white backdrop-blur-md"
                        dir="ltr"
                      >
                        <span>▶</span>
                        <span>01:45</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5 px-0.5">
                    <div className="flex items-center gap-1.5">
                      <p className="text-[16px] font-bold leading-[1.35] text-[#112D4E]">
                        {displayName.trim() || "أ. منى سعيد"}
                      </p>
                      <span
                        title="مدرس معتمد"
                        aria-label="مدرس معتمد"
                        className="inline-flex shrink-0 items-center justify-center"
                      >
                        <svg
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <circle cx="12" cy="12" r="10" fill="#3F72AF" />
                          <path
                            d="M8.5 12.25l2.25 2.25 4.75-4.75"
                            stroke="#FFFFFF"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </div>

                    <p className="text-[12.5px] font-normal leading-[1.5] tabular-nums text-[#52657A]">
                      {previewMetaText}
                    </p>

                    <div className="mt-1.5 rounded-[12px] bg-[#F4F6FA] px-3 py-2 text-center text-[12px] font-medium tabular-nums text-[#52657A]">
                      {previewPricesSummary}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
  );
}
