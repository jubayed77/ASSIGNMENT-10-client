"use client";

/**
 * Login page (/login)
 * - Validates credentials with zod + react-hook-form
 * - Calls POST /auth/login via AuthContext
 * - Stores token/user (localStorage + cookie) and redirects by role
 * - Checks existing session on mount via /auth/me
 */
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowLeft, Mail, Lock, Tag, LoaderCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/auth/FormField";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { useAuth } from "@/lib/auth-context";
import { clearAuth, getMeApi, getStoredToken } from "@/lib/api";
import { signInWithGoogle } from "@/lib/auth-client";

const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, getDashboardPath } = useAuth();
  const [checkingSession, setCheckingSession] = useState(true);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  useEffect(() => {
    let mounted = true;
    (async () => {
      const token = getStoredToken();
      if (!token) {
        if (mounted) setCheckingSession(false);
        return;
      }
      try {
        const res = await getMeApi();
        if (!mounted) return;
        const next = searchParams.get("next") || getDashboardPath(res.data);
        router.replace(next);
      } catch (err) {
        const status = (err as Error & { status?: number }).status;
        if (status === 401) clearAuth();
        if (mounted) setCheckingSession(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [router, searchParams, getDashboardPath]);

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const user = await login({ email: values.email, password: values.password });
      toast.success(`Welcome back, ${user.name}!`);
      const next = searchParams.get("next");
      router.push(next || getDashboardPath(user));
      router.refresh();
    } catch (err) {
      const status = (err as Error & { status?: number }).status;
      const message = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      if (status === 401) {
        toast.error("Invalid email or password");
        setError("password", { type: "server", message: "Invalid email or password" });
      } else {
        toast.error(message || "Something went wrong. Please try again.");
      }
    }
  };

  if (checkingSession) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <LoaderCircle className="mx-auto h-8 w-8 animate-spin text-[#0F766E]" />
          <p className="mt-3 text-sm text-slate-500">Checking your session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#0F766E]">
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>

      <div className="mt-6 flex items-center gap-3 lg:hidden">
        <span className="relative grid h-10 w-10 place-items-center rounded-[12px] bg-[#0F766E] text-white">
          <Tag className="h-5 w-5 -rotate-45" strokeWidth={2.2} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
        </span>
        <span className="font-heading text-xl font-bold tracking-tight text-[#0F172A]">
          Beche<span className="text-[#0F766E]">daw</span>
          <span className="text-[#F59E0B]">.com</span>
        </span>
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium text-[#0F766E]">Welcome back</p>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#0F172A]">Log in to Bechedaw</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Access your dashboard, orders, and listings.</p>
      </div>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Email" htmlFor="email" required error={errors.email?.message}>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={`h-11 pl-10 ${errors.email ? "border-rose-400 focus-visible:ring-rose-400" : ""}`}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "email-error" : undefined}
              {...register("email")}
            />
          </div>
        </FormField>

        <FormField label="Password" htmlFor="password" required error={errors.password?.message}>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <PasswordInput
              id="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              className={`h-11 pl-10 pr-10 ${errors.password ? "border-rose-400 focus-visible:ring-rose-400" : ""}`}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-error" : undefined}
              error={!!errors.password}
              {...register("password")}
            />
          </div>
        </FormField>

        <div className="flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <Controller
              name="rememberMe"
              control={control}
              render={({ field }) => (
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(v) => field.onChange(Boolean(v))}
                  aria-label="Remember me"
                />
              )}
            />
            <span>Remember me</span>
          </label>
          <Link href="/forgot-password" className="text-sm font-medium text-[#0F766E] hover:underline">
            Forgot password?
          </Link>
        </div>

        <SubmitButton loading={isSubmitting} loadingText="Logging in...">
          Log in
        </SubmitButton>

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white px-3 text-xs text-slate-500">or continue with</span>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          className="h-11 w-full rounded-xl"
          onClick={async () => {
            try {
              await signInWithGoogle();
            } catch {
              toast.error("Google sign-in is not configured.");
            }
          }}
        >
          <svg viewBox="0 0 24 24" className="mr-2 h-4 w-4" aria-hidden="true">
            <path fill="#4285F4" d="M21.805 10.023h-9.79v3.955h5.627c-.243 1.36-1.46 3.99-5.627 3.99-3.386 0-6.148-2.804-6.148-6.257s2.762-6.257 6.148-6.257c1.927 0 3.218.822 3.956 1.531l2.694-2.594C16.94 2.77 14.98 1.89 12.015 1.89 6.49 1.89 2.02 6.36 2.02 11.886c0 5.525 4.47 9.996 9.995 9.996 5.77 0 9.603-4.056 9.603-9.767 0-.656-.072-1.157-.158-1.656z" />
          </svg>
          Continue with Google
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-[#0F766E] hover:underline">
          Register
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <LoaderCircle className="h-8 w-8 animate-spin text-[#0F766E]" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
