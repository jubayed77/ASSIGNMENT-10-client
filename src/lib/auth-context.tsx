"use client";

/**
 * Auth context for Bechedaw.
 * - Stores token + user in React state and persists to localStorage/cookies.
 * - Exposes login/register/logout/refreshUser helpers.
 * - Used by login/register pages and can be used by nav/dashboard for role-aware UI.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AuthUser,
  clearAuth,
  getMeApi,
  getStoredToken,
  getStoredUser,
  loginApi,
  logoutApi,
  registerApi,
  storeAuth,
  syncAuthCookies,
} from "@/lib/api";

type LoginInput = { email: string; password: string };
type RegisterInput = {
  name: string;
  email: string;
  password: string;
  profileImage?: string;
  role: "user" | "seller";
};

type AuthContextValue = {
  token: string | null;
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<AuthUser>;
  register: (input: RegisterInput) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
  getDashboardPath: (u?: AuthUser | null) => string;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function getDashboardPathForUser(u?: AuthUser | null): string {
  if (!u) return "/login";
  if (u.role === "admin") return "/dashboard/admin";
  if (u.role === "seller") {
    return u.sellerStatus === "approved" ? "/dashboard/seller" : "/dashboard/seller/pending";
  }
  return "/dashboard/user";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const existingToken = getStoredToken();
    if (!existingToken) {
      setToken(null);
      setUser(null);
      return null;
    }
    try {
      const res = await getMeApi();
      const nextUser = res.data;
      setToken(existingToken);
      setUser(nextUser);
      storeAuth(existingToken, nextUser);
      return nextUser;
    } catch (err) {
      const status = (err as Error & { status?: number }).status;
      if (status === 401) {
        clearAuth();
        setToken(null);
        setUser(null);
      }
      return null;
    }
  }, []);

  useEffect(() => {
    // Hydrate from localStorage, then validate with /auth/me.
    const storedToken = getStoredToken();
    const storedUser = getStoredUser();
    /* eslint-disable react-hooks/set-state-in-effect -- intentional one-time hydration from localStorage (SSR-safe). */
    setToken(storedToken);
    setUser(storedUser);
    /* eslint-enable react-hooks/set-state-in-effect */
    // Re-write the proxy cookies before any navigation: localStorage sessions
    // outlive the 7-day cookie, and a stale cookie (or none) makes the proxy
    // bounce /dashboard back to /login → infinite redirect loop.
    if (storedToken && storedUser) syncAuthCookies(storedToken, storedUser);

    let mounted = true;
    void (async () => {
      if (!storedToken) {
        if (mounted) setIsLoading(false);
        return;
      }
      await refreshUser();
      if (mounted) setIsLoading(false);
    })();

    return () => {
      mounted = false;
    };
  }, [refreshUser]);

  const login = useCallback(async (input: LoginInput) => {
    const res = await loginApi(input);
    storeAuth(res.data.token, res.data.user);
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const res = await registerApi(input);
    storeAuth(res.data.token, res.data.user);
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    await logoutApi();
    clearAuth();
    setToken(null);
    setUser(null);
    toast.success("Logged out successfully.");
    router.push("/login");
    router.refresh();
  }, [router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isLoading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
      refreshUser,
      getDashboardPath: (u) => getDashboardPathForUser(u ?? user),
    }),
    [token, user, isLoading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
