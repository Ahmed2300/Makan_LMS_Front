import { apiFetch, apiUpload } from "./client";
import type { AuthTokens, AuthUser, PayoutMode } from "./types";

export interface AdminLoginResponse {
  requires_2fa?: boolean;
  pending_token?: string;
  guard?: "admin";
  admin?: AuthUser;
  tokens?: AuthTokens;
}

export interface Admin2FAVerifyResponse {
  guard: "admin";
  admin: AuthUser;
  tokens: AuthTokens;
}

export interface AdminDashboardStats {
  students_count: number;
  teachers_count: number;
  parents_count: number;
  agents_count: number;
  pending_approvals_count: number;
}

export interface ApprovalRequestItem {
  id: string;
  target_type: "agent" | "teacher";
  target_id: string;
  status: string;
  reviewed_by: string | null;
  reason: string | null;
  reviewed_at: string | null;
  created_at: string | null;
}

export interface PaginatedMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface AdminUserRecord {
  id: string;
  guard: "agent" | "teacher" | "student" | "parent";
  name: string;
  email_normalized?: string | null;
  phone_e164?: string | null;
  approval_status?: string | null;
  payout_mode?: PayoutMode | null;
  expected_teachers_count?: number | null;
  agent_code?: string | null;
  teacher_code?: string | null;
  student_code?: string | null;
  parent_code?: string | null;
  display_code?: string | null;
  specialty?: string | null;
  is_public_visible?: boolean;
  referred_teachers_count?: number | null;
  referred_students_count?: number | null;
  linked_children_count?: number | null;
  created_at?: string | null;
}

export interface AuditLogItem {
  id: string;
  actor_type: string;
  actor_id: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  ip: string | null;
  meta_json: Record<string, unknown> | null;
  created_at: string | null;
}

export interface PlatformSettingItem {
  id: string;
  key: string;
  category: string;
  value_json: unknown;
  description: string | null;
  is_public: boolean;
  updated_at?: string | null;
}

export interface AdminLookupItem {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  is_active: boolean;
}

