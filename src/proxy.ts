import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Lightweight route protection using the Express JWT token cookie.
 * - The client stores the Express JWT in localStorage "bechedaw_token" and mirrors it
 *   to the "bechedaw_token" cookie so middleware can guard dashboard routes.
 * - Real authorization (roles, ownership, seller approval) is enforced by the Express API
 *   (Bearer JWT) + client-side dashboard guards.
 */

const AUTH_ROUTES = ["/login", "/register"] as const;

function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.includes(pathname as (typeof AUTH_ROUTES)[number]);
}

function isDashboardRoute(pathname: string): boolean {
  return pathname === "/dashboard" || pathname.startsWith("/dashboard/");
}

function hasTokenCookie(request: NextRequest): boolean {
  return Boolean(request.cookies.get("bechedaw_token")?.value);
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = hasTokenCookie(request);

  // Block unauthenticated dashboard access.
  if (isDashboardRoute(pathname) && !hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  // Prevent authenticated users from visiting auth pages.
  // Role-specific destination is resolved by /dashboard page/layout.
  if (isAuthRoute(pathname) && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
