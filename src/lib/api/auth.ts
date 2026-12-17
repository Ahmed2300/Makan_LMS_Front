import { apiFetch } from "./client";
import type {
  AuthUser,
  GuardType,
  LoginEntryPoint,
  LoginPayload,
  LoginResponse,
  PublicSettings,
  ReferralValidationResponse,
  RegisterAgentPayload,
  RegisterAgentResponse,
  RegisterParentPayload,
  RegisterStudentPayload,
  RegisterTeacherPayload,
  StudentCodeLoginPayload,
} from "./types";

export function login(payload: LoginPayload): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginStudentCode(
  payload: StudentCodeLoginPayload,
): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("/auth/login/student-code", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function registerAgent(
  payload: RegisterAgentPayload,
): Promise<RegisterAgentResponse> {
  return apiFetch<RegisterAgentResponse>("/auth/register/agent", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface RegisterTeacherResponse {
  id: string;
  approval_status: string;
  teacher_code?: string | null;
  message?: string;
}

export interface RegisterImmediateResponse {
  guard: GuardType;
  user: AuthUser;
  tokens: {
    access_token: string;
    refresh_token?: string;
  };
}

export function registerTeacher(
  payload: RegisterTeacherPayload,
): Promise<RegisterTeacherResponse> {
  return apiFetch<RegisterTeacherResponse>("/auth/register/teacher", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function registerStudent(
  payload: RegisterStudentPayload,
): Promise<RegisterImmediateResponse> {
  return apiFetch<RegisterImmediateResponse>("/auth/register/student", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function registerParent(
  payload: RegisterParentPayload,
): Promise<RegisterImmediateResponse> {
  return apiFetch<RegisterImmediateResponse>("/auth/register/parent", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getMe(): Promise<{
  guard: GuardType;
  entry_point?: LoginEntryPoint;
  user: AuthUser;
}> {
  return apiFetch<{
    guard: GuardType;
    entry_point?: LoginEntryPoint;
    user: AuthUser;
  }>("/auth/me");
}

export function logoutRequest(
  refreshToken?: string | null,
  entryPoint?: LoginEntryPoint,
): Promise<{ logged_out: boolean; entry_point: LoginEntryPoint }> {
  return apiFetch<{ logged_out: boolean; entry_point: LoginEntryPoint }>(
    "/auth/logout",
    {
      method: "POST",
      body: JSON.stringify({
        refresh_token: refreshToken ?? undefined,
        entry_point: entryPoint ?? undefined,
      }),
    },
    false,
  );
}

const referralInFlight = new Map<string, Promise<ReferralValidationResponse>>();

export function validateReferralCode(
  code: string,
): Promise<ReferralValidationResponse> {
  const clean = code.trim().toUpperCase();
  const existing = referralInFlight.get(clean);
  if (existing) {
    return existing;
  }
  const req = apiFetch<ReferralValidationResponse>(
    `/referrals/validate/${encodeURIComponent(clean)}`,
  ).finally(() => {
    window.setTimeout(() => referralInFlight.delete(clean), 1500);
  });
  referralInFlight.set(clean, req);
  return req;
}

export function getPublicSettings(): Promise<PublicSettings> {
  return apiFetch<PublicSettings>("/public/settings");
}

export function checkAvailability(payload: {
  email?: string;
  phone?: string;
}): Promise<{ available: boolean }> {
  return apiFetch<{ available: boolean }>("/auth/check-availability", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
