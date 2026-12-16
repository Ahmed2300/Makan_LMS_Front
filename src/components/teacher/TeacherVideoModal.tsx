"use client";

import { useEffect } from "react";

interface TeacherVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  teacherName: string;
  subjectLine?: string;
  duration: string;
  posterSrc: string;
  posterGradient: string;
}

export function TeacherVideoModal({
  isOpen,
  onClose,
  teacherName,
  subjectLine,
  duration,
  posterSrc,
  posterGradient,
}: TeacherVideoModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`الفيديو التعريفي — ${teacherName}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/38 p-4 backdrop-blur-md transition-opacity"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[720px] overflow-hidden rounded-[28px] border border-white/70 bg-white/95 p-5 shadow-[0_24px_64px_rgba(17,45,78,0.28)] backdrop-blur-xl sm:p-6"
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="h-10 w-10 shrink-0 overflow-hidden rounded-xl"
              style={{ background: posterGradient }}
            >
              <img
                src={posterSrc}
                alt={teacherName}
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-[16px] font-bold text-[#112D4E]">
                الفيديو التعريفي · {teacherName}
              </h3>
              {subjectLine && (
                <p className="truncate text-[12.5px] text-[#52657A]">
                  {subjectLine}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الفيديو"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F4F6FA] text-[#112D4E] transition-colors hover:bg-[#EBF3FA]"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* 16:9 Video Stage */}
        <div
          className="relative aspect-video w-full overflow-hidden rounded-[20px]"
          style={{ background: posterGradient }}
        >
          <img
            src={posterSrc}
            alt={`الفيديو التعريفي ${teacherName}`}
            className="h-full w-full object-cover object-top"
          />

          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#112D4E]/35 p-6 text-center backdrop-blur-[2px]">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#112D4E] shadow-xl">
              <svg
                aria-hidden="true"
                className="h-7 w-7 translate-x-[1px]"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
            </span>
            <div className="rounded-2xl bg-[#112D4E]/80 px-4 py-2 text-white backdrop-blur-md">
              <p className="text-[13.5px] font-bold">
                معاينة الفيديو التعريفي ({duration})
              </p>
              <p className="mt-0.5 text-[12px] text-white/80">
                سيتم تشغيل مشغّل YouTube / Vimeo تلقائياً عند ربط الباك إند.
              </p>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-[#112D4E]/85 px-4 py-2.5 text-white">
            <span className="text-[12.5px] font-medium tabular-nums">00:00</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/30">
              <div className="h-full w-1/3 rounded-full bg-[#E8C86A]" />
            </div>
            <span className="text-[12.5px] font-medium tabular-nums">
              {duration}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
