"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAccessToken, ApiError } from "@/lib/api/client";
import { VideoThumbnailImg } from "@/components/shared/VideoThumbnailImg";
import {
  deleteTeacherPricing,
  getCurricula,
  getMyTeacherProfile,
  getSubjects,
  updateMyTeacherProfile,
  uploadTeacherAvatar,
  uploadTeacherCover,
  upsertTeacherPricing,
} from "@/lib/api/teachers";
import type {
  CurriculumLookup,
  SubjectLookup,
  TeacherPricingItem,
  TeacherProfile,
} from "@/lib/api/types";
import { getTeacherDefaultVisual } from "@/lib/teacherVisuals";
import { toEmbedVideoUrl } from "@/lib/videoEmbed";

const CURRENCY_META: Record<
  string,
  { label: string; unit: string; shortUnit: string }
> = {
  EGP: { label: "مصر (EGP)", unit: "ج.م / حصة", shortUnit: "ج.م" },
  SAR: { label: "السعودية (SAR)", unit: "ر.س / حصة", shortUnit: "ر.س" },
  AED: { label: "الإمارات (AED)", unit: "د.إ / حصة", shortUnit: "د.إ" },
  KWD: { label: "الكويت (KWD)", unit: "د.ك / حصة", shortUnit: "د.ك" },
  QAR: { label: "قطر (QAR)", unit: "ر.ق / حصة", shortUnit: "ر.ق" },
  BHD: { label: "البحرين (BHD)", unit: "د.ب / حصة", shortUnit: "د.ب" },
  OMR: { label: "عُمان (OMR)", unit: "ر.ع / حصة", shortUnit: "ر.ع" },
};

const STAGE_OPTIONS = [
  "التأسيس / التمهيدية",
  "المرحلة الابتدائية",
  "المرحلة الإعدادية",
  "المرحلة الثانوية",
  "المرحلة الجامعية",
];

