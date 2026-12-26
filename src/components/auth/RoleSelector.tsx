"use client";

/**
 * Role selector for registration.
 * Two selectable cards: Buyer (user) and Seller (seller).
 */
import { ShoppingBag, Store, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type RegisterRole = "user" | "seller";

type RoleSelectorProps = {
  value?: RegisterRole;
  onChange: (value: RegisterRole) => void;
  error?: string;
};

const OPTIONS: Array<{
  value: RegisterRole;
  title: string;
  subtitle: string;
  icon: typeof ShoppingBag;
}> = [
  {
    value: "user",
    title: "I want to Buy",
    subtitle: "Browse and purchase pre-owned items.",
    icon: ShoppingBag,
  },
  {
    value: "seller",
    title: "I want to Sell",
    subtitle: "List your products (admin approval required).",
    icon: Store,
  },
];

export function RoleSelector({ value, onChange, error }: RoleSelectorProps) {
  return (
    <div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {OPTIONS.map((option) => {
          const selected = value === option.value;
          const Icon = option.icon;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={cn(
                "relative flex min-h-[112px] flex-col items-start rounded-2xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]",
                selected
                  ? "border-[#0F766E] bg-teal-50/70 ring-1 ring-[#0F766E] shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              )}
              aria-pressed={selected}
              aria-label={option.title}
            >
              <div className="flex w-full items-start justify-between gap-3">
                <div
                  className={cn(
                    "grid h-10 w-10 place-items-center rounded-xl",
                    selected ? "bg-[#0F766E] text-white" : "bg-slate-100 text-slate-600"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                {selected && <CheckCircle2 className="h-5 w-5 text-[#0F766E]" />}
              </div>
              <p className="mt-4 font-heading text-sm font-semibold text-[#0F172A]">{option.title}</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">{option.subtitle}</p>
            </button>
          );
        })}
      </div>
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
    </div>
  );
}
