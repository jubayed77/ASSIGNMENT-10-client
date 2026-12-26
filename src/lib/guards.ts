"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

type Role = "user" | "seller" | "admin";

export function useRequireAuth() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, isAuthenticated, user, router, pathname]);

  return { user, isLoading, isAuthenticated };
}

export function useRequireRole(roles: Role[]) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!roles.includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [isLoading, isAuthenticated, user, roles, router, pathname]);

  return { user, isLoading, isAuthenticated };
}

export function useRequireApprovedSeller() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.role !== "seller" && user.role !== "admin") {
      router.replace("/unauthorized");
      return;
    }
    if (user.role === "seller" && user.sellerStatus !== "approved") {
      router.replace("/dashboard/seller/pending");
    }
  }, [isLoading, isAuthenticated, user, router, pathname]);

  return { user, isLoading, isAuthenticated };
}

export function useGuestOnly() {
  const { user, isLoading, isAuthenticated, getDashboardPath } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated && user) {
      router.replace(getDashboardPath(user));
    }
  }, [isLoading, isAuthenticated, user, router, getDashboardPath]);

  return { user, isLoading, isAuthenticated };
}
