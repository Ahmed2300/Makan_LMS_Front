"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { apiFetch, getAccessToken, setTokens } from "@/lib/api/client";
import type { AuthTokens, AuthUser, GuardType } from "@/lib/api/types";

interface AuthContextValue {
  user: AuthUser | null;
  guard: GuardType | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setSession: (tokens: AuthTokens, user?: AuthUser | null) => Promise<void>;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  guard: null,
  isLoading: false,
  isAuthenticated: false,
  setSession: async () => {},
  refreshUser: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const res = await apiFetch<{ guard: GuardType; user: AuthUser }>(
        "/auth/me",
      );
      setUser({ ...res.user, guard: res.guard });
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const setSession = useCallback(
    async (tokens: AuthTokens, nextUser?: AuthUser | null) => {
      setTokens(tokens);
      if (nextUser) {
        setUser(nextUser);
        setIsLoading(false);
        return;
      }
      await refreshUser();
    },
    [refreshUser],
  );

  const logout = useCallback(async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" }, false);
    } catch {
      // Ignore network errors when backend is not connected yet
    } finally {
      setTokens(null);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        guard: user?.guard ?? null,
        isLoading,
        isAuthenticated: user !== null,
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
