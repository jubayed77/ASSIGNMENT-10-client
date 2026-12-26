"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { clearAuth } from "@/lib/api";

const REDIRECT_KEY = "bechedaw_dashboard_redirects";

/**
 * Count dashboard→login hops in a short window. The proxy checks a cookie
 * while the client checks localStorage; if the two ever disagree we would
 * bounce /dashboard → /login → /dashboard forever. On the third hop within
 * 30s we destroy the session state so the login page actually renders.
 */
function shouldBreakLoop(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = sessionStorage.getItem(REDIRECT_KEY);
    const now = Date.now();
    const events: number[] = raw ? (JSON.parse(raw) as number[]) : [];
    const recent = events.filter((t) => now - t < 30_000);
    recent.push(now);
    sessionStorage.setItem(REDIRECT_KEY, JSON.stringify(recent));
    return recent.length >= 3;
  } catch {
    return false;
  }
}

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user) {
      if (shouldBreakLoop()) clearAuth();
      router.replace("/login?next=/dashboard");
      return;
    }
    sessionStorage.removeItem(REDIRECT_KEY);
    if (user.role === "admin") router.replace("/dashboard/admin");
    else if (user.role === "seller") {
      router.replace(user.sellerStatus === "approved" ? "/dashboard/seller" : "/dashboard/seller/pending");
    } else {
      router.replace("/dashboard/user");
    }
  }, [isLoading, isAuthenticated, user, router]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center px-6">
      <p className="text-sm text-slate-500">Redirecting to your dashboard...</p>
    </div>
  );
}
