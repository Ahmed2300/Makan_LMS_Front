"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAdminShell } from "./AdminShell";

export function AdminNotificationBell() {
  const { pendingCount } = useAdminShell();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", onOutside);
    }
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  const count = pendingCount ?? 0;

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-label="الإشعارات"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E8EDF4] bg-white text-[#112D4E] shadow-[0_2px_8px_rgba(17,45,78,0.04)] transition-colors hover:bg-[#F4F8FD]"
      >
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
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        <span
          className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[#3F72AF] ring-2 ring-white"
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute left-0 z-40 mt-2.5 w-[310px] rounded-[20px] border border-[#E8EDF4] bg-white p-4 shadow-[0_14px_34px_-8px_rgba(17,45,78,0.14)]">
          <div className="flex items-center justify-between border-b border-[#EEF2F6] pb-2.5">
            <span className="text-[14px] font-bold text-[#112D4E]">
              تنبيهات الإدارة
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold tabular-nums ${
                count > 0
                  ? "bg-[#FEF3C7] text-[#854D0E]"
                  : "bg-[#ECF8F2] text-[#15803D]"
              }`}
            >
              {count > 0 ? `${count} معلّقة` : "محدّث"}
            </span>
          </div>

          <div className="mt-3 text-[13px]">
            {count > 0 ? (
              <Link
                href="/admin/approvals"
                onClick={() => setOpen(false)}
                className="block rounded-[14px] bg-[#FEF7E6] p-3 text-[#92400E] transition-colors hover:bg-[#FEF3C7]"
              >
                يوجد <strong className="font-bold">{count}</strong> طلبات تسجيل
                بانتظار المراجعة في طابور الموافقات.
              </Link>
            ) : (
              <div className="rounded-[14px] bg-[#F4F6FA] p-3 leading-relaxed text-[#52657A]">
                لا توجد طلبات معلّقة حالياً. جميع طوابير التفعيل وسجلات الأمان
                مستقرة.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
