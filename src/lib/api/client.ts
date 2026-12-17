import type { ApiEnvelope, AuthTokens } from "./types";
import { ACCESS_TOKEN_COOKIE } from "@/lib/auth/accessControl";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
  "http://localhost:8000/api/v1";

const ACCESS_TOKEN_KEY = "makan_access_token";
const REFRESH_TOKEN_KEY = "makan_refresh_token";

export class ApiError extends Error {
  status: number;
  errorCode?: string;
  errors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    errorCode?: string,
    errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errorCode = errorCode;
    this.errors = errors;
  }
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

function setTokenCookie(token: string | null): void {
  if (typeof document === "undefined") return;
  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : "";
  if (!token) {
    document.cookie = `${ACCESS_TOKEN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
    return;
  }
  document.cookie = `${ACCESS_TOKEN_COOKIE}=${encodeURIComponent(token)}; Path=/; SameSite=Lax${secure}`;
}

export function syncTokenCookie(): void {
  const token = getAccessToken();
  setTokenCookie(token);
}

export function setTokens(tokens: AuthTokens | null): void {
  if (typeof window === "undefined") return;
  if (!tokens) {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    setTokenCookie(null);
    return;
  }
  window.localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access_token);
  setTokenCookie(tokens.access_token);
  if (tokens.refresh_token) {
    window.localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh_token);
  }
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const refreshToken = window.localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
        if (!res.ok) {
          setTokens(null);
          return null;
        }
        const json = (await res.json()) as ApiEnvelope<AuthTokens>;
        if (json.data?.access_token) {
          setTokens(json.data);
          return json.data.access_token;
        }
        return null;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

function handleErrorResponse(
  path: string,
  status: number,
  payload: (ApiEnvelope<unknown> & { guard?: string }) | null,
): never {
  if (
    typeof window !== "undefined" &&
    !path.startsWith("/auth/login") &&
    !path.startsWith("/auth/admin/login") &&
    !path.startsWith("/auth/refresh")
  ) {
    if (status === 401) {
      setTokens(null);
      window.dispatchEvent(new CustomEvent("makan:auth-invalid"));
    } else if (
      status === 403 &&
      payload?.error_code === "ROLE_FORBIDDEN"
    ) {
      window.dispatchEvent(
        new CustomEvent("makan:role-forbidden", {
          detail: { guard: payload?.guard ?? null },
        }),
      );
    }
  }

  throw new ApiError(
    payload?.message ?? "حدث خطأ غير متوقع في الاتصال بالخادم.",
    status,
    payload?.error_code,
    payload?.errors,
  );
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  retryOn401 = true,
): Promise<T> {
  const token = getAccessToken();
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && retryOn401) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiFetch<T>(path, options, false);
    }
  }

  const payload = (await res.json().catch(() => null)) as
    | (ApiEnvelope<T> & { guard?: string })
    | null;

  if (!res.ok || !payload?.success) {
    handleErrorResponse(path, res.status, payload);
  }

  return payload.data;
}

/**
 * Fetch a binary resource (e.g., private teacher verification document) as a Blob
 * using the current Bearer token and one automatic 401 refresh retry.
 */
export async function apiFetchBlob(
  path: string,
  retryOn401 = true,
): Promise<Blob> {
  const token = getAccessToken();
  const headers = new Headers();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, { headers });

  if (res.status === 401 && retryOn401) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiFetchBlob(path, false);
    }
  }

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as
      | (ApiEnvelope<unknown> & { guard?: string })
      | null;
    handleErrorResponse(path, res.status, payload);
  }

  return res.blob();
}

export async function apiUpload<T>(
  path: string,
  formData: FormData,
): Promise<T> {
  return apiFetch<T>(path, {
    method: "POST",
    body: formData,
  });
}
