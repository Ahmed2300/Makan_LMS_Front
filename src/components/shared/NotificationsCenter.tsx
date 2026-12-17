"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  MessageSquare,
  ShieldAlert,
  UserPlus,
  Sparkles,
  RefreshCw,
} from "@/components/shared/Icons";
import { useRealtimePulse } from "@/hooks/useRealtimePulse";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type InAppNotificationItem,
} from "@/lib/api/notifications";

type FilterKey = "all" | "unread" | "approvals" | "messages" | "children" | "security";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "unread", label: "غير المقروءة" },
  { key: "approvals", label: "الحساب والموافقات" },
  { key: "messages", label: "الرسائل" },
  { key: "children", label: "الأبناء" },
  { key: "security", label: "الأمان" },
];

function getIcon(category: string) {
  switch (category) {
    case "approvals":
      return <CheckCircle2 className="h-5 w-5 text-[#112D4E]" />;
    case "messages":
      return <MessageSquare className="h-5 w-5 text-[#3F72AF]" />;
    case "children":
      return <UserPlus className="h-5 w-5 text-[#10B981]" />;
    case "security":
      return <ShieldAlert className="h-5 w-5 text-[#E11D48]" />;
    default:
      return <Sparkles className="h-5 w-5 text-[#3F72AF]" />;
  }
}

function formatDateTimeAr(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "medium",
    timeStyle: "short",
    numberingSystem: "latn",
  }).format(date);
}

export function NotificationsCenter() {
  const [items, setItems] = useState<InAppNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [loading, setLoading] = useState(true);
  const [busyAll, setBusyAll] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getNotifications("all");
      setItems(res.items);
      setUnreadCount(res.unread_count);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  const { unreadNotificationsCount, refreshPulse } = useRealtimePulse({
    intervalMs: 5000,
  });

  useEffect(() => {
    void load();
  }, [load, unreadNotificationsCount]);

  const filteredItems = useMemo(() => {
    if (filter === "all") return items;
    if (filter === "unread") return items.filter((n) => !n.read_at);
    return items.filter((n) => n.category === filter);
  }, [items, filter]);

  const handleMarkOne = async (item: InAppNotificationItem) => {
    if (item.read_at) return;
    try {
      const res = await markNotificationRead(item.id);
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, read_at: res.read_at } : n)),
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      void refreshPulse();
    } catch {
      // ignore
    }
  };

  const handleMarkAll = async () => {
    setBusyAll(true);
    try {
      await markAllNotificationsRead();
      const now = new Date().toISOString();
      setItems((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? now })));
      setUnreadCount(0);
      void refreshPulse();
    } finally {
      setBusyAll(false);
    }
  };

  return (
    <div dir="rtl" className="mx-auto w-full max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8EDF4] bg-white p-5 sm:p-6 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold text-[#112D4E] sm:text-2xl">
              مركز الإشعارات
            </h1>
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#EEF3F9] px-2.5 py-0.5 text-xs font-bold text-[#3F72AF] tabular-nums">
                {unreadCount} غير مقروء
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            تحديثات فورية للموافقات، الرسائل الجديدة، ربط الأبناء، وتنبيهات الأمان.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8EDF4] bg-white px-3.5 py-2 text-xs font-semibold text-[#112D4E] transition hover:bg-[#F8FAFC]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            تحديث
          </button>
          {unreadCount > 0 && (
            <button
              type="button"
              disabled={busyAll}
              onClick={handleMarkAll}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#112D4E] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1a3e6b] disabled:opacity-60"
            >
              <CheckCheck className="h-4 w-4" />
              تحديد الكل كمقروء
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                active
                  ? "bg-[#112D4E] text-white shadow-xs"
                  : "border border-[#E8EDF4] bg-white text-[#475569] hover:border-[#3F72AF]/40 hover:text-[#112D4E]"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {loading && items.length === 0 ? (
          <div className="rounded-2xl border border-[#E8EDF4] bg-white p-8 text-center text-sm text-[#64748B]">
            جاري تحميل الإشعارات...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF3F9] text-[#3F72AF]">
              <Bell className="h-6 w-6" />
            </div>
            <h2 className="text-base font-bold text-[#112D4E]">
              لا توجد إشعارات في هذا التصنيف
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              عند وصول أي إشعار جديد سيظهر هنا تلقائياً.
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const unread = !item.read_at;
            return (
              <div
                key={item.id}
                onClick={() => void handleMarkOne(item)}
                className={`cursor-pointer rounded-2xl border p-4 sm:p-5 transition ${
                  unread
                    ? "border-[#3F72AF]/30 bg-[#F4F8FD] shadow-xs"
                    : "border-[#E8EDF4] bg-white hover:border-[#CBD5E1]"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EEF3F9]">
                    {getIcon(item.category)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#112D4E] sm:text-base">
                        {item.title}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#64748B] tabular-nums">
                          {formatDateTimeAr(item.created_at)}
                        </span>
                        {unread && (
                          <span className="h-2.5 w-2.5 rounded-full bg-[#3F72AF]" />
                        )}
                      </div>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                      {item.body}
                    </p>
                    {item.cta_href && item.cta_label && (
                      <div className="mt-3">
                        <Link
                          href={item.cta_href}
                          className="inline-flex items-center gap-1 rounded-xl bg-white px-3.5 py-1.5 text-xs font-bold text-[#112D4E] border border-[#E8EDF4] hover:border-[#3F72AF] hover:text-[#3F72AF]"
                        >
                          {item.cta_label}
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
