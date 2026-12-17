"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  MessageSquare,
  ShieldAlert,
  UserPlus,
  Sparkles,
} from "@/components/shared/Icons";
import { useRealtimePulse } from "@/hooks/useRealtimePulse";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type InAppNotificationItem,
} from "@/lib/api/notifications";

interface NotificationBellProps {
  allHref?: string;
  className?: string;
}

function getCategoryIcon(category: string) {
  switch (category) {
    case "approvals":
      return <CheckCircle2 className="h-4 w-4 text-[#112D4E]" />;
    case "messages":
      return <MessageSquare className="h-4 w-4 text-[#3F72AF]" />;
    case "children":
      return <UserPlus className="h-4 w-4 text-[#10B981]" />;
    case "security":
      return <ShieldAlert className="h-4 w-4 text-[#E11D48]" />;
    default:
      return <Sparkles className="h-4 w-4 text-[#3F72AF]" />;
  }
}

function formatRelativeAr(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return "الآن";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `منذ ${diffMin} دقيقة`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `منذ ${diffHr} ساعة`;
  const diffDays = Math.floor(diffHr / 24);
  return `منذ ${diffDays} يوم`;
}

export function NotificationBell({
  allHref = "/notifications",
  className = "",
}: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<InAppNotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { unreadNotificationsCount, refreshPulse } = useRealtimePulse({
    intervalMs: 5000,
  });

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getNotifications("all");
      setItems(res.items.slice(0, 8));
    } catch {
      // ignore if unauthenticated
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const onSessionChanged = () => {
      setItems([]);
      setOpen(false);
    };
    window.addEventListener("makan:session-changed", onSessionChanged);
    return () => window.removeEventListener("makan:session-changed", onSessionChanged);
  }, []);

  useEffect(() => {
    if (open) {
      void loadItems();
    }
  }, [open, unreadNotificationsCount, loadItems]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const handleMarkRead = async (item: InAppNotificationItem) => {
    if (!item.read_at) {
      try {
        await markNotificationRead(item.id);
        setItems((prev) =>
          prev.map((n) =>
            n.id === item.id ? { ...n, read_at: new Date().toISOString() } : n,
          ),
        );
        void refreshPulse();
      } catch {
        // ignore
      }
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllNotificationsRead();
      const now = new Date().toISOString();
      setItems((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? now })));
      void refreshPulse();
    } catch {
      // ignore
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="الإشعارات"
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8EDF4] bg-white text-[#112D4E] transition hover:border-[#3F72AF]/40 hover:bg-[#F8FAFC]"
      >
        <Bell className="h-5 w-5" />
        {unreadNotificationsCount > 0 && (
          <span className="absolute -top-1 -left-1 inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#E11D48] px-1.5 py-0.5 text-[11px] font-bold leading-none text-white tabular-nums">
            {unreadNotificationsCount > 99 ? "99+" : unreadNotificationsCount}
          </span>
        )}
      </button>

      {open && (
        <div
          dir="rtl"
          className="absolute left-0 z-50 mt-2 w-[340px] sm:w-[380px] overflow-hidden rounded-2xl border border-[#E8EDF4] bg-white shadow-[0_18px_45px_rgba(17,45,78,0.12)]"
        >
          <div className="flex items-center justify-between border-b border-[#E8EDF4] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#112D4E]">
                الإشعارات
              </span>
              {unreadNotificationsCount > 0 && (
                <span className="rounded-full bg-[#EEF3F9] px-2 py-0.5 text-xs font-semibold text-[#3F72AF] tabular-nums">
                  {unreadNotificationsCount} جديد
                </span>
              )}
            </div>
            {unreadNotificationsCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#3F72AF] hover:text-[#112D4E]"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                تحديد الكل كمقروء
              </button>
            )}
          </div>

          <div className="max-h-[360px] overflow-y-auto divide-y divide-[#F1F5F9]">
            {loading && items.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#64748B]">
                جاري تحميل الإشعارات...
              </div>
            ) : items.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="mx-auto mb-2 h-7 w-7 text-[#94A3B8]" />
                <p className="text-sm font-semibold text-[#112D4E]">
                  لا توجد إشعارات حالياً
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  ستظهر هنا التحديثات الفورية لحسابك ورسائلك.
                </p>
              </div>
            ) : (
              items.map((item) => {
                const unread = !item.read_at;
                return (
                  <div
                    key={item.id}
                    onClick={() => void handleMarkRead(item)}
                    className={`cursor-pointer px-4 py-3 transition hover:bg-[#F8FAFC] ${
                      unread ? "bg-[#F4F8FD]/70" : "bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EEF3F9]">
                        {getCategoryIcon(item.category)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-bold text-[#112D4E]">
                            {item.title}
                          </p>
                          {unread && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-[#3F72AF]" />
                          )}
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                          {item.body}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between">
                          <span className="text-[11px] text-[#94A3B8]">
                            {formatRelativeAr(item.created_at)}
                          </span>
                          {item.cta_href && item.cta_label && (
                            <Link
                              href={item.cta_href}
                              onClick={() => setOpen(false)}
                              className="text-[11px] font-semibold text-[#3F72AF] hover:underline"
                            >
                              {item.cta_label}
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-[#E8EDF4] bg-[#F8FAFC] px-4 py-2.5 text-center">
            <Link
              href={allHref}
              onClick={() => setOpen(false)}
              className="text-xs font-bold text-[#112D4E] hover:text-[#3F72AF]"
            >
              عرض كل الإشعارات ←
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
