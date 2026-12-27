/**
 * api.ts — Core API client for Bechedaw (Express JWT auth).
 *
 * - Attaches `Authorization: Bearer <token>` from localStorage "bechedaw_token" on every request.
 * - Token is also mirrored to the "bechedaw_token" cookie (read by src/proxy.ts for route protection).
 * - Structured errors: ApiError with `.status` and `.data`.
 * - safeImageSrc() blocks data: URLs / invalid URLs and falls back to "/placeholder.png".
 */

export const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export const API_BASE = RAW_API_BASE.replace(/\/+$/, "").endsWith("/api/v1")
  ? RAW_API_BASE.replace(/\/+$/, "")
  : `${RAW_API_BASE.replace(/\/+$/, "")}/api/v1`;

export const TOKEN_STORAGE_KEY = "bechedaw_token";
export const USER_STORAGE_KEY = "bechedaw_user";
export const TOKEN_COOKIE_NAME = "bechedaw_token";
export const PLACEHOLDER_IMAGE = "/placeholder.png";
export const PLACEHOLDER_IMAGE_DETAIL = "/placeholder.png";

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  role: "user" | "seller" | "admin";
  sellerStatus?: "pending" | "approved" | "rejected" | "none";
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
  isActive?: boolean;
};

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

/* ======================== Token / Session storage ======================== */

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function getToken(): string | null {
  if (!isBrowser()) return null;
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    return token && token.trim() ? token : null;
  } catch {
    return null;
  }
}

export function getStoredUser(): StoredUser | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const id = parsed?.id ?? parsed?._id ?? parsed?.userId;
    if (typeof id !== "string" || !id) return null;
    const role = parsed.role === "admin" || parsed.role === "seller" ? parsed.role : "user";
    const sellerStatus =
      parsed.sellerStatus === "pending" ||
      parsed.sellerStatus === "approved" ||
      parsed.sellerStatus === "rejected"
        ? parsed.sellerStatus
        : "none";
    return {
      id,
      name: typeof parsed.name === "string" ? parsed.name : "User",
      email: typeof parsed.email === "string" ? parsed.email : "",
      profileImage:
        typeof parsed.profileImage === "string" && parsed.profileImage
          ? parsed.profileImage
          : undefined,
      role,
      sellerStatus,
    };
  } catch {
    return null;
  }
}

function writeTokenCookie(token: string | null): void {
  if (typeof document === "undefined") return;
  try {
    if (token) {
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      // 7 days, matching backend JWT_EXPIRES_IN default.
      document.cookie = `${TOKEN_COOKIE_NAME}=${encodeURIComponent(token)}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax${secure}`;
    } else {
      document.cookie = `${TOKEN_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
    }
  } catch {
    /* ignore cookie errors */
  }
}

export function updateStoredUser(user: StoredUser | null): void {
  if (!isBrowser()) return;
  try {
    if (!user) localStorage.removeItem(USER_STORAGE_KEY);
    else localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    /* ignore storage errors */
  }
}

export function setAuthSession(token: string, user: StoredUser): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    /* ignore storage errors */
  }
  writeTokenCookie(token);
  updateStoredUser(user);
}

export function clearAuthSession(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    /* ignore storage errors */
  }
  writeTokenCookie(null);
  updateStoredUser(null);
}

/* ======================== Image safety ======================== */

/**
 * Returns a safe image URL.
 * Blocks base64 data URIs and invalid URLs → falls back to "/placeholder.png".
 * Pass fallback="" when the caller wants to render its own empty/avatar fallback.
 */
export function safeImageSrc(
  src?: string | null,
  fallback: string = PLACEHOLDER_IMAGE
): string {
  if (!src || typeof src !== "string") return fallback;
  const value = src.trim();
  if (!value) return fallback;
  if (/^data:/i.test(value)) return fallback;
  if (value.startsWith("/")) return value;
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      if (url.protocol === "http:" || url.protocol === "https:") return value;
    } catch {
      // fall through to fallback
    }
  }
  return fallback;
}

/* ======================== Fetch wrapper ======================== */

async function parseJsonSafe(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const reqHeaders = new Headers(options.headers);
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  if (!reqHeaders.has("Content-Type") && options.body && !isFormData) {
    reqHeaders.set("Content-Type", "application/json");
  }

  const token = getToken();
  if (token && !reqHeaders.has("Authorization")) {
    reqHeaders.set("Authorization", `Bearer ${token}`);
  }

  const url = /^https?:\/\//i.test(path)
    ? path
    : `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;

  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      headers: reqHeaders,
      cache: "no-store",
    });
  } catch (cause) {
    throw new ApiError(
      cause instanceof Error ? cause.message : "Network error. Please check your connection.",
      0,
      null
    );
  }

  const json = await parseJsonSafe(res);

  if (!res.ok) {
    const body = json as
      | { message?: string; error?: { message?: string } | string }
      | null;
    const errorMessage =
      body?.message ||
      (typeof body?.error === "string" ? body.error : body?.error?.message) ||
      `Request failed (${res.status})`;

    // Session expired / invalid token on a protected call → notify AuthProvider.
    const isAuthAttempt =
      path.startsWith("/auth/login") || path.startsWith("/auth/register");
    if (
      res.status === 401 &&
      token &&
      !isAuthAttempt &&
      typeof window !== "undefined"
    ) {
      window.dispatchEvent(new CustomEvent("bechedaw:unauthorized"));
    }

    throw new ApiError(errorMessage, res.status, json);
  }

  return json as T;
}
