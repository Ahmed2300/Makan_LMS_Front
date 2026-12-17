"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  getHomeRouteForRole,
  sanitizeReturnPath,
} from "@/lib/auth/accessControl";
import type { GuardType } from "@/lib/api/types";

interface RoleGuardProps {
  allowedRoles: readonly GuardType[];
  publicExact?: readonly string[];
  loginPath?: string;
  children: ReactNode;
}

const GUARD_FALLBACK = (
  <div
    dir="rtl"
    className="flex min-h-dvh items-center justify-center bg-[#F9F7F7] text-[#52657A]"
  >
    <p className="text-[14px] font-semibold">جاري التحقق من صلاحية الجلسة...</p>
  </div>
);

function RoleGuardInner({
  allowedRoles,
  publicExact = [],
  loginPath = "/login",
  children,
}: RoleGuardProps) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const { user, guard, isLoading } = useAuth();

  const isPublic = publicExact.includes(pathname);

  useEffect(() => {
    if (isPublic || isLoading) return;

    if (!user || !guard) {
      const safeNext = sanitizeReturnPath(pathname);
      router.replace(
        safeNext ? `${loginPath}?next=${encodeURIComponent(safeNext)}` : loginPath,
      );
      return;
    }

    if (!allowedRoles.includes(guard)) {
      router.replace(getHomeRouteForRole(guard, user.approval_status));
    }
  }, [allowedRoles, guard, isLoading, isPublic, loginPath, pathname, router, user]);

  if (isPublic) {
    return <>{children}</>;
  }

  if (isLoading || !user || !guard || !allowedRoles.includes(guard)) {
    return GUARD_FALLBACK;
  }

  return <>{children}</>;
}

export function RoleGuard(props: RoleGuardProps) {
  return (
    <Suspense fallback={GUARD_FALLBACK}>
      <RoleGuardInner {...props} />
    </Suspense>
  );
}
