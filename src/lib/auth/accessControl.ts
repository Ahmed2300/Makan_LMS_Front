import type { GuardType } from "@/lib/api/types";

export const ACCESS_TOKEN_COOKIE = "makan_access_token";
export const LOGIN_ENTRY_POINT_KEY = "makan_login_entry_point";

export type LoginEntryPoint = "unified" | "admin";

export const LOGIN_ENTRY_ROUTE: Record<LoginEntryPoint, string> = {
  unified: "/login",
  admin: "/admin/login",
};

export function normalizeEntryPoint(
  val?: string | null,
  fallback: LoginEntryPoint = "unified",
): LoginEntryPoint {
  if (val === "unified" || val === "admin") {
    return val;
  }
  return fallback;
}

export function getLoginRouteForEntryPoint(entryPoint?: string | null): string {
  return LOGIN_ENTRY_ROUTE[normalizeEntryPoint(entryPoint, "unified")];
}

export function getStoredEntryPoint(): LoginEntryPoint {
  if (typeof window === "undefined") return "unified";
  return normalizeEntryPoint(
    window.localStorage.getItem(LOGIN_ENTRY_POINT_KEY),
    "unified",
  );
}

export function setStoredEntryPoint(entryPoint: LoginEntryPoint | null): void {
  if (typeof window === "undefined") return;
  if (!entryPoint) {
    window.localStorage.removeItem(LOGIN_ENTRY_POINT_KEY);
    return;
  }
  window.localStorage.setItem(LOGIN_ENTRY_POINT_KEY, entryPoint);
}

export const ROLE_HOME_ROUTE: Record<GuardType, string> = {
  admin: "/admin/dashboard",
  agent: "/agent/dashboard",
  teacher: "/teacher/dashboard",
  parent: "/parent/dashboard",
  student: "/student/dashboard",
};

export interface RouteAccessRule {
  prefix: string;
  allowedRoles: readonly GuardType[];
  publicExact?: readonly string[];
}

export const ROUTE_ACCESS_RULES: readonly RouteAccessRule[] = [
  {
    prefix: "/admin",
    allowedRoles: ["admin"],
    publicExact: ["/admin/login"],
  },
  {
    prefix: "/agent",
    allowedRoles: ["agent"],
    publicExact: ["/agent/register", "/agent/pending"],
  },
  {
    prefix: "/teacher",
    allowedRoles: ["teacher"],
    publicExact: ["/teacher/register", "/teacher/pending"],
  },
  {
    prefix: "/parent",
    allowedRoles: ["parent"],
    publicExact: ["/parent/register"],
  },
  {
    prefix: "/student",
    allowedRoles: ["student"],
    publicExact: ["/student/register"],
  },
  {
    prefix: "/notifications",
    allowedRoles: ["admin", "agent", "teacher", "parent", "student"],
  },
];

export const GUEST_ONLY_PREFIXES = [
  "/login",
  "/admin/login",
  "/register",
  "/agent/register",
  "/teacher/register",
  "/parent/register",
  "/student/register",
] as const;

export function getHomeRouteForRole(
  role?: GuardType | string | null,
  approvalStatus?: string | null,
): string {
  if (!role) return "/";
  const normalizedStatus = approvalStatus?.toUpperCase();
  if (
    (role === "agent" || role === "teacher") &&
    normalizedStatus &&
    normalizedStatus !== "ACTIVE"
  ) {
    if (normalizedStatus === "REJECTED" || normalizedStatus === "SUSPENDED") {
      return `/account/rejected?role=${role}`;
    }
    return role === "agent" ? "/agent/pending" : "/teacher/pending";
  }
  if (role in ROLE_HOME_ROUTE) {
    return ROLE_HOME_ROUTE[role as GuardType];
  }
  return "/";
}

export function getAllowedRolesForPath(
  pathname: string,
): readonly GuardType[] | null {
  for (const rule of ROUTE_ACCESS_RULES) {
    if (pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`)) {
      if (rule.publicExact?.includes(pathname)) {
        return null;
      }
      return rule.allowedRoles;
    }
  }
  return null;
}

export function isGuestOnlyAuthPath(pathname: string): boolean {
  return GUEST_ONLY_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function sanitizeReturnPath(nextPath: string | null | undefined): string | null {
  if (!nextPath) return null;
  const trimmed = nextPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return null;
  }
  if (isGuestOnlyAuthPath(trimmed)) {
    return null;
  }
  return trimmed;
}
