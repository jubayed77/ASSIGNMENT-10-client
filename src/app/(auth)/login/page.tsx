"use client";

/**
 * Login page (/login) — Express JWT auth.
 * Calls POST /auth/login via AuthContext.login(); token + user are persisted by AuthContext.
 */
import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowLeft, Mail, Lock, Tag, LoaderCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/auth/FormField";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { getDashboardPathForUser, useAuth } from "@/lib/auth-context";

const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function safeNextPath(next: string | null): string | null {
  if (!next) return null;
  if (!next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const { login, user, isLoading } = useAuth();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (isLoading || !user) return;
    router.replace(safeNextPath(nextParam) || getDashboardPathForUser(user));
  }, [isLoading, user, router, nextParam]);

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const loggedIn = await login(values.email, values.password);
      toast.success(`Welcome back, ${loggedIn.name || "there"}!`);
      router.push(
        safeNextPath(nextParam) || getDashboardPathForUser(loggedIn)
      );
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Invalid email or password";
      toast.error(message);
      setError("password", { type: "server", message });
    }
  };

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
        </span>
      </div>

      <div className="mt-6">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-500">Log in to manage your listings, orders, and messages.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
        <FormField label="Email address" htmlFor="email" required error={errors.email?.message}>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" className="pl-10" aria-invalid={!!errors.email} {...register("email")} />
          </div>
        </FormField>

        <FormField label="Password" htmlFor="password" required error={errors.password?.message}>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <PasswordInput id="password" autoComplete="current-password" placeholder="Enter your password" className="pl-10" aria-invalid={!!errors.password} {...register("password")} />
          </div>
        </FormField>

        <SubmitButton loading={isSubmitting} loadingText="Logging in...">Log in</SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-[#0F766E] hover:underline">Register</Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"><LoaderCircle className="h-8 w-8 animate-spin text-[#0F766E]" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
