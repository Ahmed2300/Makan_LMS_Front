export type GuardType = "agent" | "teacher" | "student" | "parent" | "admin";

export type ApprovalStatus =
  | "pending_approval"
  | "active"
  | "rejected"
  | "suspended";

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  error_code?: string;
  errors?: Record<string, string[]>;
}

export interface AuthTokens {
  access_token: string;
  refresh_token?: string;
  token_type?: string;
  expires_in?: number;
}

export interface AuthUser {
  id: string;
  guard: GuardType;
  name: string;
  email?: string | null;
  phone?: string | null;
  code?: string | null;
  approval_status?: ApprovalStatus;
}

export interface SubjectLookup {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
}

export interface CurriculumLookup {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
}

export interface TeacherPricingItem {
  id: string;
  currency: string;
  price_per_session: number;
}

export interface TeacherProfile {
  id: string;
  teacher_code: string;
  name: string;
  specialty: string | null;
  bio: string | null;
  years_of_experience?: number | null;
  stages?: string[];
  teaching_languages?: string[];
  instapay_handle?: string | null;
  avatar_url?: string | null;
  cover_url?: string | null;
  approval_status?: ApprovalStatus;
  is_public_visible?: boolean;
  subjects?: SubjectLookup[];
  curricula?: CurriculumLookup[];
  intro_video?: {
    provider: "youtube" | "vimeo";
    url: string;
  } | null;
  pricing?: TeacherPricingItem[];
  price_per_session?: number | null;
  price_hidden_for_visitor?: boolean;
}

export interface DirectoryPaginatedResponse {
  items: TeacherProfile[];
  meta: {
    current_page: number;
    last_page: number;
    total: number;
  };
}

export interface ParentChild {
  id: string;
  student_code: string;
  name: string;
  birth_date?: string | null;
  grade_level: string;
  curriculum?: CurriculumLookup | null;
  origin_teacher?: {
    id: string;
    teacher_code: string;
    name: string;
    specialty?: string | null;
  } | null;
}

export interface CreateChildPayload {
  name: string;
  birth_date: string;
  grade_level: string;
  curriculum_id?: string | null;
  email?: string | null;
  phone?: string | null;
  password: string;
  referral_code?: string | null;
}
