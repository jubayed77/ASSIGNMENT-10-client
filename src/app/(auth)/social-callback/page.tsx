"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { storeAuth } from "@/lib/api";
import { getDashboardPathForUser } from "@/lib/auth-context";

function SocialCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function sync() {
      try {
        const res = await fetch("/api/auth/social-sync", {
          method: "POST",
          credentials: "include",
          cache: "no-store",
        });
        const json = await res.json().catch(() => null);

        if (!res.ok) {
          throw new Error(json?.message || "Social login failed. Please try again.");
        }

        const payload = json?.data;
        if (!payload?.token || !payload?.user) {
          throw new Error("Invalid social login response.");
        }

        storeAuth(payload.token, payload.user);
        if (!mounted) return;

        toast.success(`Welcome, ${payload.user.name || "there"}!`);
        const next = searchParams.get("next");
        const destination = next || getDashboardPathForUser(payload.user);
        router.replace(destination);
        router.refresh();
      } catch (err) {
        if (!mounted) return;
        const message = err instanceof Error ? err.message : "Social login failed. Please try again.";
        setError(message);
        toast.error(message);
      }
    }

    void sync();
    return () => {
      mounted = false;
    };
  }, [router, searchParams]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="text-center">
        {error ? (
          <>
            <p className="text-sm font-medium text-rose-600">{error}</p>
            <button
              onClick={() => router.replace("/login")}
              className="mt-4 text-sm font-semibold text-[#0F766E] hover:underline"
            >
              Back to login
            </button>
          </>
        ) : (
          <>
            <LoaderCircle className="mx-auto h-8 w-8 animate-spin text-[#0F766E]" />
            <p className="mt-3 text-sm text-slate-500">Completing Google sign-in...</p>
          </>
        )}
      </div>
    </div>
  );
}

export default function SocialCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <LoaderCircle className="h-8 w-8 animate-spin text-[#0F766E]" />
        </div>
      }
    >
      <SocialCallbackContent />
    </Suspense>
  );
}
