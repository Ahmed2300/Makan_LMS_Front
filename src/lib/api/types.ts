export type GuardType = "agent" | "teacher" | "student" | "parent" | "admin";
export type LoginGuard = Exclude<GuardType, "admin">;
export type LoginEntryPoint = "unified" | "admin";

export type ApprovalStatus =
  | "pending_approval"
  | "active"
  | "rejected"
  | "suspended";

export type PayoutMode = "DIRECT_TO_TEACHERS" | "VIA_AGENT";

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
  expires_in_minutes?: number;
}

export interface AuthUser {
  id: string;
  guard: GuardType;
  name: string;
  email?: string | null;
  email_normalized?: string | null;
  phone?: string | null;
  phone_e164?: string | null;
  code?: string | null;
  student_code?: string | null;
  teacher_code?: string | null;
  parent_code?: string | null;
  agent_code?: string | null;
  avatar_url?: string | null;
  cover_url?: string | null;
  must_change_password?: boolean;
  approval_status?: ApprovalStatus;
}

export interface LoginPayload {
  guard: LoginGuard;
  identifier: string;
  password: string;
  entry_point?: LoginEntryPoint;
}

export interface StudentCodeLoginPayload {
  student_code: string;
  password: string;
  entry_point?: LoginEntryPoint;
}

export interface LoginResponse {
  guard: GuardType;
  entry_point?: LoginEntryPoint;
  user: AuthUser;
  tokens: AuthTokens;
}

export interface RegisterAgentPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  payout_mode?: PayoutMode;
  expected_teachers_count?: number | null;
  account_settings?: Record<string, unknown>;
  terms_accepted: boolean;
  captcha_token?: string;
  cf_turnstile_response?: string;
}

export interface RegisterAgentResponse {
  id: string;
  approval_status: ApprovalStatus;
  message: string;
}

export interface RegisterTeacherPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  specialty?: string | null;
  bio?: string | null;
  instapay_handle?: string | null;
  referral_code?: string | null;
  subject_ids?: string[];
  subject_names?: string[];
  video_provider?: "youtube" | "vimeo";
  video_url?: string | null;
  account_settings?: Record<string, unknown>;
  terms_accepted: boolean;
  captcha_token?: string;
  cf_turnstile_response?: string;
}

export interface RegisterStudentPayload {
  name: string;
  birth_date: string;
  grade_level: string;
  curriculum_id?: string | null;
  email?: string | null;
  phone?: string | null;
  password: string;
  referral_code?: string | null;
  account_settings?: Record<string, unknown>;
  terms_accepted: boolean;
  captcha_token?: string;
  cf_turnstile_response?: string;
}

export interface RegisterParentPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  preferred_channel?: "whatsapp" | "email" | "both";
  student_code?: string | null;
  referral_code?: string | null;
  account_settings?: Record<string, unknown>;
  terms_accepted: boolean;
  captcha_token?: string;
  cf_turnstile_response?: string;
}

export interface ReferralValidationResponse {
  valid: boolean;
  type: "agent" | "teacher";
  code: string;
  name: string;
}

export interface PublicSettings {
  teacher_requires_agent_referral: boolean;
  [key: string]: unknown;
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
  gender?: "male" | "female";
  specialty: string | null;
  bio: string | null;
  years_of_experience?: number | null;
  stages?: string[];
  teaching_languages?: string[];
  instapay_handle?: string | null;
  avatar_url?: string | null;
  cover_url?: string | null;
  must_change_password?: boolean;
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
  is_assigned_teacher?: boolean;
}

export interface DirectoryPaginatedResponse {
  items: TeacherProfile[];
  meta: {
    current_page: number;
    last_page: number;
    total: number;
    locked_subject_ids?: string[];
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
