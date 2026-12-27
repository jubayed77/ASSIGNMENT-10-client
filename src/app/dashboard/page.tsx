"use client";

/** /dashboard — redirects authenticated users to their role dashboard (Express JWT session). */

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user) {
      router.replace("/login?next=/dashboard");
      return;
    }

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
