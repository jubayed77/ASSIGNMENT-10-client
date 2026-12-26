"use client";

/**
 * Register page (/register)
 * - Role-based signup (buyer=user, seller=seller)
 * - Validates with zod + react-hook-form
 * - Calls POST /auth/register via AuthContext
 * - Stores token/user and redirects by role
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
import { FormField } from "@/components/auth/FormField";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { RoleSelector, type RegisterRole } from "@/components/auth/RoleSelector";
import { useAuth } from "@/lib/auth-context";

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

  if (!password) return { label: "", score: 0, color: "bg-slate-200", text: "text-slate-500" };
  if (score <= 1) return { label: "Weak", score: 1, color: "bg-rose-500", text: "text-rose-600" };
  if (score <= 3) return { label: "Medium", score: 2, color: "bg-amber-500", text: "text-amber-600" };
  return { label: "Strong", score: 3, color: "bg-emerald-500", text: "text-emerald-600" };
}

function isValidUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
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
      const data = (err as Error & { data?: any }).data;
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
            if (field && msg && field in { name: 1, email: 1, password: 1, confirmPassword: 1, profileImage: 1, role: 1 }) {
              setError(field, { type: "server", message: msg });
              mapped = true;
            }
          }
          if (mapped) {
            toast.error("Please fix the highlighted fields.");
            return;
          }
        }
        toast.error(message || "Please check your details and try again.");
        return;
      }

      toast.error(message || "Something went wrong. Please try again.");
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
          <span className="text-[#F59E0B]">.com</span>
        </span>
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium text-[#0F766E]">Create your account</p>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#0F172A]">Join Bechedaw</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Buy and sell pre-owned goods with a trusted community.
        </p>
      </div>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Full name" htmlFor="name" required error={errors.name?.message}>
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
        </FormField>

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

        <FormField
          label="Password"
          htmlFor="password"
          required
          error={errors.password?.message}
          helperText={!errors.password ? "At least 6 characters, one uppercase and one lowercase letter." : undefined}
        >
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
          {/* Password strength */}
          <div className="mt-3">
            <div className="flex gap-1.5" aria-hidden="true">
              {[1, 2, 3].map((level) => (
                <div
                  key={level}
                  className={`h-1.5 flex-1 rounded-full ${strength.score >= level ? strength.color : "bg-slate-200"}`}
                />
              ))}
            </div>
            <div className="mt-1.5 flex items-center justify-between text-xs">
              <span className="text-slate-500">Password strength</span>
              <span className={strength.text}>{strength.label || "—"}</span>
            </div>
          </div>
        </FormField>

        <FormField label="Confirm password" htmlFor="confirmPassword" required error={errors.confirmPassword?.message}>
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
        </FormField>

        <FormField label="Profile image URL (optional)" htmlFor="profileImage" error={errors.profileImage?.message}>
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
                {...register("profileImage", {
                  onChange: () => setPreviewError(false),
                })}
              />
            </div>
            <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border border-slate-200 bg-slate-50">
              {showPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profileImage}
                  alt="Profile preview"
                  className="h-full w-full object-cover"
                  onError={() => setPreviewError(true)}
                />
              ) : (
                <User className="h-5 w-5 text-slate-400" />
              )}
            </div>
          </div>
        </FormField>

        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-700">
            Choose your role <span className="text-rose-500">*</span>
          </p>
          <Controller
            name="role"
            control={control}
            render={({ field }) => (
              <RoleSelector
                value={field.value}
                onChange={field.onChange}
                error={errors.role?.message}
              />
            )}
          />
          {selectedRole === "seller" && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p>Your seller account will be reviewed by our admin team before you can create listings.</p>
            </div>
          )}
        </div>

        <SubmitButton loading={isSubmitting} loadingText="Creating account...">
          Create account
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
          onClick={() => toast.info("Google login coming soon.")}
        >
          <svg viewBox="0 0 24 24" className="mr-2 h-4 w-4" aria-hidden="true">
            <path fill="#4285F4" d="M21.805 10.023h-9.79v3.955h5.627c-.243 1.36-1.46 3.99-5.627 3.99-3.386 0-6.148-2.804-6.148-6.257s2.762-6.257 6.148-6.257c1.927 0 3.218.822 3.956 1.531l2.694-2.594C16.94 2.77 14.98 1.89 12.015 1.89 6.49 1.89 2.02 6.36 2.02 11.886c0 5.525 4.47 9.996 9.995 9.996 5.77 0 9.603-4.056 9.603-9.767 0-.656-.072-1.157-.158-1.656z" />
          </svg>
          Continue with Google
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#0F766E] hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
