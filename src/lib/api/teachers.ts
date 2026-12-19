import { apiFetch, apiUpload } from "./client";
import type {
  CurriculumLookup,
  DirectoryPaginatedResponse,
  SubjectLookup,
  TeacherPricingItem,
  TeacherProfile,
} from "./types";

export interface UpdateTeacherProfilePayload {
  name?: string;
  specialty?: string | null;
  bio?: string | null;
  years_of_experience?: number | null;
  stages?: string[];
  teaching_languages?: string[];
  subject_ids?: string[];
  curriculum_ids?: string[];
  video_provider?: "youtube" | "vimeo";
  video_url?: string | null;
  instapay_handle?: string | null;
  submit_for_review?: boolean;
}

export interface DirectoryFilters {
  subject?: string;
  curriculum?: string;
  stage?: string;
  language?: string;
  q?: string;
  sort?: string;
  page?: number;
}

export function getMyTeacherProfile(): Promise<TeacherProfile> {
  return apiFetch<TeacherProfile>("/teacher/profile");
}

export function updateMyTeacherProfile(
  payload: UpdateTeacherProfilePayload,
): Promise<TeacherProfile> {
  return apiFetch<TeacherProfile>("/teacher/profile", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function uploadTeacherAvatar(
  file: File,
): Promise<{ avatar_url: string }> {
  const formData = new FormData();
  formData.append("file", file);
  return apiUpload<{ avatar_url: string }>("/teacher/profile/avatar", formData);
}

export function uploadTeacherCover(
  file: File,
): Promise<{ cover_url: string }> {
  const formData = new FormData();
  formData.append("file", file);
  return apiUpload<{ cover_url: string }>("/teacher/profile/cover", formData);
}

export function upsertTeacherPricing(
  currency: string,
  pricePerSession: number,
): Promise<TeacherPricingItem> {
  return apiFetch<TeacherPricingItem>("/teacher/pricing", {
    method: "POST",
    body: JSON.stringify({
      currency,
      price_per_session: pricePerSession,
    }),
  });
}

export function deleteTeacherPricing(pricingId: string): Promise<null> {
  return apiFetch<null>(`/teacher/pricing/${pricingId}`, {
    method: "DELETE",
  });
}

export function getDirectoryTeachers(
  filters: DirectoryFilters = {},
): Promise<DirectoryPaginatedResponse> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== "الكل") {
      params.set(key, String(value));
    }
  });
  const qs = params.toString();
  return apiFetch<DirectoryPaginatedResponse>(
    `/directory/teachers${qs ? `?${qs}` : ""}`,
    { cache: "no-store" },
  );
}

export function getDirectoryTeacher(
  identifier: string,
): Promise<TeacherProfile> {
  return apiFetch<TeacherProfile>(
    `/directory/teachers/${encodeURIComponent(identifier)}`,
    { cache: "no-store" },
  );
}

export function getSubjects(): Promise<SubjectLookup[]> {
  return apiFetch<SubjectLookup[]>("/lookups/subjects");
}

export function getCurricula(): Promise<CurriculumLookup[]> {
  return apiFetch<CurriculumLookup[]>("/lookups/curricula");
}

export interface TeacherDashboardStudent {
  id: string;
  student_code: string | null;
  name: string;
  grade_level: string | null;
  created_at: string | null;
}

export interface TeacherDashboardPayload {
  guard: "teacher";
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  display_code?: string | null;
  teacher_code?: string | null;
  approval_status: string;
  is_public_visible: boolean;
  referral_code?: string | null;
  referral_link: string | null;
  followers_count?: number;
  students_count?: number;
  students: TeacherDashboardStudent[];
  created_at: string | null;
}

export function getTeacherDashboard(): Promise<TeacherDashboardPayload> {
  return apiFetch<TeacherDashboardPayload>("/teacher/dashboard");
}