export function adminLogin(payload: {
  email: string;
  password: string;
  entry_point?: "unified" | "admin";
}): Promise<AdminLoginResponse & { entry_point?: "unified" | "admin" }> {
  return apiFetch<AdminLoginResponse & { entry_point?: "unified" | "admin" }>("/auth/admin/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function verifyAdmin2fa(
  pendingToken: string,
  code: string,
): Promise<Admin2FAVerifyResponse> {
  return apiFetch<Admin2FAVerifyResponse>(
    "/auth/admin/2fa/verify",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${pendingToken}`,
      },
      body: JSON.stringify({ code }),
    },
    false,
  );
}

export function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  return apiFetch<AdminDashboardStats>("/admin/dashboard/stats");
}

export function getAdminApprovals(
  type?: "agent" | "teacher",
  page = 1,
): Promise<{ items: ApprovalRequestItem[]; meta?: PaginatedMeta }> {
  const params = new URLSearchParams();
  if (type) params.set("type", type);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return apiFetch<{ items: ApprovalRequestItem[]; meta?: PaginatedMeta }>(
    `/admin/approvals${qs ? `?${qs}` : ""}`,
  );
}

export function approveAgent(
  agentId: string,
  payoutMode: PayoutMode,
): Promise<unknown> {
  return apiFetch<unknown>(`/admin/agents/${agentId}/approve`, {
    method: "PATCH",
    body: JSON.stringify({ payout_mode: payoutMode }),
  });
}

export function rejectAgent(agentId: string, reason: string): Promise<unknown> {
  return apiFetch<unknown>(`/admin/agents/${agentId}/reject`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
}

export function approveTeacher(teacherId: string): Promise<unknown> {
  return apiFetch<unknown>(`/admin/teachers/${teacherId}/approve`, {
    method: "PATCH",
  });
}

export function rejectTeacher(
  teacherId: string,
  reason: string,
): Promise<unknown> {
  return apiFetch<unknown>(`/admin/teachers/${teacherId}/reject`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
}

export function setTeacherVisibility(
  teacherId: string,
  isPublicVisible: boolean,
): Promise<unknown> {
  return apiFetch<unknown>(`/admin/teachers/${teacherId}/visibility`, {
    method: "PATCH",
    body: JSON.stringify({ is_public_visible: isPublicVisible }),
  });
}

export function getAdminUsers(
  guard?: string,
  status?: string,
): Promise<AdminUserRecord[]> {
  const params = new URLSearchParams();
  if (guard) params.set("guard", guard);
  if (status) params.set("status", status);
  const qs = params.toString();
  return apiFetch<AdminUserRecord[]>(`/admin/users${qs ? `?${qs}` : ""}`);
}

export function suspendAdminUser(
  guard: string,
  id: string,
  reason: string,
): Promise<null> {
  return apiFetch<null>(`/admin/users/${guard}/${id}/suspend`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
}

export function activateAdminUser(guard: string, id: string): Promise<null> {
  return apiFetch<null>(`/admin/users/${guard}/${id}/activate`, {
    method: "PATCH",
  });
}

export function resetAdminUserPassword(
  guard: string,
  id: string,
  newPassword: string,
): Promise<null> {
  return apiFetch<null>(`/admin/users/${guard}/${id}/reset-password`, {
    method: "POST",
    body: JSON.stringify({ new_password: newPassword }),
  });
}

export function getAdminAuditLogs(
  page = 1,
): Promise<{ items: AuditLogItem[]; meta?: PaginatedMeta }> {
  const qs = page > 1 ? `?page=${page}` : "";
  return apiFetch<{ items: AuditLogItem[]; meta?: PaginatedMeta }>(
    `/admin/audit-logs${qs}`,
  );
}

export function getAdminSettings(): Promise<PlatformSettingItem[]> {
  return apiFetch<PlatformSettingItem[]>("/admin/settings");
}

export function upsertAdminSetting(payload: {
  key: string;
  category: string;
  value_json: Record<string, unknown> | unknown[];
  description?: string | null;
  is_public?: boolean;
}): Promise<PlatformSettingItem> {
  return apiFetch<PlatformSettingItem>("/admin/settings", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function getAdminSubjects(): Promise<AdminLookupItem[]> {
  return apiFetch<AdminLookupItem[]>("/admin/subjects");
}

export function createAdminSubject(payload: {
  slug: string;
  name_ar: string;
  name_en: string;
  is_active?: boolean;
}): Promise<AdminLookupItem> {
  return apiFetch<AdminLookupItem>("/admin/subjects", {
    method: "POST",
    body: JSON.stringify({ is_active: true, ...payload }),
  });
}

export function deleteAdminSubject(id: string): Promise<null> {
  return apiFetch<null>(`/admin/subjects/${id}`, {
    method: "DELETE",
  });
}

export function getAdminCurricula(): Promise<AdminLookupItem[]> {
  return apiFetch<AdminLookupItem[]>("/admin/curricula");
}

export function createAdminCurriculum(payload: {
  slug: string;
  name_ar: string;
  name_en: string;
  is_active?: boolean;
}): Promise<AdminLookupItem> {
  return apiFetch<AdminLookupItem>("/admin/curricula", {
    method: "POST",
    body: JSON.stringify({ is_active: true, ...payload }),
  });
}

export function deleteAdminCurriculum(id: string): Promise<null> {
  return apiFetch<null>(`/admin/curricula/${id}`, {
    method: "DELETE",
  });
}

export function getArabicMonogram(name?: string | null): string {
  if (!name) return "إم";
  const cleaned = name
    .replace(/^(أ\.|م\.|د\.|أستاذ|مهندس)\s+/u, "")
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`;
  }
  return cleaned.slice(0, 2) || "إم";
}

export function formatRelativeOrDateAr(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const diffMs = Date.now() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins >= 0 && diffMins < 60) {
    return diffMins <= 1 ? "منذ دقيقة" : `منذ ${diffMins} دقيقة`;
  }
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours >= 1 && diffHours < 24) {
    return diffHours === 1
      ? "منذ ساعة"
      : diffHours === 2
        ? "منذ ساعتين"
        : diffHours <= 10
          ? `منذ ${diffHours} ساعات`
          : `منذ ${diffHours} ساعة`;
  }
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function downloadAuditLogsCsv(
  logs: AuditLogItem[],
  filename = "makan-audit-logs.csv",
): void {
  const headers = [
    "ID",
    "Created At",
    "Actor Type",
    "Actor ID",
    "Action",
    "Target Type",
    "Target ID",
    "IP",
  ];
  const escapeCsv = (val: unknown) => {
    const str = val == null ? "" : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const lines = [
    headers.map(escapeCsv).join(","),
    ...logs.map((l) =>
      [
        l.id,
        l.created_at ?? "",
        l.actor_type,
        l.actor_id ?? "",
        l.action,
        l.target_type ?? "",
        l.target_id ?? "",
        l.ip ?? "",
      ]
        .map(escapeCsv)
        .join(","),
    ),
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export type AdminRbacRole =
  | "super_admin"
  | "operations_manager"
  | "support_agent"
  | "moderator"
  | "support";

export interface AdminAccountRecord {
  id: string;
  guard: "admin";
  name: string;
  email_normalized: string;
  phone_e164: string;
  rbac_role: AdminRbacRole;
  is_active: boolean;
  approval_status?: string;
  created_at?: string | null;
  is_self?: boolean;
  can_manage?: boolean;
  can_reset_password?: boolean;
}

export interface AdminListResponse {
  items: AdminAccountRecord[];
  meta: {
    per_page: number;
    next_cursor: string | null;
    prev_cursor: string | null;
  };
}

export interface CreateAdminPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  rbac_role?: AdminRbacRole;
}

export interface CreatePlatformUserPayload {
  guard: "agent" | "teacher" | "parent" | "student";
  name: string;
  email: string;
  phone: string;
  password: string;
  grade_level?: string;
  specialty?: string;
  auto_approve?: boolean;
}

export function listAdmins(cursor?: string | null): Promise<AdminListResponse> {
  const qs = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  return apiFetch<AdminListResponse>(`/admin/admins${qs}`);
}

export function resetAdminAccountPassword(
  adminId: string,
  newPassword: string,
  newPasswordConfirmation: string,
): Promise<null> {
  return apiFetch<null>(
    `/admin/admins/${encodeURIComponent(adminId)}/reset-password`,
    {
      method: "POST",
      body: JSON.stringify({
        new_password: newPassword,
        new_password_confirmation: newPasswordConfirmation,
      }),
    },
  );
}

export function createAdmin(
  payload: CreateAdminPayload,
): Promise<AdminAccountRecord> {
  return apiFetch<AdminAccountRecord>("/admin/admins", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function syncAdminRoles(
  adminId: string,
  roles: string[],
): Promise<{ admin_id: string; roles: string[] }> {
  return apiFetch<{ admin_id: string; roles: string[] }>(
    `/admin/admins/${encodeURIComponent(adminId)}/roles`,
    {
      method: "PATCH",
      body: JSON.stringify({ roles }),
    },
  );
}

export function createPlatformUser(
  payload: CreatePlatformUserPayload,
): Promise<AdminUserRecord> {
  return apiFetch<AdminUserRecord>("/admin/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface AdminPlatformUserDetail {
  id: string;
  guard: "agent" | "teacher" | "student" | "parent";
  name: string;
  email_normalized: string | null;
  phone_e164: string | null;
  display_code?: string | null;
  approval_status?: string | null;
  created_at?: string | null;
  // Agent
  agent_code?: string | null;
  payout_mode?: PayoutMode | null;
  expected_teachers_count?: number | null;
  // Teacher
  teacher_code?: string | null;
  gender?: "male" | "female";
  specialty?: string | null;
  bio?: string | null;
  years_of_experience?: number | null;
  price_per_session?: number | null;
  instapay_handle?: string | null;
  stages?: string[];
  teaching_languages?: string[];
  is_public_visible?: boolean;
  subject_ids?: string[];
  curriculum_ids?: string[];
  // Parent
  parent_code?: string | null;
  preferred_channel?: "whatsapp" | "email" | "both" | null;
  // Student
  student_code?: string | null;
  grade_level?: string | null;
  birth_date?: string | null;
  curriculum_id?: string | null;
}

export interface UpdatePlatformUserPayload {
  name: string;
  email?: string | null;
  phone?: string | null;
  // Agent
  payout_mode?: PayoutMode;
  expected_teachers_count?: number | null;
  // Teacher
  gender?: "male" | "female";
  specialty?: string | null;
  bio?: string | null;
  years_of_experience?: number | null;
  price_per_session?: number | null;
  instapay_handle?: string | null;
  stages?: string[];
  teaching_languages?: string[];
  is_public_visible?: boolean;
  subject_ids?: string[];
  curriculum_ids?: string[];
  // Parent
  preferred_channel?: "whatsapp" | "email" | "both";
  // Student
  grade_level?: string | null;
  birth_date?: string | null;
  curriculum_id?: string | null;
}

export function getAdminPlatformUser(
  guard: "agent" | "teacher" | "student" | "parent",
  id: string,
): Promise<AdminPlatformUserDetail> {
  return apiFetch<AdminPlatformUserDetail>(
    `/admin/users/${encodeURIComponent(guard)}/${encodeURIComponent(id)}`,
    { cache: "no-store" },
  );
}

export function updateAdminPlatformUser(
  guard: "agent" | "teacher" | "student" | "parent",
  id: string,
  payload: UpdatePlatformUserPayload,
): Promise<AdminPlatformUserDetail> {
  return apiFetch<AdminPlatformUserDetail>(
    `/admin/users/${encodeURIComponent(guard)}/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );
}

export interface AdminUploadedImage {
  url: string;
  display_url: string;
  thumb_url: string | null;
  delete_url: string | null;
  width: number | null;
  height: number | null;
  size: number | null;
}

export function uploadAdminImage(
  file: File,
  name?: string,
): Promise<AdminUploadedImage> {
  const formData = new FormData();
  formData.append("file", file);
  if (name) {
    formData.append("name", name);
  }
  return apiUpload<AdminUploadedImage>("/admin/uploads/image", formData);
}

export interface AdminProfileData {
  id: string;
  name: string;
  email: string;
  phone: string;
  rbac_role: string;
  is_active: boolean;
  avatar_url?: string | null;
  cover_url?: string | null;
  last_login_at?: string | null;
}

export interface AdminProfileResponse {
  profile: AdminProfileData;
  recent_actions: AuditLogItem[];
}

export function getAdminProfile(): Promise<AdminProfileResponse> {
  return apiFetch<AdminProfileResponse>("/admin/profile");
}

export function updateAdminProfile(payload: {
  name: string;
  email: string;
  phone: string;
}): Promise<{ profile: AdminProfileData }> {
  return apiFetch<{ profile: AdminProfileData }>("/admin/profile", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function updateAdminProfilePassword(payload: {
  password: string;
  password_confirmation: string;
}): Promise<null> {
  return apiFetch<null>("/admin/profile/password", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function uploadAdminProfileAvatar(
  file: File,
): Promise<{ avatar_url: string; profile: AdminProfileData }> {
  const formData = new FormData();
  formData.append("file", file);
  return apiUpload<{ avatar_url: string; profile: AdminProfileData }>(
    "/admin/profile/avatar",
    formData,
  );
}

export function uploadAdminProfileCover(
  file: File,
): Promise<{ cover_url: string; profile: AdminProfileData }> {
  const formData = new FormData();
  formData.append("file", file);
  return apiUpload<{ cover_url: string; profile: AdminProfileData }>(
    "/admin/profile/cover",
    formData,
  );
}
