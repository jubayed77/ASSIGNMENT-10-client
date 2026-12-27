"use client";

/**
 * auth-context.tsx — Express JWT authentication (bcrypt + jsonwebtoken).
 *
 * - No BetterAuth. All auth goes through Express: POST /auth/login, POST /auth/register,
 *   GET /auth/me, POST /auth/logout.
 * - Token stored in localStorage "bechedaw_token" AND cookie "bechedaw_token"
 *   (cookie is checked by src/proxy.ts for dashboard route protection).
 * - User stored in localStorage "bechedaw_user".
 * - On mount: if a token exists, rehydrate via GET /auth/me; on 401 clear the session.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ApiError,
  apiFetch,
  clearAuthSession,
  getStoredUser,
  getToken,
  setAuthSession,
  updateStoredUser,
  type StoredUser,
} from "@/lib/api";

export type AuthUser = StoredUser;

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
  profileImage?: string;
  role: "user" | "seller";
};

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
  getDashboardPath: (
    u?: Pick<AuthUser, "role" | "sellerStatus"> | null
  ) => string;
};

type AuthApiResponse = {
  success?: boolean;
  message?: string;
  data?: { token?: string; user?: Record<string, unknown> } | Record<string, unknown>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeRole(role: unknown): AuthUser["role"] {
  if (role === "admin" || role === "seller") return role;
  return "user";
}

function normalizeSellerStatus(value: unknown): AuthUser["sellerStatus"] {
  if (value === "pending" || value === "approved" || value === "rejected" || value === "none") {
    return value;
  }
  return "none";
}

function toAuthUser(raw: Record<string, unknown>): AuthUser {
  return {
    id: String(raw.id ?? raw._id ?? raw.userId ?? ""),
    name: String(raw.name || "User"),
    email: String(raw.email || ""),
    profileImage:
      String(raw.profileImage ?? raw.image ?? "") || undefined,
    role: normalizeRole(raw.role),
    sellerStatus: normalizeSellerStatus(raw.sellerStatus),
    phone: typeof raw.phone === "string" && raw.phone ? raw.phone : undefined,
    address: typeof raw.address === "string" && raw.address ? raw.address : undefined,
    businessName:
      typeof raw.businessName === "string" && raw.businessName ? raw.businessName : undefined,
    businessDescription:
      typeof raw.businessDescription === "string" && raw.businessDescription
        ? raw.businessDescription
        : undefined,
  };
}

function extractUser(response: AuthApiResponse): Record<string, unknown> | null {
  const data = response?.data;
  if (!data || typeof data !== "object") return null;
  if ("user" in data) {
    const user = (data as { user?: unknown }).user;
    return user && typeof user === "object" ? (user as Record<string, unknown>) : null;
  }
  // GET /auth/me returns the user object directly inside data.
  if ("id" in data || "_id" in data) return data as Record<string, unknown>;
  return null;
}

function extractToken(response: AuthApiResponse): string | null {
  const data = response?.data;
  if (!data || typeof data !== "object") return null;
  const token = (data as { token?: unknown }).token;
  return typeof token === "string" && token ? token : null;
}

export function getStoredAuthUser(): AuthUser | null {
  const stored = getStoredUser();
  return stored ? toAuthUser(stored as unknown as Record<string, unknown>) : null;
}

export function getDashboardPathForUser(
  u?: Pick<AuthUser, "role" | "sellerStatus"> | null
): string {
  if (!u) return "/login";
  if (u.role === "admin") return "/dashboard/admin";
  if (u.role === "seller") {
    return u.sellerStatus === "approved"
      ? "/dashboard/seller"
      : "/dashboard/seller/pending";
  }
  return "/dashboard/user";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const routerRef = useRef(router);
  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  /* ---- Rehydrate session on mount ---- */
  useEffect(() => {
    let active = true;
    const token = getToken();

    if (!token) {
      clearAuthSession();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- initial session hydration from localStorage.
      setIsLoading(false);
      return;
    }

    (async () => {
      try {
        const res = await apiFetch<AuthApiResponse>("/auth/me");
        if (!active) return;
        const rawUser = extractUser(res);
        const next = rawUser ? toAuthUser(rawUser) : null;
        if (next?.id) {
          updateStoredUser(next);
          setUser(next);
        } else {
          clearAuthSession();
          setUser(null);
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          clearAuthSession();
        }
        setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  /* ---- Handle expired/invalid token emitted by apiFetch ---- */
  useEffect(() => {
    const onUnauthorized = () => {
      // Multiple parallel 401s: only act once (session already cleared).
      if (!getToken()) return;
      clearAuthSession();
      setUser(null);
      toast.error("Your session has expired. Please log in again.");
      if (typeof window !== "undefined") {
        const path = window.location.pathname;
        if (path === "/dashboard" || path.startsWith("/dashboard/")) {
          const next = `${path}${window.location.search}`;
          routerRef.current.replace(`/login?next=${encodeURIComponent(next)}`);
        }
      }
    };
    window.addEventListener("bechedaw:unauthorized", onUnauthorized);
    return () => window.removeEventListener("bechedaw:unauthorized", onUnauthorized);
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    const res = await apiFetch<AuthApiResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: email.trim(), password }),
    });
    const token = extractToken(res);
    const rawUser = extractUser(res);
    if (!token || !rawUser) {
      throw new Error("Login failed: invalid server response.");
    }
    const next = toAuthUser(rawUser);
    if (!next.id) throw new Error("Login failed: missing user id.");
    setAuthSession(token, next);
    setUser(next);
    return next;
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<AuthUser> => {
    const res = await apiFetch<AuthApiResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: payload.name.trim(),
        email: payload.email.trim(),
        password: payload.password,
        profileImage: payload.profileImage?.trim() || "",
        role: payload.role,
      }),
    });
    const token = extractToken(res);
    const rawUser = extractUser(res);
    if (!token || !rawUser) {
      throw new Error("Registration failed: invalid server response.");
    }
    const next = toAuthUser(rawUser);
    if (!next.id) throw new Error("Registration failed: missing user id.");
    setAuthSession(token, next);
    setUser(next);
    return next;
  }, []);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    if (!getToken()) {
      setUser(null);
      return null;
    }
    try {
      const res = await apiFetch<AuthApiResponse>("/auth/me");
      const rawUser = extractUser(res);
      const next = rawUser ? toAuthUser(rawUser) : null;
      if (!next?.id) {
        clearAuthSession();
        setUser(null);
        return null;
      }
      updateStoredUser(next);
      setUser(next);
      return next;
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        clearAuthSession();
        setUser(null);
      }
      return null;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getToken()) {
        await Promise.race([
          apiFetch("/auth/logout", { method: "POST" }),
          new Promise((resolve) => setTimeout(resolve, 3000)),
        ]);
      }
    } catch {
      /* best-effort logout */
    }
    clearAuthSession();
    setUser(null);
    toast.success("Logged out successfully.");
    router.push("/login");
    router.refresh();
  }, [router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshUser,
      getDashboardPath: (u) => getDashboardPathForUser(u ?? user),
    }),
    [user, isLoading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
