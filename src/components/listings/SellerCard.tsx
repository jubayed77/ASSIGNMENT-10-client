/**
 * SellerCard
 * Displays seller identity, verification status, rating summary, and a link to
 * the seller's other listings. Falls back gracefully when seller info is missing.
 */
"use client";

import Link from "next/link";
import { safeImageSrc } from "@/lib/action";
import { BadgeCheck, Calendar, Star, Store, ExternalLink } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type SellerCardData = {
  id: string;
  name: string;
  avatarUrl?: string;
  businessName?: string;
  businessDescription?: string;
  verified?: boolean;
  memberSince?: string;
};

type Props = {
  seller: SellerCardData | null;
  ratingAverage?: number;
  ratingCount?: number;
  className?: string;
};

function StarRow({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`Rating ${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = value >= n - 0.25;
        const half = !filled && value >= n - 0.75;
        return (
          <Star
            key={n}
            className={cn(
              "h-4 w-4",
              filled ? "fill-[#F59E0B] text-[#F59E0B]" : half ? "fill-[#FDE68A] text-[#F59E0B]" : "fill-slate-200 text-slate-200"
            )}
          />
        );
      })}
    </div>
  );
}

export function SellerCard({ seller, ratingAverage = 0, ratingCount = 0, className }: Props) {
  if (!seller) {
    return (
      <Card className={cn("rounded-[12px] border-slate-200 bg-white shadow-sm", className)}>
        <CardHeader className="pb-2">
          <CardTitle className="font-heading text-lg font-semibold text-[#0F172A]">Seller information</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-slate-500">Seller information unavailable.</p>
        </CardContent>
      </Card>
    );
  }

  const displayName = seller.businessName || seller.name;
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "S";

  const memberYear = seller.memberSince ? new Date(seller.memberSince).getFullYear() : null;
  const hasRating = ratingCount > 0;

  return (
    <Card className={cn("rounded-[12px] border-slate-200 bg-white shadow-sm", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="font-heading text-lg font-semibold text-[#0F172A]">Seller</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start gap-4">
          <Avatar className="h-14 w-14 ring-2 ring-teal-50">
            <AvatarImage src={safeImageSrc(seller.avatarUrl, "") || undefined} alt={displayName} />
            <AvatarFallback className="bg-teal-50 font-semibold text-[#0F766E]">{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate font-heading text-base font-semibold text-[#0F172A]">{displayName}</p>
              {seller.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Verified Seller
                </span>
              )}
            </div>
            {seller.businessName && seller.businessName !== seller.name && (
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                <Store className="h-3.5 w-3.5" />
                {seller.name}
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {hasRating ? (
                <>
                  <StarRow value={ratingAverage} />
                  <span className="text-sm font-medium text-[#0F172A]">{ratingAverage.toFixed(1)}</span>
                  <span className="text-sm text-slate-500">({ratingCount} review{ratingCount === 1 ? "" : "s"})</span>
                </>
              ) : (
                <span className="text-sm text-slate-500">No reviews yet</span>
              )}
            </div>
          </div>
        </div>

        {seller.businessDescription && (
          <p className="text-sm leading-relaxed text-slate-600">{seller.businessDescription}</p>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
          {memberYear && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              Member since {memberYear}
            </span>
          )}
        </div>

        <Link
          href={`/listings?sellerId=${encodeURIComponent(seller.id)}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:text-[#115E59] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-sm"
        >
          View all listings by this seller
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </CardContent>
    </Card>
  );
}
