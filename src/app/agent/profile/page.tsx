"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useAgentData } from "@/components/agent/AgentShell";
import {
  AgentAdminContactModal,
  AgentNotificationBell,
  AgentQrBadge,
} from "@/components/agent/AgentWidgets";
import {
  buildLocalReferralLink,
  downloadAgentQrPassSvg,
  formatAgentPhoneDisplay,
  formatDateSlash,
  formatPayoutModeAr,
  uploadAgentAvatar,
  uploadAgentCover,
} from "@/lib/api/agent";

const COVER_GRADIENTS = [
  "linear-gradient(135deg, #E3E8FA 0%, #EFF2FD 52%, #F6F8FC 100%)",
  "linear-gradient(135deg, #DCEEF8 0%, #EBF5FC 52%, #F6FAFD 100%)",
  "linear-gradient(135deg, #E2F4EC 0%, #EEF9F4 52%, #F7FCFA 100%)",
];

export default function AgentProfilePage() {
  const { data, isLoading, refresh } = useAgentData();
  const [copiedCode, setCopiedCode] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [coverOverride, setCoverOverride] = useState<string | null>(null);
  const [avatarOverride, setAvatarOverride] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  if (isLoading || !data) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <div className="flex items-center justify-between">
          <div className="h-12 w-48 animate-pulse rounded-xl bg-[#E8EDF4]" />
          <div className="h-11 w-11 animate-pulse rounded-full bg-white" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[66fr_34fr]">
          <div className="h-[460px] animate-pulse rounded-[24px] border border-[#E8EDF4] bg-white" />
          <div className="flex flex-col gap-5">
            <div className="h-[176px] animate-pulse rounded-[24px] bg-[#112D4E]/80" />
            <div className="h-[196px] animate-pulse rounded-[24px] bg-[#EBF3FA]" />
          </div>
        </div>
      </div>
    );
  }

  const savedCoverIdx =
    typeof data.account_settings?.cover_index === "number"
      ? data.account_settings.cover_index
      : 0;
  const activeCoverIndex = savedCoverIdx % COVER_GRADIENTS.length;
  const coverSrc = coverOverride ?? data.cover_url ?? null;

  const avatarSrc =
    avatarOverride ??
    data.avatar_url ??
    (typeof data.account_settings?.avatar_data_url === "string"
      ? data.account_settings.avatar_data_url
      : "/images/agent_register_cutout.png");

  const locationText =
    typeof data.account_settings?.city === "string" &&
    data.account_settings.city.trim() !== ""
      ? data.account_settings.city
      : "مصر";

  const referralUrl = buildLocalReferralLink(
    data.display_code,
    data.referral_link,
  );

  async function handleCoverPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setUploadError(null);
    try {
      const res = await uploadAgentCover(file);
      setCoverOverride(res.cover_url);
      await refresh();
    } catch {
      setUploadError("تعذر رفع صورة الغلاف. يرجى المحاولة مرة أخرى.");
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  }

  async function handleAvatarPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    setUploadError(null);
    try {
      const res = await uploadAgentAvatar(file);
      setAvatarOverride(res.avatar_url);
      await refresh();
    } catch {
      setUploadError("تعذر رفع الصورة الشخصية. يرجى المحاولة مرة أخرى.");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleCopyCode() {
    if (!data?.display_code) return;
    navigator.clipboard?.writeText(data.display_code).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  }

  function handleDownloadCard() {
    if (!data?.display_code) return;
    downloadAgentQrPassSvg({
      agentName: data.name,
      agentCode: data.display_code,
      referralUrl,
    });
  }

  return (
    <>
      {/* Minimal Page Header */}
      <header className="flex items-center justify-between gap-4">
        <div className="flex flex-col items-start gap-1">
          <div className="text-[13px] font-normal text-[#8A9BB0]">
            <Link
              href="/agent/dashboard"
              className="transition-colors hover:text-[#112D4E]"
            >
              لوحة التحكم
            </Link>{" "}
            / ملفي الشخصي
          </div>
          <h1 className="m-0 text-[28px] leading-tight font-bold text-[#112D4E]">
            ملفي الشخصي
          </h1>
        </div>

        <AgentNotificationBell />
      </header>

      {uploadError && (
        <div
          role="alert"
          className="rounded-2xl border border-[#FECDD3] bg-[#FDF2F5] px-4 py-3 text-[13.5px] font-semibold text-[#BE123C]"
        >
          {uploadError}
        </div>
      )}

      {/* Asymmetric Two-Column Bento Grid (66% Right / 34% Left, gap 24px, top-aligned) */}
      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[66fr_34fr]">
        {/* A. RIGHT MAIN COLUMN (~66%): Editorial Agent Profile Card */}
        <div className="min-w-0 overflow-hidden rounded-[24px] border border-[#E8EDF4] bg-white shadow-[0_4px_20px_-2px_rgba(17,45,78,0.04),0_1px_3px_0_rgba(17,45,78,0.02)]">
          {/* Top Editorial Cover Banner (136px height, edge-to-edge) */}
          <div
            className="relative h-[136px] w-full overflow-hidden transition-all"
            style={{ background: coverSrc ? undefined : COVER_GRADIENTS[activeCoverIndex] }}
          >
            {coverSrc ? (
              <img
                src={coverSrc}
                alt="غلاف الوكيل"
                className="h-full w-full object-cover"
              />
            ) : (
              /* Ultra-subtle light curves */
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 720 136"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M-40 120 C 140 40, 320 160, 520 50 C 620 0, 700 20, 760 70"
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth="1.5"
                />
                <path
                  d="M-20 85 C 180 140, 380 10, 620 95 C 680 115, 730 105, 770 85"
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth="1.25"
                />
              </svg>
            )}

            <input
              ref={coverInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={(e) => void handleCoverPick(e)}
              className="hidden"
            />
            {/* Compact frosted-glass pill in top-left corner */}
            <button
              type="button"
              disabled={uploadingCover}
              onClick={() => coverInputRef.current?.click()}
              className="absolute top-4 left-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/90 bg-white/85 px-3 py-1.5 text-[12.5px] font-semibold text-[#112D4E] shadow-xs backdrop-blur-md transition-colors hover:bg-white disabled:opacity-60"
            >
              <svg
                className="h-3.5 w-3.5 text-[#112D4E]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              <span>{uploadingCover ? "جاري الرفع..." : "تغيير الغلاف"}</span>
            </button>
          </div>

          {/* Overlapping Portrait & Identity Row */}
          <div className="px-7">
            <div className="relative z-10 -mt-[42px] flex flex-wrap items-end gap-5">
              <div className="relative h-[96px] w-[96px] shrink-0">
                <img
                  src={avatarSrc}
                  alt={data.name}
                  className="h-[96px] w-[96px] rounded-full border-4 border-white bg-[#E3E8FA] object-cover object-top shadow-[0_4px_14px_rgba(17,45,78,0.10)]"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => void handleAvatarPick(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  title="تغيير الصورة الشخصية"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 left-0 flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full border border-[#DBE2EF] bg-white p-0 text-[#112D4E] shadow-xs transition-colors hover:bg-[#F4F6FA] disabled:opacity-60"
                >
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </button>
              </div>

              <div className="min-w-0 pt-[50px] pb-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="m-0 text-[21px] leading-snug font-bold text-[#112D4E]">
                    {data.name}
                  </h2>
                  <span className="inline-flex items-center rounded-full bg-[#EEF1FC] px-2.5 py-0.5 text-[12px] font-semibold text-[#5B6AD0]">
                    وكيل تعليمي
                  </span>
                </div>
                <div className="mt-1 text-[13.5px] font-normal text-[#5A6B82]">
                  {locationText}
                </div>
              </div>
            </div>
          </div>

          {/* Hairline #F0F3F8 divider */}
          <div className="mx-7 my-[22px] h-px bg-[#F0F3F8]" />

          {/* Clean 2x3 Read-Only Tactile Info Tiles Grid */}
          <div className="grid grid-cols-1 gap-[14px] px-7 pb-7 sm:grid-cols-2">
            {/* Tile 1: الاسم الكامل */}
            <div className="flex flex-col gap-1 rounded-[14px] bg-[#F4F6FA] px-4 py-[14px]">
              <span className="text-[12px] font-normal text-[#5A6B82]">
                الاسم الكامل
              </span>
              <span className="text-[14px] font-semibold text-[#112D4E]">
                {data.name}
              </span>
            </div>

            {/* Tile 2: البريد الإلكتروني */}
            <div className="flex flex-col gap-1 rounded-[14px] bg-[#F4F6FA] px-4 py-[14px]">
              <span className="text-[12px] font-normal text-[#5A6B82]">
                البريد الإلكتروني
              </span>
              <span
                dir="ltr"
                className="text-right text-[14px] font-semibold tabular-nums text-[#112D4E]"
              >
                {data.email ?? "—"}
              </span>
            </div>

            {/* Tile 3: رقم الهاتف (واتساب) */}
            <div className="flex flex-col gap-1 rounded-[14px] bg-[#F4F6FA] px-4 py-[14px]">
              <span className="text-[12px] font-normal text-[#5A6B82]">
                رقم الهاتف (واتساب)
              </span>
              <span
                dir="ltr"
                className="text-right text-[14px] font-semibold tabular-nums text-[#112D4E]"
              >
                {formatAgentPhoneDisplay(data.phone)}
              </span>
            </div>

            {/* Tile 4: المدينة / الدولة */}
            <div className="flex flex-col gap-1 rounded-[14px] bg-[#F4F6FA] px-4 py-[14px]">
              <span className="text-[12px] font-normal text-[#5A6B82]">
                المدينة / الدولة
              </span>
              <span className="text-[14px] font-semibold text-[#112D4E]">
                {locationText}
              </span>
            </div>

            {/* Tile 5: تاريخ تفعيل الحساب */}
            <div className="flex flex-col gap-1 rounded-[14px] bg-[#F4F6FA] px-4 py-[14px]">
              <span className="text-[12px] font-normal text-[#5A6B82]">
                تاريخ تفعيل الحساب
              </span>
              <span
                dir="ltr"
                className="text-right text-[14px] font-semibold tabular-nums text-[#112D4E]"
              >
                {formatDateSlash(data.created_at)}
              </span>
            </div>

            {/* Tile 6: نظام الصرف */}
            <div className="flex flex-col gap-1 rounded-[14px] bg-[#F4F6FA] px-4 py-[14px]">
              <span className="text-[12px] font-normal text-[#5A6B82]">
                نظام الصرف
              </span>
              <span className="text-[14px] font-semibold text-[#112D4E]">
                {formatPayoutModeAr(data.payout_mode)}
              </span>
            </div>
          </div>
        </div>

        {/* B. LEFT UTILITY COLUMN (~34%): Two Stacked Cards */}
        <div className="flex min-w-0 flex-col gap-5">
          {/* Top Card: Deep Navy Agent Identity & QR Pass */}
          <div
            className="relative rounded-[24px] p-6 text-white shadow-[0_8px_28px_-6px_rgba(17,45,78,0.22)]"
            style={{
              backgroundColor: "#112D4E",
              backgroundImage:
                "linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          >
            {/* Tiny 6px #E8C86A gold micro-dot in top-left corner */}
            <span className="absolute top-4 left-4 h-[6px] w-[6px] rounded-full bg-[#E8C86A]" />

            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-[12px] font-normal text-[#B8C9DF]">
                  كود الوكيل الثابت
                </span>
                <span
                  dir="ltr"
                  className="text-[28px] leading-tight font-bold tracking-wide tabular-nums text-white"
                >
                  {data.display_code ?? "—"}
                </span>
              </div>

              <AgentQrBadge
                seed={referralUrl || data.display_code || data.id}
                sizeClass="h-[68px] w-[68px] rounded-[12px] p-[5px]"
              />
            </div>

            <div className="mt-[18px] grid grid-cols-2 gap-[10px]">
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-white/[0.12] text-[13px] font-semibold text-white transition-colors hover:bg-white/[0.18]"
              >
                <svg
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>{copiedCode ? "تم النسخ" : "نسخ الكود"}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadCard}
                className="inline-flex h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-white/[0.08] text-[13px] font-semibold text-[#DBE2EF] transition-colors hover:bg-white/[0.15]"
              >
                <svg
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>تحميل البطاقة</span>
              </button>
            </div>
          </div>

          {/* Bottom Card: Admin Governance Notice (Soft Whisper Ice #EBF3FA) */}
          <div className="rounded-[24px] border border-[#D8E6F5] bg-[#EBF3FA] p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_1px_2px_rgba(17,45,78,0.05)]">
                <svg
                  className="h-[18px] w-[18px] text-[#3F72AF]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              </div>
              <h3 className="m-0 text-[16px] font-bold text-[#112D4E]">
                تحديث بيانات الحساب
              </h3>
            </div>

            <p className="mt-3 mb-0 text-[13.5px] leading-relaxed font-normal text-[#4A5D75]">
              تُدار بيانات حساب الوكيل المعتمدة من قِبل إدارة منصة مكان. لطلب
              تحديث أي بيانات، تواصل مع الإدارة.
            </p>

            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="mt-4 inline-flex h-[42px] w-full cursor-pointer items-center justify-center rounded-full border border-[#D3E2F2] bg-white text-[13.5px] font-bold text-[#112D4E] transition-colors hover:bg-[#f8fbff]"
            >
              تواصل مع الإدارة
            </button>
          </div>
        </div>
      </section>

      <AgentAdminContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        agentName={data.name}
        agentCode={data.display_code}
      />
    </>
  );
}
