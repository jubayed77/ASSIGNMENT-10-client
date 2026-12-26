/**
 * PriceTag
 * Displays a formatted BDT price with the brand amber color.
 * Used in the buy box and listing meta area.
 */
"use client";

import { cn } from "@/lib/utils";

type Props = {
  price: number;
  className?: string;
  size?: "md" | "lg" | "xl";
  prefix?: "৳" | "BDT";
};

export function PriceTag({ price, className, size = "lg", prefix = "৳" }: Props) {
  const formatted = Number.isFinite(price) ? price.toLocaleString("en-BD") : "0";
  return (
    <span
      className={cn(
        "font-heading font-bold tracking-tight text-[#D97706]",
        size === "md" && "text-xl",
        size === "lg" && "text-2xl sm:text-3xl",
        size === "xl" && "text-3xl sm:text-4xl",
        className
      )}
    >
      {prefix}
      {formatted}
      {prefix === "BDT" ? <span className="ml-1 text-[0.7em] font-semibold text-amber-700/80">BDT</span> : null}
    </span>
  );
}