export default function TeacherProfileEditorPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [subjects, setSubjects] = useState<SubjectLookup[]>([]);
  const [curricula, setCurricula] = useState<CurriculumLookup[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [bio, setBio] = useState("");
  const [yearsExp, setYearsExp] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [selectedCurricula, setSelectedCurricula] = useState<string[]>([]);
  const [selectedStages, setSelectedStages] = useState<string[]>([]);
  const [pricings, setPricings] = useState<TeacherPricingItem[]>([]);

  const [showAddSubject, setShowAddSubject] = useState(false);
  const [showAddCurriculum, setShowAddCurriculum] = useState(false);
  const [showAddStage, setShowAddStage] = useState(false);
  const [showAddCurrency, setShowAddCurrency] = useState(false);

  const [newCurrency, setNewCurrency] = useState("EGP");
  const [newPrice, setNewPrice] = useState("150");
  const [saving, setSaving] = useState(false);
  const [pricingBusy, setPricingBusy] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [coverBusy, setCoverBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace("/login");
      return;
    }

    Promise.all([getMyTeacherProfile(), getSubjects(), getCurricula()])
      .then(([prof, subs, currs]) => {
        setProfile(prof);
        setSubjects(subs);
        setCurricula(currs);

        setName(prof.name ?? "");
        setSpecialty(prof.specialty ?? "");
        setBio(prof.bio ?? "");
        setYearsExp(
          prof.years_of_experience != null
            ? String(prof.years_of_experience)
            : "",
        );
        setVideoUrl(prof.intro_video?.url ?? "");
        setSelectedSubjects((prof.subjects ?? []).map((s) => s.id));
        setSelectedCurricula((prof.curricula ?? []).map((c) => c.id));
        setSelectedStages(prof.stages ?? []);
        setPricings(prof.pricing ?? []);
      })
      .catch(() => {
        router.replace("/login");
      })
      .finally(() => setLoading(false));
  }, [router]);

  const visual = useMemo(() => getTeacherDefaultVisual(profile), [profile]);
  const isVideoValid = Boolean(toEmbedVideoUrl(videoUrl));
  const isApproved =
    profile?.approval_status?.toLowerCase() === "active" ||
    Boolean(profile?.is_public_visible);

  const selectedSubjectObjects = useMemo(
    () => subjects.filter((s) => selectedSubjects.includes(s.id)),
    [subjects, selectedSubjects],
  );
  const unselectedSubjects = useMemo(
    () => subjects.filter((s) => !selectedSubjects.includes(s.id)),
    [subjects, selectedSubjects],
  );

  const selectedCurriculumObjects = useMemo(
    () => curricula.filter((c) => selectedCurricula.includes(c.id)),
    [curricula, selectedCurricula],
  );
  const unselectedCurricula = useMemo(
    () => curricula.filter((c) => !selectedCurricula.includes(c.id)),
    [curricula, selectedCurricula],
  );

  const unselectedStages = useMemo(
    () => STAGE_OPTIONS.filter((st) => !selectedStages.includes(st)),
    [selectedStages],
  );

  const previewMetaLine = useMemo(() => {
    const parts: string[] = [];
    if (selectedSubjectObjects.length > 0) {
      parts.push(selectedSubjectObjects.map((s) => s.name_ar).join("، "));
    } else if (specialty.trim()) {
      parts.push(specialty.trim());
    }
    if (selectedCurriculumObjects.length > 0) {
      parts.push(selectedCurriculumObjects.map((c) => c.name_ar).join(" و"));
    }
    if (selectedStages.length > 0) {
      parts.push(
        selectedStages
          .map((s) => s.replace("المرحلة ", ""))
          .join(" و"),
      );
    } else if (yearsExp) {
      parts.push(`خبرة ${yearsExp} سنوات`);
    }
    return parts.join(" · ") || "مدرس معتمد في منصة مكان";
  }, [
    selectedSubjectObjects,
    selectedCurriculumObjects,
    selectedStages,
    specialty,
    yearsExp,
  ]);

  const previewPricesSummary = useMemo(() => {
    if (pricings.length === 0) {
      return "لم تُحدد أسعار بعد";
    }
    return pricings
      .map((p) => {
        const meta = CURRENCY_META[p.currency];
        const num = Number(p.price_per_session);
        return `${Number.isNaN(num) ? p.price_per_session : num} ${meta?.shortUnit ?? p.currency}`;
      })
      .join(" · ");
  }, [pricings]);

  const handleSaveProfile = async (submitForReview = false) => {
    setSaving(true);
    setFeedback(null);

    try {
      const trimmedVideo = videoUrl.trim();
      const updated = await updateMyTeacherProfile({
        name: name.trim(),
        specialty: specialty.trim() || null,
        bio: bio.trim() || null,
        years_of_experience: yearsExp ? Number(yearsExp) : null,
        stages: selectedStages,
        video_url: trimmedVideo || null,
        video_provider: trimmedVideo
          ? trimmedVideo.includes("vimeo")
            ? "vimeo"
            : "youtube"
          : undefined,
        subject_ids: selectedSubjects,
        curriculum_ids: selectedCurricula,
        submit_for_review: submitForReview,
      });
      setProfile(updated);
      setFeedback({
        type: "success",
        text: submitForReview
          ? "تم إرسال الملف للمراجعة وحفظ جميع التعديلات بنجاح."
          : "تم حفظ التعديلات بنجاح.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "تعذر حفظ التعديلات. تحقق من صحة البيانات.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddPricing = async () => {
    const numPrice = Number(newPrice);
    if (Number.isNaN(numPrice) || numPrice <= 0) {
      setFeedback({ type: "error", text: "أدخل سعراً صحيحاً أكبر من صفر." });
      return;
    }

    setPricingBusy(true);
    setFeedback(null);
    try {
      const saved = await upsertTeacherPricing(newCurrency, numPrice);
      setPricings((prev) => [
        ...prev.filter((p) => p.currency !== saved.currency),
        saved,
      ]);
      setShowAddCurrency(false);
      setFeedback({
        type: "success",
        text: `تم حفظ سعر الحصة بعملة ${newCurrency}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "تعذر حفظ السعر.",
      });
    } finally {
      setPricingBusy(false);
    }
  };

  const handleDeletePricing = async (id: string) => {
    setPricingBusy(true);
    setFeedback(null);
    try {
      await deleteTeacherPricing(id);
      setPricings((prev) => prev.filter((p) => p.id !== id));
    } catch {
      setFeedback({ type: "error", text: "تعذر حذف السعر." });
    } finally {
      setPricingBusy(false);
    }
  };

  const handleAvatarUpload = async (file?: File | null) => {
    if (!file) return;
    setAvatarBusy(true);
    setFeedback(null);
    try {
      const res = await uploadTeacherAvatar(file);
      setProfile((prev) =>
        prev ? { ...prev, avatar_url: res.avatar_url } : prev,
      );
      setFeedback({
        type: "success",
        text: "تم رفع الصورة الشخصية وحفظها بنجاح.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "تعذر رفع الصورة الشخصية.",
      });
    } finally {
      setAvatarBusy(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const handleCoverUpload = async (file?: File | null) => {
    if (!file) return;
    setCoverBusy(true);
    setFeedback(null);
    try {
      const res = await uploadTeacherCover(file);
      setProfile((prev) =>
        prev ? { ...prev, cover_url: res.cover_url } : prev,
      );
      setFeedback({
        type: "success",
        text: "تم رفع صورة الغلاف وحفظها بنجاح.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError ? err.message : "تعذر رفع صورة الغلاف.",
      });
    } finally {
      setCoverBusy(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  };

  if (loading) {
    return (
      <div
        dir="rtl"
        className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 p-6 lg:p-8"
      >
        <div className="h-14 w-64 animate-pulse rounded-2xl bg-[#E8EDF4]" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,66fr)_minmax(0,34fr)]">
          <div className="h-[520px] animate-pulse rounded-[24px] bg-white" />
          <div className="h-[420px] animate-pulse rounded-[24px] bg-white" />
        </div>
      </div>
    );
  }

  const avatarSrc = profile?.avatar_url || visual.avatarSrc;

  return (
    <div
      dir="rtl"
      className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-4 py-6 sm:px-6 lg:p-8"
    >
      {/* Top Header Row (exact Stitch Teacher Profile Editor) */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <nav
            aria-label="مسار الصفحة"
            className="flex items-center gap-2 text-[13px] text-[#52657A]"
          >
            <Link
              href="/teacher/dashboard"
              className="transition-colors hover:text-[#112D4E]"
            >
              لوحة المدرس
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#112D4E]">الملف الشخصي</span>
          </nav>
          <h1 className="mt-1 text-[26px] leading-[1.3] font-bold text-[#112D4E]">
            تعديل الملف والأسعار
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {/* Quiet Status Pill */}
          <span
            role="status"
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${
              isApproved
                ? "bg-[#ECF8F2] text-[#15803D]"
                : "bg-[#FEF6DC] text-[#9A6B12]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                isApproved ? "bg-[#15803D]" : "bg-[#9A6B12]"
              }`}
              aria-hidden="true"
            />
            <span>{isApproved ? "مفعّل ومنشور في الدليل" : "مسودة / قيد المراجعة"}</span>
          </span>

          {/* Circular Notification Bell */}
          <Link
            href="/notifications"
            aria-label="الإشعارات"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E8EDF4] bg-white text-[#112D4E] shadow-[0_2px_8px_rgba(17,45,78,0.04)] transition-colors hover:bg-[#EEF2F7]"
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
          </Link>
        </div>
      </header>

      {feedback && (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-[13.5px] font-semibold ${
            feedback.type === "success"
              ? "border-[#BBF7D0] bg-[#ECF8F2] text-[#15803D]"
              : "border-[#FECDD3] bg-[#FDF2F5] text-[#BE123C]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* 2-Column Asymmetric Bento Grid (66% Right Form Cards | 34% Left Sticky Action & Live Preview) */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,66fr)_minmax(0,34fr)]">
        {/* RIGHT 66% COLUMN — 4 Bento Cards */}
        <div className="flex min-w-0 flex-col gap-5">
          {/* CARD 1: الهوية والنبذة التعريفية */}
          <section
            aria-labelledby="identity-card-title"
            className="flex flex-col gap-5 rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="identity-card-title"
                className="text-[18px] leading-[1.4] font-bold text-[#112D4E]"
              >
                الهوية والنبذة التعريفية
              </h2>
              <span className="text-[13px] font-normal text-[#52657A]">
                تظهر في أعلى ملفك
              </span>
            </div>

            {/* Live Cover & Overlapping Portrait Uploader */}
            <div>
              <div
                className="relative flex h-[120px] items-start justify-end overflow-hidden rounded-[18px] p-3.5"
                style={{
                  background: profile?.cover_url
                    ? undefined
                    : visual.coverGradient,
                }}
              >
                {profile?.cover_url ? (
                  <img
                    src={profile.cover_url}
                    alt="غلاف المدرس"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : null}

                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => void handleCoverUpload(e.target.files?.[0])}
                />
                <button
                  type="button"
                  disabled={coverBusy}
                  onClick={() => coverInputRef.current?.click()}
                  className="relative z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#112D4E] shadow-[0_4px_12px_rgba(17,45,78,0.08)] transition-colors hover:bg-[#F4F6FA] disabled:opacity-60"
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
                  <span>{coverBusy ? "جاري الرفع..." : "تغيير الغلاف"}</span>
                </button>
              </div>

              {/* Overlapping Rounded-Square Portrait */}
              <div className="relative z-10 -mt-[40px] flex items-end justify-between px-4">
                <div className="relative inline-flex">
                  <div
                    className="flex h-[96px] w-[88px] items-end justify-center overflow-hidden rounded-[18px] border-[3px] border-white shadow-[0_8px_20px_rgba(17,45,78,0.12)]"
                    style={{ background: visual.avatarGradient }}
                  >
                    <img
                      src={avatarSrc}
                      alt={name || "المدرس"}
                      onError={(e) => {
                        e.currentTarget.src = visual.avatarSrc;
                      }}
                      className="block h-full w-full object-cover object-top"
                    />
                  </div>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => void handleAvatarUpload(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    disabled={avatarBusy}
                    aria-label="تغيير الصورة الشخصية"
                    title="تغيير الصورة الشخصية"
                    onClick={() => avatarInputRef.current?.click()}
                    className="absolute -bottom-1 -left-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#112D4E] text-white shadow-[0_3px_8px_rgba(17,45,78,0.20)] transition-colors hover:bg-[#3F72AF] disabled:opacity-60"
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

            {/* 2-Column Tactile Inputs: Display Name + Years of Experience */}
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
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="اكتب اسمك كما يظهر للطلاب"
                  className="h-[52px] w-full rounded-[16px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14.5px] font-medium text-[#112D4E] placeholder:text-[#64748B] transition-all focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/12 focus:outline-none"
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
                  type="number"
                  min={0}
                  max={60}
                  value={yearsExp}
                  onChange={(e) => setYearsExp(e.target.value)}
                  placeholder="مثال: 8"
                  className="h-[52px] w-full rounded-[16px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14.5px] font-medium tabular-nums text-[#112D4E] placeholder:text-[#64748B] transition-all focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/12 focus:outline-none"
                />
              </div>
            </div>

            {/* Specialty */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="specialty-input"
                className="text-right text-[13.5px] font-semibold text-[#112D4E]"
              >
                التخصص الرئيسي
              </label>
              <input
                id="specialty-input"
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="مثال: الرياضيات، العلوم · المرحلة الثانوية"
                className="h-[52px] w-full rounded-[16px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-right text-[14.5px] font-medium text-[#112D4E] placeholder:text-[#64748B] transition-all focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/12 focus:outline-none"
              />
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
                  {bio.length} / 300 حرف
                </span>
              </div>
              <textarea
                id="bio-textarea"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="عرّف الطلاب وأولياء الأمور بأسلوبك في التدريس وخبراتك..."
                className="min-h-[96px] w-full resize-none rounded-[16px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 py-3 text-right text-[14px] leading-relaxed font-normal text-[#112D4E] placeholder:text-[#64748B] transition-all focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/12 focus:outline-none"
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
                className="text-[18px] leading-[1.4] font-bold text-[#112D4E]"
              >
                المواد والمناهج الدراسية
              </h2>
              <span className="text-[13px] font-normal text-[#52657A]">
                تُستخدم في بحث الدليل
              </span>
            </div>

            {/* Group 1: Subjects */}
            <div className="flex flex-col gap-2">
              <span className="text-[13.5px] font-semibold text-[#112D4E]">
                المواد الدراسية
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {selectedSubjectObjects.map((sub) => (
                  <span
                    key={sub.id}
                    className="inline-flex items-center gap-2 rounded-full border border-[#3F72AF]/15 bg-[#EBF3FA] px-3.5 py-1.5 text-[13px] font-semibold text-[#112D4E]"
                  >
                    <span>{sub.name_ar}</span>
                    <button
                      type="button"
                      aria-label={`إزالة ${sub.name_ar}`}
                      onClick={() =>
                        setSelectedSubjects((prev) =>
                          prev.filter((id) => id !== sub.id),
                        )
                      }
                      className="cursor-pointer text-[#3F72AF] transition-colors hover:text-[#112D4E]"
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
                {unselectedSubjects.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAddSubject((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-[#3F72AF] px-3.5 py-1.5 text-[13px] font-semibold text-[#3F72AF] transition-colors hover:bg-[#EBF3FA]/60"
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
                    <span>إضافة مادة</span>
                  </button>
                )}
              </div>
              {showAddSubject && unselectedSubjects.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1.5 rounded-2xl border border-[#E2E7F0] bg-[#F8FAFC] p-3">
                  {unselectedSubjects.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        setSelectedSubjects((prev) => [...prev, sub.id]);
                        setShowAddSubject(false);
                      }}
                      className="cursor-pointer rounded-full border border-[#DBE2EF] bg-white px-3 py-1 text-[12.5px] font-semibold text-[#112D4E] transition-colors hover:border-[#3F72AF] hover:bg-[#EBF3FA]"
                    >
                      + {sub.name_ar}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Group 2: Curricula */}
            <div className="flex flex-col gap-2">
              <span className="text-[13.5px] font-semibold text-[#112D4E]">
                المناهج التعليمية
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {selectedCurriculumObjects.map((curr) => (
                  <span
                    key={curr.id}
                    className="inline-flex items-center gap-2 rounded-full border border-[#3F72AF]/15 bg-[#EBF3FA] px-3.5 py-1.5 text-[13px] font-semibold text-[#112D4E]"
                  >
                    <span>{curr.name_ar}</span>
                    <button
                      type="button"
                      aria-label={`إزالة ${curr.name_ar}`}
                      onClick={() =>
                        setSelectedCurricula((prev) =>
                          prev.filter((id) => id !== curr.id),
                        )
                      }
                      className="cursor-pointer text-[#3F72AF] transition-colors hover:text-[#112D4E]"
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
                {unselectedCurricula.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAddCurriculum((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-[#3F72AF] px-3.5 py-1.5 text-[13px] font-semibold text-[#3F72AF] transition-colors hover:bg-[#EBF3FA]/60"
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
                    <span>إضافة منهج</span>
                  </button>
                )}
              </div>
              {showAddCurriculum && unselectedCurricula.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1.5 rounded-2xl border border-[#E2E7F0] bg-[#F8FAFC] p-3">
                  {unselectedCurricula.map((curr) => (
                    <button
                      key={curr.id}
                      type="button"
                      onClick={() => {
                        setSelectedCurricula((prev) => [...prev, curr.id]);
                        setShowAddCurriculum(false);
                      }}
                      className="cursor-pointer rounded-full border border-[#DBE2EF] bg-white px-3 py-1 text-[12.5px] font-semibold text-[#112D4E] transition-colors hover:border-[#3F72AF] hover:bg-[#EBF3FA]"
                    >
                      + {curr.name_ar}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Group 3: Stages */}
            <div className="flex flex-col gap-2">
              <span className="text-[13.5px] font-semibold text-[#112D4E]">
                المراحل الدراسية
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {selectedStages.map((stage) => (
                  <span
                    key={stage}
                    className="inline-flex items-center gap-2 rounded-full border border-[#3F72AF]/15 bg-[#EBF3FA] px-3.5 py-1.5 text-[13px] font-semibold text-[#112D4E]"
                  >
                    <span>{stage}</span>
                    <button
                      type="button"
                      aria-label={`إزالة ${stage}`}
                      onClick={() =>
                        setSelectedStages((prev) =>
                          prev.filter((s) => s !== stage),
                        )
                      }
                      className="cursor-pointer text-[#3F72AF] transition-colors hover:text-[#112D4E]"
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
                {unselectedStages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAddStage((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-[#3F72AF] px-3.5 py-1.5 text-[13px] font-semibold text-[#3F72AF] transition-colors hover:bg-[#EBF3FA]/60"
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
                    <span>إضافة مرحلة</span>
                  </button>
                )}
              </div>
              {showAddStage && unselectedStages.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1.5 rounded-2xl border border-[#E2E7F0] bg-[#F8FAFC] p-3">
                  {unselectedStages.map((stage) => (
                    <button
                      key={stage}
                      type="button"
                      onClick={() => {
                        setSelectedStages((prev) => [...prev, stage]);
                        setShowAddStage(false);
                      }}
                      className="cursor-pointer rounded-full border border-[#DBE2EF] bg-white px-3 py-1 text-[12.5px] font-semibold text-[#112D4E] transition-colors hover:border-[#3F72AF] hover:bg-[#EBF3FA]"
                    >
                      + {stage}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* CARD 3: الفيديو التعريفي */}
          <section
            aria-labelledby="video-card-title"
            className="flex flex-col gap-4 rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="video-card-title"
                className="text-[18px] leading-[1.4] font-bold text-[#112D4E]"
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
                dir="ltr"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://youtu.be/..."
                className="h-[52px] w-full rounded-[16px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-left text-[14.5px] font-medium tabular-nums text-[#112D4E] placeholder:text-[#64748B] transition-all focus:border-[#3F72AF] focus:bg-white focus:ring-4 focus:ring-[#3F72AF]/12 focus:outline-none"
              />
            </div>

            {/* Verified Video Confirmation Bar */}
            {isVideoValid && (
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
                    <p className="truncate text-[13.5px] font-bold text-[#112D4E]">
                      تم التحقق من رابط الفيديو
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
                  className="text-[18px] leading-[1.4] font-bold text-[#112D4E]"
                >
                  أسعار الحصص
                </h2>
                <p className="mt-0.5 text-[13px] font-normal text-[#52657A]">
                  حدّد سعر الحصة الواحدة لكل دولة أو عملة متاحة.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAddCurrency((v) => !v)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#F4F6FA] px-4 py-2 text-[13px] font-semibold text-[#112D4E] transition-colors hover:bg-[#EBF3FA]"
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

            {/* Existing Pricing Rows */}
            <div className="flex flex-col gap-3">
              {pricings.length === 0 ? (
                <div className="rounded-[14px] border border-dashed border-[#D5DCE6] bg-[#F8FAFC] px-4 py-5 text-center text-[13px] text-[#52657A]">
                  لم تُضف أي أسعار بعد. اضغط على «إضافة عملة» لتحديد سعر الحصة.
                </div>
              ) : (
                pricings.map((item) => {
                  const meta = CURRENCY_META[item.currency] ?? {
                    label: item.currency,
                    unit: `${item.currency} / حصة`,
                    shortUnit: item.currency,
                  };
                  return (
                    <div
                      key={item.id}
                      className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[1.2fr_0.9fr_1fr_auto]"
                    >
                      <div className="flex h-[50px] items-center justify-between rounded-[14px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-[14px] font-semibold text-[#112D4E]">
                        <span>{meta.label}</span>
                      </div>

                      <div className="flex h-[50px] items-center rounded-[14px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-[15px] font-bold tabular-nums text-[#112D4E]">
                        {item.price_per_session}
                      </div>

                      <div className="flex h-[50px] items-center rounded-[14px] border border-[#112D4E]/[0.06] bg-[#F4F6FA] px-4 text-[13.5px] font-medium text-[#52657A]">
                        <span>{meta.unit}</span>
                      </div>

                      <button
                        type="button"
                        disabled={pricingBusy}
                        aria-label={`حذف عملة ${meta.label}`}
                        onClick={() => void handleDeletePricing(item.id)}
                        className="flex h-10 w-10 cursor-pointer items-center justify-center justify-self-end rounded-full text-[#52657A] transition-colors hover:bg-[#FDF2F5] hover:text-[#BE123C] disabled:opacity-50"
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
                  );
                })
              )}

              {/* Add Currency Inline Row */}
              {showAddCurrency && (
                <div className="grid grid-cols-1 items-center gap-3 rounded-[16px] border border-[#3F72AF]/20 bg-[#F8FBFF] p-3 sm:grid-cols-[1.2fr_0.9fr_auto]">
                  <select
                    aria-label="اختر العملة"
                    value={newCurrency}
                    onChange={(e) => setNewCurrency(e.target.value)}
                    className="h-[48px] w-full rounded-[14px] border border-[#112D4E]/[0.08] bg-white px-3.5 text-[13.5px] font-semibold text-[#112D4E] focus:border-[#3F72AF] focus:outline-none"
                  >
                    {Object.entries(CURRENCY_META).map(([code, meta]) => (
                      <option key={code} value={code}>
                        {meta.label}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min={1}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="سعر الحصة"
                    className="h-[48px] w-full rounded-[14px] border border-[#112D4E]/[0.08] bg-white px-4 text-right text-[14.5px] font-bold tabular-nums text-[#112D4E] focus:border-[#3F72AF] focus:outline-none"
                  />

                  <button
                    type="button"
                    disabled={pricingBusy}
                    onClick={() => void handleAddPricing()}
                    className="inline-flex h-[48px] cursor-pointer items-center justify-center rounded-full bg-[#112D4E] px-5 text-[13.5px] font-bold text-white transition-colors hover:bg-[#3F72AF] disabled:opacity-60"
                  >
                    {pricingBusy ? "جاري الحفظ..." : "حفظ السعر"}
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* LEFT 34% STICKY COLUMN */}
        <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-8">
          {/* CARD A: Publish Action Card */}
          <section
            aria-labelledby="publish-card-title"
            className="flex flex-col gap-4 rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
          >
            <div>
              <h2
                id="publish-card-title"
                className="text-[17px] leading-[1.4] font-bold text-[#112D4E]"
              >
                {isApproved ? "حفظ ونشر التعديلات" : "إرسال الملف للمراجعة"}
              </h2>
              <p className="mt-1 text-[14px] leading-[1.55] font-normal text-[#52657A]">
                {isApproved
                  ? "تظهر التعديلات المعتمدة مباشرة في صفحتك العامة داخل دليل المدرسين."
                  : "بعد الإرسال، يراجع فريق مكان بياناتك خلال 24 ساعة قبل ظهورك في الدليل."}
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveProfile(!isApproved)}
                className="inline-flex h-[52px] w-full cursor-pointer items-center justify-between rounded-full bg-[#112D4E] pr-6 pl-2.5 text-[14.5px] font-bold text-white shadow-[0_12px_28px_rgba(17,45,78,0.22)] transition-colors hover:bg-[#3F72AF] disabled:opacity-60"
              >
                <span>
                  {saving
                    ? "جاري الحفظ..."
                    : isApproved
                      ? "حفظ التعديلات"
                      : "إرسال للمراجعة"}
                </span>
                <span
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/16"
                  aria-hidden="true"
                >
                  ←
                </span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveProfile(false)}
                className="inline-flex h-[46px] w-full cursor-pointer items-center justify-center rounded-full bg-[#F4F6FA] text-[14px] font-semibold text-[#112D4E] transition-colors hover:bg-[#EBF3FA] disabled:opacity-60"
              >
                حفظ كمسودة
              </button>

              {profile?.teacher_code && (
                <Link
                  href={`/teachers/${encodeURIComponent(profile.teacher_code)}`}
                  className="mt-0.5 text-center text-[13px] font-semibold text-[#3F72AF] transition-colors hover:text-[#112D4E]"
                >
                  معاينة صفحتي في الدليل ←
                </Link>
              )}
            </div>
          </section>

          {/* CARD B: Realistic Mini-Preview of Directory Card */}
          <section
            aria-labelledby="parent-preview-title"
            className="flex flex-col gap-3.5 rounded-[24px] border border-[#112D4E]/[0.06] bg-white p-6 shadow-[0_1px_3px_rgba(17,45,78,0.03),0_14px_36px_-12px_rgba(17,45,78,0.06)]"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="parent-preview-title"
                className="text-[15.5px] leading-[1.4] font-bold text-[#112D4E]"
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

            {/* Miniature Directory Card */}
            <div className="flex flex-col gap-3 rounded-[20px] border border-[#112D4E]/[0.06] bg-white p-3.5 shadow-[0_6px_20px_rgba(17,45,78,0.05)]">
              <div
                className="relative flex aspect-video w-full items-end justify-center overflow-hidden rounded-[16px]"
                style={{ background: visual.avatarGradient }}
              >
                <VideoThumbnailImg
                  videoUrl={videoUrl}
                  fallbackSrc={avatarSrc}
                  alt={name || "معاينة المدرس"}
                  className="block h-full w-full object-cover object-center"
                />
                {isVideoValid && (
                  <span
                    className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#112D4E]/75 px-2.5 py-1 text-[11.5px] font-semibold text-white backdrop-blur-xs"
                    dir="ltr"
                  >
                    <span>▶</span>
                    <span>فيديو تعريفي</span>
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5 px-0.5">
                <div className="flex items-center gap-1.5">
                  <p className="text-[16px] leading-[1.35] font-bold text-[#112D4E]">
                    {name.trim() || "اسم المدرس"}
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

                <p className="text-[12.5px] leading-[1.5] font-normal text-[#52657A]">
                  {previewMetaLine}
                </p>

                {/* Quiet DR-15 Footer Strip */}
                <div className="mt-1.5 rounded-[12px] bg-[#F4F6FA] px-3 py-2 text-center text-[12px] font-medium tabular-nums text-[#52657A]">
                  الأسعار ({previewPricesSummary}) تظهر للمسجّلين فقط
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
