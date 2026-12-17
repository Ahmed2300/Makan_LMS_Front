"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api/client";

export function useLogout(onBeforeRedirect?: () => void) {
  const router = useRouter();
  const { logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openDialog = useCallback(() => {
    setError(null);
    setIsOpen(true);
  }, []);

  const closeDialog = useCallback(() => {
    if (isLoggingOut) return;
    setError(null);
    setIsOpen(false);
  }, [isLoggingOut]);

  const confirmLogout = useCallback(async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setError(null);
    try {
      const loginRoute = await logout();
      setIsOpen(false);
      onBeforeRedirect?.();
      router.replace(loginRoute);
    } catch (err) {
      if (err instanceof ApiError && err.status >= 500) {
        setError("حدث خطأ في الخادم أثناء تسجيل الخروج. يرجى المحاولة مرة أخرى.");
      } else {
        setError("تعذّر الاتصال بالخادم لتسجيل الخروج. تحقّق من اتصالك وحاول مجدداً.");
      }
    } finally {
      setIsLoggingOut(false);
    }
  }, [isLoggingOut, logout, onBeforeRedirect, router]);

  return {
    isOpen,
    isLoggingOut,
    error,
    openDialog,
    closeDialog,
    confirmLogout,
  };
}
