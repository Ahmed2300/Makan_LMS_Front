"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  getMe,
  login as loginApi,
  loginStudentCode as loginStudentCodeApi,
  logoutRequest,
} from "@/lib/api/auth";
import {
  getAccessToken,
  getRefreshToken,
  setTokens,
  syncTokenCookie,
} from "@/lib/api/client";
import {
  getAllowedRolesForPath,
  getHomeRouteForRole,
  getLoginRouteForEntryPoint,
  getStoredEntryPoint,
  isGuestOnlyAuthPath,
  normalizeEntryPoint,
  sanitizeReturnPath,
  setStoredEntryPoint,
} from "@/lib/auth/accessControl";
import type {
  AuthTokens,
  AuthUser,
  GuardType,
  LoginEntryPoint,
  LoginPayload,
  LoginResponse,
  StudentCodeLoginPayload,
} from "@/lib/api/types";

interface AuthContextValue {
  user: AuthUser | null;
  guard: GuardType | null;
  entryPoint: LoginEntryPoint;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<LoginResponse>;
  loginWithStudentCode: (
    payload: StudentCodeLoginPayload,
  ) => Promise<LoginResponse>;
  setSession: (
    tokens: AuthTokens,
    user?: AuthUser | null,
    entryPoint?: LoginEntryPoint,
  ) => Promise<void>;
  refreshUser: () => Promise<void>;
  logout: () => Promise<string>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  guard: null,
  entryPoint: "unified",
  isLoading: false,
  isAuthenticated: false,
  login: async () => {
    throw new Error("AuthProvider is not mounted.");
  },
  loginWithStudentCode: async () => {
    throw new Error("AuthProvider is not mounted.");
  },
  setSession: async () => {},
  refreshUser: async () => {},
  logout: async () => "/login",
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [entryPoint, setEntryPoint] = useState<LoginEntryPoint>("unified");
  const [isLoading, setIsLoading] = useState(true);
  const lastTokenRef = useRef<string | null>(null);
  const userRef = useRef<AuthUser | null>(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    setEntryPoint(getStoredEntryPoint());
  }, []);

  const notifySessionChanged = useCallback((nextUser: AuthUser | null) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("makan:session-changed", {
          detail: { userId: nextUser?.id ?? null, guard: nextUser?.guard ?? null },
        }),
      );
    }
  }, []);

  const redirectIfUnauthorized = useCallback(
    (nextUser: AuthUser | null) => {
      if (typeof window === "undefined") return;
      const pathname = window.location.pathname;
      const allowed = getAllowedRolesForPath(pathname);
      if (allowed) {
        if (!nextUser) {
          const loginPath = getLoginRouteForEntryPoint(getStoredEntryPoint());
          const safeNext = sanitizeReturnPath(pathname);
          router.replace(
            safeNext ? `${loginPath}?next=${encodeURIComponent(safeNext)}` : loginPath,
          );
          return;
        }
        if (nextUser.guard && !allowed.includes(nextUser.guard)) {
          router.replace(
            getHomeRouteForRole(nextUser.guard, nextUser.approval_status),
          );
          return;
        }
      } else if (isGuestOnlyAuthPath(pathname) && nextUser?.guard) {
        router.replace(
          getHomeRouteForRole(nextUser.guard, nextUser.approval_status),
        );
      }
    },
    [router],
  );

  const refreshUser = useCallback(async () => {
    syncTokenCookie();
    const token = getAccessToken();
    lastTokenRef.current = token;

    if (!token) {
      const hadUser = userRef.current !== null;
      setUser(null);
      setIsLoading(false);
      if (hadUser) notifySessionChanged(null);
      return;
    }

    try {
      const res = await getMe();
      const nextUser: AuthUser = { ...res.user, guard: res.guard };
      const resolvedEntry = normalizeEntryPoint(
        res.entry_point,
        res.guard === "admin" ? "admin" : "unified",
      );
      setStoredEntryPoint(resolvedEntry);
      setEntryPoint(resolvedEntry);

      const changed =
        userRef.current?.id !== nextUser.id ||
        userRef.current?.guard !== nextUser.guard;
      setUser(nextUser);
      if (changed) {
        notifySessionChanged(nextUser);
      }
    } catch {
      setUser(null);
      notifySessionChanged(null);
    } finally {
      setIsLoading(false);
    }
  }, [notifySessionChanged]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  // Global 401 & 403 handlers + multi-tab storage sync + bfcache protection
  useEffect(() => {
    const onAuthInvalid = () => {
      const targetLogin = getLoginRouteForEntryPoint(getStoredEntryPoint());
      setTokens(null);
      lastTokenRef.current = null;
      setUser(null);
      setIsLoading(false);
      notifySessionChanged(null);

      if (typeof window !== "undefined") {
        const pathname = window.location.pathname;
        if (getAllowedRolesForPath(pathname)) {
          const safeNext = sanitizeReturnPath(pathname);
          router.replace(
            safeNext
              ? `${targetLogin}?next=${encodeURIComponent(safeNext)}`
              : targetLogin,
          );
        }
      }
    };

    const onRoleForbidden = (e: Event) => {
      const detail = (e as CustomEvent<{ guard?: GuardType | null }>).detail;
      const role = detail?.guard ?? userRef.current?.guard;
      if (role) {
        router.replace(getHomeRouteForRole(role, userRef.current?.approval_status));
      } else {
        void refreshUser();
      }
    };

    const onStorage = (e: StorageEvent) => {
      if (e.key !== "makan_access_token") return;
      if (e.newValue === lastTokenRef.current) return;
      lastTokenRef.current = e.newValue;
      if (!e.newValue) {
        setUser(null);
        notifySessionChanged(null);
        redirectIfUnauthorized(null);
      } else {
        setIsLoading(true);
        void refreshUser().then(() => {
          redirectIfUnauthorized(userRef.current);
        });
      }
    };

    const onFocusOrVisible = () => {
      if (document.visibilityState === "hidden") return;
      const currentToken = getAccessToken();
      if (currentToken !== lastTokenRef.current) {
        lastTokenRef.current = currentToken;
        if (!currentToken) {
          setUser(null);
          notifySessionChanged(null);
          redirectIfUnauthorized(null);
        } else {
          void refreshUser().then(() => {
            redirectIfUnauthorized(userRef.current);
          });
        }
      }
    };

    const onPageShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      const currentToken = getAccessToken();
      if (!currentToken && userRef.current !== null) {
        setUser(null);
        notifySessionChanged(null);
      }
      if (!currentToken) {
        redirectIfUnauthorized(null);
      } else {
        void refreshUser();
      }
    };

    window.addEventListener("makan:auth-invalid", onAuthInvalid);
    window.addEventListener("makan:role-forbidden", onRoleForbidden);
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onFocusOrVisible);
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("visibilitychange", onFocusOrVisible);

    return () => {
      window.removeEventListener("makan:auth-invalid", onAuthInvalid);
      window.removeEventListener("makan:role-forbidden", onRoleForbidden);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocusOrVisible);
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [notifySessionChanged, redirectIfUnauthorized, refreshUser, router]);

  const setSession = useCallback(
    async (
      tokens: AuthTokens,
      nextUser?: AuthUser | null,
      nextEntryPoint?: LoginEntryPoint,
    ) => {
      const resolvedEntry = normalizeEntryPoint(
        nextEntryPoint ?? getStoredEntryPoint(),
        "unified",
      );
      setStoredEntryPoint(resolvedEntry);
      setEntryPoint(resolvedEntry);

      setTokens(tokens);
      lastTokenRef.current = tokens.access_token;
      if (nextUser) {
        setUser(nextUser);
        setIsLoading(false);
        notifySessionChanged(nextUser);
        return;
      }
      await refreshUser();
    },
    [notifySessionChanged, refreshUser],
  );

  const login = useCallback(
    async (payload: LoginPayload): Promise<LoginResponse> => {
      const res = await loginApi({
        ...payload,
        entry_point: payload.entry_point ?? "unified",
      });
      const normalizedUser: AuthUser = { ...res.user, guard: res.guard };
      const resolvedEntry = normalizeEntryPoint(
        res.entry_point ?? payload.entry_point,
        "unified",
      );
      await setSession(res.tokens, normalizedUser, resolvedEntry);
      return { ...res, user: normalizedUser, entry_point: resolvedEntry };
    },
    [setSession],
  );

  const loginWithStudentCode = useCallback(
    async (payload: StudentCodeLoginPayload): Promise<LoginResponse> => {
      const res = await loginStudentCodeApi({
        ...payload,
        entry_point: payload.entry_point ?? "unified",
      });
      const normalizedUser: AuthUser = { ...res.user, guard: res.guard };
      const resolvedEntry = normalizeEntryPoint(
        res.entry_point ?? payload.entry_point,
        "unified",
      );
      await setSession(res.tokens, normalizedUser, resolvedEntry);
      return { ...res, user: normalizedUser, entry_point: resolvedEntry };
    },
    [setSession],
  );

  const logout = useCallback(async (): Promise<string> => {
    const currentEntry = getStoredEntryPoint();
    const refreshToken = getRefreshToken();

    const res = await logoutRequest(refreshToken, currentEntry);
    const resolvedEntry = normalizeEntryPoint(res?.entry_point, currentEntry);
    const targetLoginRoute = getLoginRouteForEntryPoint(resolvedEntry);

    setTokens(null);
    setStoredEntryPoint(null);
    lastTokenRef.current = null;
    setUser(null);
    setEntryPoint("unified");
    notifySessionChanged(null);

    return targetLoginRoute;
  }, [notifySessionChanged]);

  return (
    <AuthContext.Provider
      value={{
        user,
        guard: user?.guard ?? null,
        entryPoint,
        isLoading,
        isAuthenticated: user !== null,
        login,
        loginWithStudentCode,
        setSession,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
