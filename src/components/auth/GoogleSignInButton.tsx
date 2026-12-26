"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.2-.9 2.2-1.9 2.9l3 2.3c1.8-1.6 2.8-4 2.8-6.8 0-.7-.1-1.3-.2-1.9H12z" />
      <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.5l-3-2.3c-.8.6-1.9.9-3.6.9-2.8 0-5.1-1.9-6-4.4H2.9v2.4C4.6 19.4 8 22 12 22z" />
      <path fill="#4A90E2" d="M6 13.7c-.2-.6-.4-1.3-.4-2s.1-1.4.4-2V7.3H2.9A10 10 0 0 0 2 11.7c0 1.6.4 3.1 1 4.4L6 13.7z" />
      <path fill="#FBBC05" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.8-2.8C16.9 2.9 14.7 2 12 2 8 2 4.6 4.6 2.9 7.3L6 9.7c.9-2.5 3.2-3.8 6-3.8z" />
    </svg>
  );
}

export function GoogleSignInButton({ next }: { next?: string | null }) {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      const callbackURL = next
        ? `/social-callback?next=${encodeURIComponent(next)}`
        : "/social-callback";

      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
        errorCallbackURL: "/login?error=google_signin_failed",
      });

      if (error) {
        throw new Error(error.message || "Google sign-in failed. Please try again.");
      }
      // Better Auth will redirect to Google; loading stays true.
    } catch (err) {
      const message = err instanceof Error ? err.message : "Google sign-in failed. Please try again.";
      toast.error(message);
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleGoogleSignIn}
      disabled={loading}
      className="h-11 w-full rounded-xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
    >
      {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
      <span className="ml-2">{loading ? "Connecting to Google..." : "Continue with Google"}</span>
    </Button>
  );
}
