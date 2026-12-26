"use client";

/**
 * Register page (/register) — ShadCN simplified
 * - Role-based signup (user | seller)
 * - zod + react-hook-form validation
 * - Calls register() from AuthContext, redirects by role
 */
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowLeft, Mail, Lock, User, Image as ImageIcon, Tag, Info } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { RoleSelector, type RegisterRole } from "@/components/auth/RoleSelector";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { useAuth } from "@/lib/auth-context";
import type { ApiError } from "@/lib/api";

const registerSchema = z
  .object({
    name: z.string().min(2, "Full name must be at least 2 characters"),
    email: z.string().min(1, "Email is required").email("Enter a valid email address"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(/[A-Z]/, "Password must include at least one uppercase letter")
      .regex(/[a-z]/, "Password must include at least one lowercase letter"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    profileImage: z.string().url("Enter a valid image URL").optional().or(z.literal("")),
    role: z.enum(["user", "seller"], { message: "Please select a role" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

function getPasswordStrength(password: string) {
  let score = 0;
  if (password.length >= 6) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score++;
  if (password.length >= 10) score++;

  if (!password) return { label: "", value: 0, bar: "bg-slate-200" };
  if (score <= 1) return { label: "Weak", value: 33, bar: "bg-rose-500" };
  if (score <= 3) return { label: "Medium", value: 66, bar: "bg-amber-500" };
  return { label: "Strong", value: 100, bar: "bg-emerald-500" };
}

function isValidUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function FieldError({ message, id }: { message?: string; id: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-rose-600" role="alert">
      {message}
    </p>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser, getDashboardPath } = useAuth();
  const [previewError, setPreviewError] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      profileImage: "",
      role: undefined as unknown as RegisterRole,
    },
  });

  const password = watch("password") || "";
  const profileImage = watch("profileImage") || "";
  const selectedRole = watch("role");
  const strength = useMemo(() => getPasswordStrength(password), [password]);
  const showPreview = isValidUrl(profileImage) && !previewError;

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const user = await registerUser({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        profileImage: values.profileImage?.trim() || undefined,
        role: values.role,
      });

      toast.success("Account created! Welcome to Bechedaw.");
      router.push(getDashboardPath(user));
      router.refresh();
    } catch (err) {
      const status = (err as Error & { status?: number }).status;
      const data = (err as Error & { data?: ApiError }).data;
      const message = err instanceof Error ? err.message : "Something went wrong. Please try again.";

      if (status === 409) {
        toast.error("This email is already registered");
        setError("email", { type: "server", message: "This email is already registered" });
        return;
      }

      if (status === 400) {
        const details = data?.error?.details;
        if (Array.isArray(details)) {
          let mapped = false;
          for (const detail of details) {
            const field = detail?.field as keyof RegisterFormValues | undefined;
            const msg = detail?.message as string | undefined;
            if (
              field &&
              msg &&
              ["name", "email", "password", "confirmPassword", "profileImage", "role"].includes(field)
            ) {
              setError(field, { type: "server", message: msg });
              mapped = true;
            }
          }
          if (mapped) {
            toast.error("Please fix the highlighted fields.");
            return;
          }
        }
      }

      toast.error(message || "Something went wrong. Please try again.");
    }
  };

  return (
    <Card className="rounded-2xl border-slate-200 shadow-sm">
      <CardHeader className="space-y-1 pb-4">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#0F766E]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>

        <div className="mt-4 flex items-center gap-3 lg:hidden">
          <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-[#0F766E] text-white">
            <Tag className="h-5 w-5 -rotate-45" strokeWidth={2.2} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
          </span>
          <span className="font-heading text-xl font-bold tracking-tight text-[#0F172A]">
            Beche<span className="text-[#0F766E]">daw</span>
            <span className="text-[#F59E0B]">.com</span>
          </span>
        </div>

        <p className="pt-4 text-sm font-medium text-[#0F766E]">Create your account</p>
        <CardTitle className="font-heading text-3xl font-bold tracking-tight text-[#0F172A]">
          Join Bechedaw
        </CardTitle>
        <CardDescription className="text-slate-500">
          Buy and sell pre-owned goods with a trusted community.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Full name <span className="text-rose-500">*</span>
            </Label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                className={`h-11 pl-10 ${errors.name ? "border-rose-400 focus-visible:ring-rose-400" : ""}`}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
                {...register("name")}
              />
            </div>
            <FieldError id="name-error" message={errors.name?.message} />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">
              Email <span className="text-rose-500">*</span>
            </Label>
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
            <FieldError id="email-error" message={errors.email?.message} />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">
              Password <span className="text-rose-500">*</span>
            </Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <PasswordInput
                id="password"
                autoComplete="new-password"
                placeholder="Create a password"
                className={`h-11 pl-10 pr-10 ${errors.password ? "border-rose-400 focus-visible:ring-rose-400" : ""}`}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? "password-error" : "password-helper"}
                error={!!errors.password}
                {...register("password")}
              />
            </div>
            {!errors.password && (
              <p id="password-helper" className="text-xs leading-5 text-slate-500">
                At least 6 characters, one uppercase and one lowercase letter.
              </p>
            )}
            <FieldError id="password-error" message={errors.password?.message} />

            <div className="pt-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${strength.bar}`}
                  style={{ width: `${strength.value}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-xs">
                <span className="text-slate-500">Password strength</span>
                <span className="font-medium text-slate-600">{strength.label || "—"}</span>
              </div>
            </div>
          </div>

          {/* Confirm password */}
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">
              Confirm password <span className="text-rose-500">*</span>
            </Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <PasswordInput
                id="confirmPassword"
                autoComplete="new-password"
                placeholder="Re-enter your password"
                className={`h-11 pl-10 pr-10 ${errors.confirmPassword ? "border-rose-400 focus-visible:ring-rose-400" : ""}`}
                aria-invalid={!!errors.confirmPassword}
                aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
                error={!!errors.confirmPassword}
                {...register("confirmPassword")}
              />
            </div>
            <FieldError id="confirmPassword-error" message={errors.confirmPassword?.message} />
          </div>

          {/* Profile image */}
          <div className="space-y-2">
            <Label htmlFor="profileImage">
              Profile image URL <span className="font-normal text-slate-400">(optional)</span>
            </Label>
            <div className="flex items-start gap-3">
              <div className="relative flex-1">
                <ImageIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="profileImage"
                  type="url"
                  placeholder="https://..."
                  className={`h-11 pl-10 ${errors.profileImage ? "border-rose-400 focus-visible:ring-rose-400" : ""}`}
                  aria-invalid={!!errors.profileImage}
                  aria-describedby={errors.profileImage ? "profileImage-error" : undefined}
                  {...register("profileImage", { onChange: () => setPreviewError(false) })}
                />
              </div>
              <Avatar className="h-11 w-11 border border-slate-200">
                {showPreview && <AvatarImage src={profileImage} alt="Profile preview" />}
                <AvatarFallback className="bg-slate-50 text-slate-400">
                  <User className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
            </div>
            <FieldError id="profileImage-error" message={errors.profileImage?.message} />
          </div>

          {/* Role */}
          <div className="space-y-2">
            <Label>
              Choose your role <span className="text-rose-500">*</span>
            </Label>
            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <RoleSelector value={field.value} onChange={field.onChange} error={errors.role?.message} />
              )}
            />
            {selectedRole === "seller" && (
              <Alert className="border-amber-200 bg-amber-50 text-amber-800">
                <Info className="h-4 w-4" />
                <AlertDescription className="text-amber-800">
                  Your seller account will be reviewed by our admin team before you can create listings.
                </AlertDescription>
              </Alert>
            )}
          </div>

          <SubmitButton loading={isSubmitting} loadingText="Creating account...">
            Create account
          </SubmitButton>

          <div className="relative py-1">
            <Separator />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 text-xs text-slate-500">
              or continue with
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-11 w-full rounded-xl"
            onClick={() => toast.info("Google login coming soon.")}
          >
            <svg viewBox="0 0 24 24" className="mr-2 h-4 w-4" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M21.805 10.023h-9.79v3.955h5.627c-.243 1.36-1.46 3.99-5.627 3.99-3.386 0-6.148-2.804-6.148-6.257s2.762-6.257 6.148-6.257c1.927 0 3.218.822 3.956 1.531l2.694-2.594C16.94 2.77 14.98 1.89 12.015 1.89 6.49 1.89 2.02 6.36 2.02 11.886c0 5.525 4.47 9.996 9.995 9.996 5.77 0 9.603-4.056 9.603-9.767 0-.656-.072-1.157-.158-1.656z"
              />
            </svg>
            Continue with Google
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium uppercase tracking-wide text-slate-400">or</span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        <GoogleSignInButton />

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#0F766E] hover:underline">
            Log in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}