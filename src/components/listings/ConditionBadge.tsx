/**
 * ConditionBadge
 * Color-coded badge for listing condition (New / Like New / Used / Refurbished).
 * Used on the image gallery overlay and in listing meta rows.
 */
"use client";

import { cn } from "@/lib/utils";
import { Condition, CONDITION_STYLES } from "@/lib/types";

type Props = {
  condition: Condition;
  className?: string;
  size?: "sm" | "md";
};

export function ConditionBadge({ condition, className, size = "md" }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-semibold",
        CONDITION_STYLES[condition] ?? "bg-slate-100 text-slate-700",
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]",
        className
      )}
    >
      {condition}
    </span>
  );
}
