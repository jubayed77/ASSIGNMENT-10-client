/**
 * Forgot password placeholder page.
 * UI-only placeholder route referenced by the login page.
 */
import Link from "next/link";
import { ArrowLeft, Mail, Tag } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <Link href="/login" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#0F766E]">
        <ArrowLeft className="h-4 w-4" />
        Back to login
      </Link>

      <div className="mt-6 flex items-center gap-3 lg:hidden">
        <span className="relative grid h-10 w-10 place-items-center rounded-[12px] bg-[#0F766E] text-white">
          <Tag className="h-5 w-5 -rotate-45" strokeWidth={2.2} />
        </span>
        <span className="font-heading text-xl font-bold tracking-tight text-[#0F172A]">Bechedaw.com</span>
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium text-[#0F766E]">Password recovery</p>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#0F172A]">Forgot your password?</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Password reset is not connected yet. For now, contact support or create a new account.
        </p>
      </div>

      <div className="mt-8 space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Email</span>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input type="email" placeholder="you@example.com" className="h-11 pl-10" disabled />
          </div>
        </label>
        <Button disabled className="h-11 w-full rounded-xl bg-[#0F766E] hover:bg-[#115E59]">
          Send reset link (coming soon)
        </Button>
      </div>
    </div>
  );
}
