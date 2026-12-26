/**
 * BuyBox
 * Sticky purchase panel: price, key meta, Buy Now / Wishlist / Ask AI actions,
 * and trust microcopy. Handles disabled/tooltip states for unavailable/sold/owner cases.
 */
"use client";

import { Heart, Lock, ShieldCheck, Sparkles, ShoppingBag, MapPin, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Condition, ListingStatus } from "@/lib/types";
import { PriceTag } from "./PriceTag";
import { ConditionBadge } from "./ConditionBadge";

type Props = {
  price: number;
  condition: Condition;
  location: string;
  categoryName: string;
  status: ListingStatus;
  isWishlisted: boolean;
  wishlistLoading?: boolean;
  isAuthenticated: boolean;
  isOwner: boolean;
  onBuyNow: () => void;
  onToggleWishlist: () => void;
  onAskAi: () => void;
  className?: string;
};

export function BuyBox({
  price,
  condition,
  location,
  categoryName,
  status,
  isWishlisted,
  wishlistLoading,
  isAuthenticated,
  isOwner,
  onBuyNow,
  onToggleWishlist,
  onAskAi,
  className,
}: Props) {
  const isSold = status === "sold";
  const isUnavailable = status !== "approved";
  // Unavailable/sold listings are disabled for everyone; owner is disabled when logged in.
  const cannotBuy = isUnavailable || (isAuthenticated && isOwner);
  const disabledReason = isOwner && isAuthenticated
    ? "You cannot buy your own listing"
    : isUnavailable
      ? isSold
        ? "This item has been sold"
        : "Not available"
      : null;

  const buyButton = (
    <Button
      size="lg"
      className="h-12 w-full rounded-[8px] bg-[#0F766E] text-base font-semibold text-white hover:bg-[#115E59] disabled:opacity-60"
      onClick={onBuyNow}
      disabled={cannotBuy}
      aria-label="Buy now"
    >
      <ShoppingBag className="h-4 w-4" />
      {isSold ? "Sold out" : "Buy Now"}
    </Button>
  );

  return (
    <Card className={cn("rounded-[12px] border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.04)]", className)}>
      <CardContent className="space-y-5 p-5 sm:p-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Price</p>
          <div className="mt-1 flex items-end justify-between gap-3">
            <PriceTag price={price} size="lg" />
            {isSold && (
              <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600">SOLD</span>
            )}
          </div>
        </div>

        <div className="space-y-2.5 rounded-[10px] bg-slate-50 p-3.5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-slate-500">Condition</span>
            <ConditionBadge condition={condition} size="sm" />
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-1.5 text-slate-500">
              <MapPin className="h-3.5 w-3.5" />
              Location
            </span>
            <span className="font-medium text-[#0F172A] text-right">{location}</span>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Tag className="h-3.5 w-3.5" />
              Category
            </span>
            <span className="font-medium text-[#0F172A] text-right">{categoryName}</span>
          </div>
        </div>

        <div className="space-y-2.5">
          {cannotBuy && disabledReason ? (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger
                  render={<span className="block w-full" tabIndex={0} />}
                  nativeButton={false}
                >
                  {buyButton}
                </TooltipTrigger>
                <TooltipContent side="top">{disabledReason}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : (
            buyButton
          )}

          <Button
            variant="outline"
            size="lg"
            className="h-11 w-full rounded-[8px] border-slate-300 text-slate-700 hover:bg-slate-50"
            onClick={onToggleWishlist}
            disabled={wishlistLoading}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={isWishlisted}
          >
            <Heart className={cn("h-4 w-4", isWishlisted && "fill-[#FB7185] text-[#FB7185]")} />
            {isWishlisted ? "Saved to wishlist" : "Add to wishlist"}
          </Button>

          <Button
            variant="ghost"
            size="lg"
            className="h-11 w-full rounded-[8px] text-[#0F766E] hover:bg-teal-50 hover:text-[#115E59]"
            onClick={onAskAi}
            aria-label="Ask AI about this listing"
          >
            <Sparkles className="h-4 w-4" />
            Ask AI about this listing
          </Button>
        </div>

        <div className="space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
          <p className="flex items-center gap-2">
            <Lock className="h-3.5 w-3.5 text-emerald-600" />
            Secure payment via Stripe/SSLCommerz
          </p>
          <p className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E]" />
            Moderated listing
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
