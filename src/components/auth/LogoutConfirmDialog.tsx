"use client";

import { useEffect, useRef } from "react";

interface LogoutConfirmDialogProps {
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function LogoutConfirmDialog({
  isOpen,
  isLoading,
  error,
  onConfirm,
  onCancel,
}: LogoutConfirmDialogProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);

  // Default focus on "إلغاء" + Esc close + Focus trap
  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    cancelBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (!isLoading) {
          e.preventDefault();
          onCancel();
        }
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#112D4E]/40 p-4 backdrop-blur-xs"
      onClick={() => {
        if (!isLoading) onCancel();
      }}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-dialog-title"
        aria-describedby="logout-dialog-desc"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[400px] rounded-[24px] border border-[#E8EDF4] bg-white p-6 text-right shadow-[0_24px_60px_-15px_rgba(17,45,78,0.28)]"
      >
        <div className="flex items-start gap-3.5">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF1F2] text-[#BE123C]"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" x2="9" y1="12" y2="12" />
            </svg>
          </span>

          <div className="min-w-0 flex-1">
            <h2
              id="logout-dialog-title"
              className="text-[18px] font-bold leading-[1.35] text-[#112D4E]"
            >
              تسجيل الخروج
            </h2>
            <p
              id="logout-dialog-desc"
              className="mt-1.5 text-[13.5px] leading-[1.6] text-[#52657A]"
            >
              هل أنت متأكد أنك تريد تسجيل الخروج من حسابك؟
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#BE123C]"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="inline-flex h-[42px] w-full cursor-pointer items-center justify-center rounded-full border border-[#E2E7F0] bg-[#F4F6FA] px-5 text-[13.5px] font-semibold text-[#112D4E] transition-colors hover:bg-[#E8EDF4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3F72AF] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            إلغاء
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className="inline-flex h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#BE123C] px-6 text-[13.5px] font-bold text-white transition-colors hover:bg-[#9F1239] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
          >
            {isLoading && (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
              />
            )}
            <span>{error ? "إعادة المحاولة" : isLoading ? "جارٍ الخروج..." : "تسجيل الخروج"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
