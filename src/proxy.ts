import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js proxy for basic route protection.
 *
 * Behavior:
 * - Protects /dashboard/* routes: unauthenticated users are redirected to /login?next=...
 * - Redirects authenticated users away from /login and /register to their role dashboard.
 *
 * Auth source:
 * - Reads non-httpOnly cookies set by the client auth flow:
 *   - bechedaw_token
 *   - bechedaw_role
 *   - bechedaw_seller_status
 *
 * Note:
 * - This is a lightweight cookie-presence/role hint check.
 * - Real authorization is enforced by backend API auth and client-side /auth/me validation.
 */

const AUTH_ROUTES = ["/login", "/register"] as const;

function getDashboardPath(role?: string, sellerStatus?: string): string {
  if (role === "admin") return "/dashboard/admin";

  if (role === "seller") {
    return sellerStatus === "approved" ? "/dashboard/seller" : "/dashboard/seller/pending";
  }

  return "/dashboard/user";
}

function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.includes(pathname as (typeof AUTH_ROUTES)[number]);
}

function isDashboardRoute(pathname: string): boolean {
  return pathname === "/dashboard" || pathname.startsWith("/dashboard/");
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const token = request.cookies.get("bechedaw_token")?.value;
  const role = request.cookies.get("bechedaw_role")?.value;
  const sellerStatus = request.cookies.get("bechedaw_seller_status")?.value;

  // Block unauthenticated dashboard access.
  if (isDashboardRoute(pathname) && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  // Prevent authenticated users from visiting auth pages.
  if (isAuthRoute(pathname) && token) {
    const dashboardUrl = new URL(getDashboardPath(role, sellerStatus), request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
