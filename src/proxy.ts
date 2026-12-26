/**
 * Next.js middleware for basic route protection.
 * - Reads the non-httpOnly "bechedaw_token" cookie (set by the client auth flow).
 * - Protects /dashboard/*: redirects to /login?next=... when no token is present.
 * - Redirects authenticated users away from /login and /register to their dashboard.
 *
 * Note: This is a lightweight presence check. Real authorization is enforced by:
 * 1) server-side API auth checks, and 2) client-side /auth/me validation in AuthProvider.
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function getDashboardPath(role?: string, sellerStatus?: string) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return sellerStatus === "approved" ? "/dashboard/seller" : "/dashboard/seller/pending";
  return "/dashboard/user";
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get("bechedaw_token")?.value;
  const role = request.cookies.get("bechedaw_role")?.value;
  const sellerStatus = request.cookies.get("bechedaw_seller_status")?.value;

  const isAuthRoute = pathname === "/login" || pathname === "/register";
  const isDashboardRoute = pathname.startsWith("/dashboard");

  if (isDashboardRoute && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL(getDashboardPath(role, sellerStatus), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
