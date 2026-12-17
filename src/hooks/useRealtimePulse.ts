"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getAccessToken } from "@/lib/api/client";
import {
  getRealtimePulse,
  type InAppNotificationItem,
  type RealtimePulseResponse,
} from "@/lib/api/notifications";

interface UseRealtimePulseOptions {
  enabled?: boolean;
  intervalMs?: number;
  onPulse?: (data: RealtimePulseResponse) => void;
}

export function useRealtimePulse({
  enabled = true,
  intervalMs = 5000,
  onPulse,
}: UseRealtimePulseOptions = {}) {
  const [pulse, setPulse] = useState<RealtimePulseResponse | null>(null);
  const [recentNotifications, setRecentNotifications] = useState<
    InAppNotificationItem[]
  >([]);
  const onPulseRef = useRef(onPulse);
  onPulseRef.current = onPulse;

  const fetchNow = useCallback(async () => {
    if (!enabled || !getAccessToken()) return;
    try {
      const data = await getRealtimePulse();
      setPulse(data);
      setRecentNotifications(data.new_notifications ?? []);
      onPulseRef.current?.(data);
    } catch {
      // Silent fallback on transient network or 401
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    void fetchNow();

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchNow();
      }
    }, intervalMs);

    const onFocus = () => void fetchNow();
    window.addEventListener("focus", onFocus);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [enabled, intervalMs, fetchNow]);

  return {
    pulse,
    unreadNotificationsCount: pulse?.unread_notifications_count ?? 0,
    unreadMessagesCount: pulse?.unread_messages_count ?? 0,
    pendingApprovalsCount: pulse?.pending_approvals_count ?? null,
    recentNotifications,
    refreshPulse: fetchNow,
  };
}
