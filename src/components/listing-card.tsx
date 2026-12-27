"use client";

/** ListingCard — listing preview card (default + compact wishlist variant); heart state syncs via shared WishlistProvider. */

import Link from "next/link";
import Image from "next/image";
import { Heart, MapPin, ArrowUpRight } from "lucide-react";
import { Listing, CONDITION_STYLES } from "@/lib/types";
import { cn } from "@/lib/utils";
import { safeImageSrc } from "@/lib/action";
import { useWishlist } from "@/lib/wishlist-context";

export function ListingCard({
  listing,
  compact = false,
}: {
  listing: Listing;
  /** Compact marketplace-style card used in the dashboard wishlist grid. */
  compact?: boolean;
}) {
  // Shared per-user wishlist state: red heart for the user who saved it, empty for everyone else.
  const { isWishlisted, isPending, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(listing.id);
  const wishlistPending = isPending(listing.id);

  return (
    <Link
      href={`/listings/${listing.id}`}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[12px] border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]",
        compact
          ? "hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(15,23,42,0.08)]"
          : "hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(15,23,42,0.10)]"
      )}
    >
      <div
        className={cn(
          "relative w-full overflow-hidden bg-slate-100",
          compact ? "aspect-square" : "aspect-[4/3]"
        )}
      >
        <Image
          src={safeImageSrc(listing.imageUrl)}
          alt={listing.title}
          fill
          sizes={
            compact
              ? "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          }
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <span
          className={cn(
            "absolute rounded-full font-semibold shadow-sm",
            compact
              ? "left-2 top-2 px-2 py-0.5 text-[10px]"
              : "left-3 top-3 px-2.5 py-1 text-[11px]",
            CONDITION_STYLES[listing.condition]
          )}
        >
          {listing.condition}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            // Adds/removes for the logged-in user only; removing here also drops the card from the wishlist grid.
            void toggleWishlist(listing.id, listing);
          }}
          disabled={wishlistPending}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wishlisted}
          aria-busy={wishlistPending}
          className={cn(
            "absolute grid place-items-center rounded-full bg-white/92 text-slate-500 shadow-sm backdrop-blur transition hover:scale-105 hover:text-[#FB7185] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] disabled:cursor-wait disabled:opacity-70",
            compact ? "right-2 top-2 h-7 w-7" : "right-3 top-3 h-9 w-9"
          )}
        >
          <Heart
            className={cn(
              "transition",
              compact ? "h-3.5 w-3.5" : "h-4 w-4",
              wishlisted ? "fill-[#FB7185] text-[#FB7185]" : ""
            )}
          />
        </button>
      </div>

      {compact ? (
        <div className="flex flex-1 flex-col p-2.5 sm:p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[10px] font-medium uppercase tracking-wide text-slate-400">
              {listing.category}
            </p>
            {listing.seller?.verified && (
              <span className="inline-flex shrink-0 items-center rounded-full bg-teal-50 px-1.5 py-0.5 text-[9px] font-semibold text-[#0F766E]">
                Verified
              </span>
            )}
          </div>

          <h3 className="mt-1 line-clamp-2 min-h-[2.25rem] font-heading text-[13px] font-semibold leading-snug text-[#0F172A] group-hover:text-[#0F766E]">
            {listing.title}
          </h3>

          <p className="mt-1.5 font-heading text-[15px] font-bold text-[#D97706]">
            ৳{listing.price.toLocaleString("en-BD")}
          </p>

          <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
            <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
            <span className="truncate">{listing.location}</span>
          </p>
        </div>
      ) : (
        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-medium text-slate-500">{listing.category}</p>
            {listing.seller?.verified && (
              <span className="inline-flex items-center rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-[#0F766E]">
                Verified
              </span>
            )}
          </div>

          <h3 className="mt-2 line-clamp-2 min-h-[2.75rem] font-heading text-[15px] font-semibold leading-snug text-[#0F172A] group-hover:text-[#0F766E]">
            {listing.title}
          </h3>

          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="font-heading text-lg font-bold text-[#D97706]">
              ৳{listing.price.toLocaleString("en-BD")}
            </p>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              <span className="truncate max-w-[120px]">{listing.location}</span>
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-xs text-slate-500">
              {listing.condition === "New" ? "Brand new" : "Pre-owned"}
            </span>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F766E]">
              View details
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      )}
    </Link>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[12px] border border-slate-200 bg-white shadow-sm">
      <div className="aspect-[4/3] w-full animate-pulse bg-slate-200" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="h-5 w-24 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
