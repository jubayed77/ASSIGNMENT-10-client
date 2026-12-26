"use client";

/**
 * Shared frame for the payment flow pages (/payment/mock, /success, /cancel):
 * branded secure-pay header + centered content column. Navbar/footer still
 * come from the root SiteChrome.
 */
import { Lock, Tag, Loader2 } from "lucide-react";

type Props = {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
};

export function PaymentShell({ title, subtitle, children }: Props) {
  return (
    <main className="bg-[#F8FAFC]">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        {/* Brand bar */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <span className="flex items-center gap-2 font-heading text-sm font-bold tracking-tight text-[#0F172A]">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#0F766E] text-white">
              <Tag className="h-4 w-4" />
            </span>
            Bechedaw Secure Pay
          </span>
          <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Lock className="h-3.5 w-3.5 text-emerald-600" />
            Encrypted checkout
          </span>
        </div>

        {title && (
          <div className="mt-8 text-center">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">{title}</h1>
            {subtitle && <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{subtitle}</p>}
          </div>
        )}

        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}

/** Route-level loading state for the payment pages (Suspense fallback). */
export function PaymentLoading({ label = "Loading secure checkout..." }: { label?: string }) {
  return (
    <main className="bg-[#F8FAFC]">
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-16">
        <Loader2 className="h-8 w-8 animate-spin text-[#0F766E]" />
        <p className="mt-4 text-sm text-slate-500">{label}</p>
      </div>
    </main>
  );
}
