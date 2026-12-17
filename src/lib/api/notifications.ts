import { apiFetch } from "./client";

export type NotificationCategory =
  | "approvals"
  | "messages"
  | "children"
  | "security"
  | "system";

export interface InAppNotificationItem {
  id: string;
  category: NotificationCategory;
  icon_type: string;
  title: string;
  body: string;
  cta_label: string | null;
  cta_href: string | null;
  meta_json: Record<string, unknown> | null;
  read_at: string | null;
  created_at: string;
}

export interface NotificationListResponse {
  items: InAppNotificationItem[];
  unread_count: number;
}

export interface RealtimePulseResponse {
  server_time: string;
  guard: string;
  unread_notifications_count: number;
  unread_messages_count: number;
  pending_approvals_count: number | null;
  new_notifications: InAppNotificationItem[];
}

export function getNotifications(
  filter?: string,
): Promise<NotificationListResponse> {
  const qs =
    filter && filter !== "all"
      ? `?filter=${encodeURIComponent(filter)}`
      : "";
  return apiFetch<NotificationListResponse>(`/notifications${qs}`);
}

export function markNotificationRead(
  id: string,
): Promise<{ id: string; read_at: string }> {
  return apiFetch<{ id: string; read_at: string }>(
    `/notifications/${encodeURIComponent(id)}/read`,
    { method: "PATCH" },
  );
}

export function markAllNotificationsRead(): Promise<{ updated_count: number }> {
  return apiFetch<{ updated_count: number }>("/notifications/read-all", {
    method: "POST",
  });
}

export function getRealtimePulse(since?: string): Promise<RealtimePulseResponse> {
  const qs = since ? `?since=${encodeURIComponent(since)}` : "";
  return apiFetch<RealtimePulseResponse>(`/realtime/pulse${qs}`);
}
