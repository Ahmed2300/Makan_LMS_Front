import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS_TOKEN_COOKIE,
  getAllowedRolesForPath,
  getHomeRouteForRole,
  isGuestOnlyAuthPath,
  sanitizeReturnPath,
} from "@/lib/auth/accessControl";
import type { GuardType } from "@/lib/api/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
  "http://localhost:8000/api/v1";

interface MeVerifyResponse {
  success?: boolean;
  data?: {
    guard?: GuardType;
    user?: {
      approval_status?: string;
    };
  };
}

async function resolveSession(token: string): Promise<{
  guard: GuardType;
  approvalStatus?: string;
} | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return null;
    }

    const json = (await res.json().catch(() => null)) as MeVerifyResponse | null;
    const guard = json?.data?.guard;
    if (!guard) {
      return null;
    }

    return {
      guard,
      approvalStatus: json?.data?.user?.approval_status,
    };
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value?.trim() || "";

  // Feature-flag mock payment routes in Phase 1 (return 404 unless enabled)
  const paymentsEnabled = process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true";
  if (
    !paymentsEnabled &&
    (pathname === "/checkout" ||
      pathname.startsWith("/checkout/") ||
      pathname === "/payment" ||
      pathname.startsWith("/payment/"))
  ) {
    return NextResponse.rewrite(new URL("/not-found", request.url), {
      status: 404,
    });
  }

  // Require an actual rejected/suspended session for /account/rejected
  if (pathname === "/account/rejected") {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    const session = await resolveSession(token);
    if (!session) {
      const res = NextResponse.redirect(new URL("/login", request.url));
      res.cookies.delete(ACCESS_TOKEN_COOKIE);
      return res;
    }
    const st = session.approvalStatus?.toUpperCase();
    if (st !== "REJECTED" && st !== "SUSPENDED") {
      const home = getHomeRouteForRole(session.guard, session.approvalStatus);
      return NextResponse.redirect(new URL(home, request.url));
    }
    return NextResponse.next();
  }

  const allowedRoles = getAllowedRolesForPath(pathname);
  const isGuestOnly = isGuestOnlyAuthPath(pathname);

  if (!allowedRoles && !isGuestOnly) {
    return NextResponse.next();
  }

  if (allowedRoles) {
    const loginPath = pathname.startsWith("/admin") ? "/admin/login" : "/login";
    const safeNext = sanitizeReturnPath(`${pathname}${search}`);

    if (!token) {
      const loginUrl = new URL(loginPath, request.url);
      if (safeNext) loginUrl.searchParams.set("next", safeNext);
      return NextResponse.redirect(loginUrl);
    }

    const session = await resolveSession(token);
    if (!session) {
      const loginUrl = new URL(loginPath, request.url);
      if (safeNext) loginUrl.searchParams.set("next", safeNext);
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete(ACCESS_TOKEN_COOKIE);
      return response;
    }

    if (!allowedRoles.includes(session.guard)) {
      const home = getHomeRouteForRole(session.guard, session.approvalStatus);
      return NextResponse.redirect(new URL(home, request.url));
    }

    if (
      (session.guard === "teacher" || session.guard === "agent") &&
      session.approvalStatus &&
      session.approvalStatus.toUpperCase() !== "ACTIVE"
    ) {
      const statusHome = getHomeRouteForRole(
        session.guard,
        session.approvalStatus,
      );
      return NextResponse.redirect(new URL(statusHome, request.url));
    }

    return NextResponse.next();
  }

  if (isGuestOnly && token) {
    const session = await resolveSession(token);
    if (session) {
      const home = getHomeRouteForRole(session.guard, session.approvalStatus);
      return NextResponse.redirect(new URL(home, request.url));
    }
    const response = NextResponse.next();
    response.cookies.delete(ACCESS_TOKEN_COOKIE);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/agent/:path*",
    "/teacher/:path*",
    "/parent/:path*",
    "/student/:path*",
    "/notifications/:path*",
    "/account/rejected",
    "/checkout/:path*",
    "/payment/:path*",
    "/login",
    "/register/:path*",
  ],
};
