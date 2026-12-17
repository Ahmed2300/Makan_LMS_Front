"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { buildAgentQrRects } from "@/lib/api/agent";
import { useAgentData } from "./AgentShell";

export function AgentQrBadge({
  seed,
  sizeClass = "h-[72px] w-[72px] rounded-[14px] p-1.5",
}: {
  seed: string;
  sizeClass?: string;
}) {
  const rects = useMemo(() => buildAgentQrRects(seed || "MAKAN"), [seed]);

  return (
    <div
      className={`flex shrink-0 items-center justify-center bg-white ${sizeClass}`}
    >
      <svg
        className="h-full w-full text-[#112D4E]"
        viewBox="0 0 29 29"
        fill="currentColor"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <path d="M0,0 h7 v7 h-7 z M1,1 v5 h5 v-5 z M2,2 h3 v3 h-3 z" />
        <path d="M22,0 h7 v7 h-7 z M23,1 v5 h5 v-5 z M24,2 h3 v3 h-3 z" />
        <path d="M0,22 h7 v7 h-7 z M1,23 v5 h5 v-5 z M2,24 h3 v3 h-3 z" />
        {rects.map((r, idx) => (
          <rect key={idx} x={r.x} y={r.y} width="1" height="1" />
        ))}
      </svg>
    </div>
  );
}

export function AgentNotificationBell() {
  const { data } = useAgentData();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const pendingCount = data?.pending_teachers_count ?? 0;
  const activeCount = data?.active_teachers_count ?? 0;

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleOutside);
    }
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        aria-label="الإشعارات"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E8EDF4] bg-white text-[#112D4E] shadow-[0_2px_8px_rgba(17,45,78,0.04)] transition-colors hover:bg-[#F4F8FD]"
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
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[#3F72AF] ring-2 ring-white" />
      </button>

      {open && (
        <div className="absolute left-0 z-40 mt-2.5 w-[310px] rounded-[20px] border border-[#E8EDF4] bg-white p-4 shadow-[0_14px_34px_-8px_rgba(17,45,78,0.14)]">
          <div className="flex items-center justify-between border-b border-[#F0F3F8] pb-2.5">
            <span className="text-[14px] font-bold text-[#112D4E]">
              الإشعارات
            </span>
            <span className="rounded-full bg-[#EEF1FC] px-2.5 py-0.5 text-[11px] font-bold text-[#5B6AD0]">
              {pendingCount > 0 ? `${pendingCount} قيد المراجعة` : "حساب مفعّل"}
            </span>
          </div>

          <div className="mt-3 flex flex-col gap-2.5 text-[13px]">
            {pendingCount > 0 ? (
              <Link
                href="/agent/teachers"
                onClick={() => setOpen(false)}
                className="rounded-[14px] bg-[#FFFBF2] p-3 text-[#9A6B12] transition-colors hover:bg-[#FEF6DC]"
              >
                لديك <strong className="font-bold">{pendingCount}</strong>{" "}
                مدرسين مسجّلين عبر رابطك بانتظار مراجعة الإدارة.
              </Link>
            ) : activeCount > 0 ? (
              <div className="rounded-[14px] bg-[#ECF8F2] p-3 text-[#14532D]">
                جميع المدرسين المسجّلين عبر رابطك ({activeCount}) مفعّلون حالياً.
              </div>
            ) : (
              <div className="rounded-[14px] bg-[#F4F6FA] p-3 leading-relaxed text-[#5A6B82]">
                تم تفعيل حساب الوكيل الخاص بك بنجاح. شارك رابط الإحالة مع
                المدرسين لتظهر إشعارات تسجيلهم هنا.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function AgentAdminContactModal({
  open,
  onClose,
  agentName,
  agentCode,
}: {
  open: boolean;
  onClose: () => void;
  agentName?: string | null;
  agentCode?: string | null;
}) {
  if (!open) return null;

  const subject = encodeURIComponent(
    `طلب تحديث بيانات وكيل — ${agentCode ?? ""} (${agentName ?? ""})`,
  );
  const mailHref = `mailto:support@makanedu.com?subject=${subject}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/35 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] rounded-[24px] border border-[#E8EDF4] bg-white p-6 shadow-[0_20px_48px_-12px_rgba(17,45,78,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EBF3FA] text-[#3F72AF]">
              <svg
                className="h-[18px] w-[18px]"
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
            <h3 className="text-[17px] font-bold text-[#112D4E]">
              التواصل مع إدارة مكان
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#8A9BB0] hover:bg-[#F4F6FA] hover:text-[#112D4E]"
          >
            ✕
          </button>
        </div>

        <p className="mt-3 text-[13.5px] leading-relaxed text-[#5A6B82]">
          لطلب تحديث البريد الإلكتروني أو رقم الهاتف أو نظام الصرف المرتبط بكود
          الوكيل{" "}
          <strong dir="ltr" className="font-bold text-[#112D4E]">
            {agentCode ?? "—"}
          </strong>
          ، راسل فريق إدارة مكان مباشرة مع ذكر التعديل المطلوب.
        </p>

        <div className="mt-4 rounded-[14px] bg-[#F4F6FA] px-4 py-3 text-[13px] text-[#5A6B82]">
          البريد الرسمي للإدارة:{" "}
          <span dir="ltr" className="font-semibold text-[#112D4E]">
            support@makanedu.com
          </span>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-[42px] cursor-pointer rounded-full border border-[#E2E8F0] bg-white px-5 text-[13.5px] font-semibold text-[#5A6B82] hover:bg-[#F4F6FA]"
          >
            إغلاق
          </button>
          <a
            href={mailHref}
            className="inline-flex h-[42px] items-center justify-center rounded-full bg-[#112D4E] px-6 text-[13.5px] font-bold text-white transition-colors hover:bg-[#193d68]"
          >
            إرسال بريد للإدارة
          </a>
        </div>
      </div>
    </div>
  );
}
