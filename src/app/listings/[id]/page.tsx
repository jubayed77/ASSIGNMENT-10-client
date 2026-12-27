/**
 * Listing Details Page (/listings/[id])
 * Shows a full listing view: gallery, details, seller info, reviews, and a sticky buy box.
 * Handles loading, 404, unavailable states, wishlist toggling, and the Buy Now checkout flow.
 */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Eye,
  MapPin,
  Tag,
  BadgeCheck,
  AlertCircle,
  SearchX,
  Heart,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/lib/auth-context";
import {
  addToWishlist,
  fetchCategoryById,
  fetchListingById,
  fetchSellerPublic,
  fetchSellerReviews,
  fetchWishlist,
  removeFromWishlist,
  safeImageSrc,
} from "@/lib/action";
import type { ListingDetail, Review } from "@/lib/types";
import { cn } from "@/lib/utils";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { ImageGallery } from "@/components/listings/ImageGallery";
import { ConditionBadge } from "@/components/listings/ConditionBadge";
import { PriceTag } from "@/components/listings/PriceTag";
import { SellerCard, type SellerCardData } from "@/components/listings/SellerCard";
import { ReviewList } from "@/components/listings/ReviewList";
import { BuyBox } from "@/components/listings/BuyBox";
import { CheckoutModal } from "@/components/listings/CheckoutModal";
import { SafetyTips } from "@/components/listings/SafetyTips";

function formatDate(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function shortId(id: string) {
  if (!id) return "—";
  return id.length > 10 ? `${id.slice(0, 8)}…${id.slice(-4)}` : id;
}

function ListingDetailsSkeleton() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-5">
        <Skeleton className="h-5 w-32" />
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <div className="space-y-6">
          <Skeleton className="aspect-[4/3] w-full rounded-[12px]" />
          <div className="flex gap-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-20 w-24 rounded-[10px]" />
            ))}
          </div>
          <div className="space-y-3">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-10 w-40" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <Skeleton className="h-52 w-full rounded-[12px]" />
          <Skeleton className="h-72 w-full rounded-[12px]" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-[420px] w-full rounded-[12px]" />
          <Skeleton className="h-44 w-full rounded-[12px]" />
        </div>
      </div>
    </main>
  );
}

function NotFoundState({ message, detail }: { message: string; detail: string }) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-4 py-16 sm:px-6">
      <div className="w-full rounded-[16px] border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-slate-100 text-slate-500">
          <SearchX className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-heading text-2xl font-bold text-[#0F172A] sm:text-3xl">{message}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">{detail}</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button asChild className="bg-[#0F766E] hover:bg-[#115E59]">
            <Link href="/browse">Browse listings</Link>
          </Button>
          <Button asChild variant="outline" className="border-slate-300">
            <Link href="/">Go home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

export default function ListingDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  const id = typeof params?.id === "string" ? params.id : Array.isArray(params?.id) ? params.id[0] : "";

  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [categoryName, setCategoryName] = useState<string>("");
  const [sellerProfile, setSellerProfile] = useState<SellerCardData | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewAverage, setReviewAverage] = useState(0);
  const [reviewTotal, setReviewTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setNotFound(false);
    setLoadError(null);
    try {
      const data = await fetchListingById(id);
      setListing(data);
      setCategoryName(data.categoryName || "Uncategorized");

      // Fire secondary requests in parallel (non-blocking for the main view).
      void (async () => {
        const [cat, seller, reviewRes] = await Promise.all([
          data.categoryId && (!data.categoryName || data.categoryName === "Uncategorized")
            ? fetchCategoryById(data.categoryId)
            : Promise.resolve(null),
          data.sellerId ? fetchSellerPublic(data.sellerId) : Promise.resolve(null),
          data.sellerId ? fetchSellerReviews(data.sellerId, { limit: 50 }) : Promise.resolve({ items: [], total: 0, average: 0 }),
        ]);

        if (cat?.name) setCategoryName(cat.name);

        // Prefer embedded seller info from listing, enrich with public profile.
        const base: SellerCardData | null = data.seller
          ? {
              id: data.sellerId || data.seller.id,
              name: data.seller.name,
              avatarUrl: data.seller.avatarUrl,
              businessName: data.seller.businessName,
              businessDescription: data.seller.businessDescription,
              verified: data.seller.verified,
              memberSince: data.seller.memberSince,
            }
          : data.sellerId
            ? { id: data.sellerId, name: "Seller" }
            : null;

        const merged: SellerCardData | null = base
          ? {
              id: base.id,
              name: seller?.name || base.name,
              avatarUrl: seller?.avatarUrl || base.avatarUrl,
              businessName: seller?.businessName || base.businessName,
              businessDescription: seller?.businessDescription || base.businessDescription,
              verified: seller?.verified ?? base.verified,
              memberSince: seller?.memberSince || base.memberSince,
            }
          : seller
            ? {
                id: seller.id,
                name: seller.name,
                avatarUrl: seller.avatarUrl,
                businessName: seller.businessName,
                businessDescription: seller.businessDescription,
                verified: seller.verified,
                memberSince: seller.memberSince,
              }
            : null;

        setSellerProfile(merged);
        setReviews(reviewRes.items);
        setReviewAverage(reviewRes.average);
        setReviewTotal(reviewRes.total);
      })();
    } catch (err) {
      const status = (err as Error & { status?: number }).status;
      if (status === 404) {
        setNotFound(true);
      } else {
        setLoadError(err instanceof Error ? err.message : "Failed to load listing.");
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch intentionally triggers loading state on mount/id change.
    void load();
  }, [load]);

  // Wishlist state (only when logged in). Uses GET /users/me/wishlist (Bearer JWT).
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!isAuthenticated || !id || !user?.id) {
        if (mounted) setIsWishlisted(false);
        return;
      }
      try {
        const ids = await fetchWishlist();
        if (mounted) setIsWishlisted(ids.includes(id));
      } catch {
        // Non-critical; leave as false.
      }
    })();
    return () => { mounted = false; };
  }, [isAuthenticated, id, user?.id]);

  const isOwner = Boolean(user && listing && (user.id === listing.sellerId || user.id === listing.seller?.id));
  const isAdmin = user?.role === "admin";
  const isUnavailable = Boolean(listing && listing.status !== "approved" && !isOwner && !isAdmin);

  const handleToggleWishlist = async () => {
    if (!listing) return;
    if (!isAuthenticated || !user?.id) {
      toast.error("Please log in to save items");
      router.push(`/login?next=${encodeURIComponent(`/listings/${listing.id}`)}`);
      return;
    }
    if (wishlistLoading) return;
    const next = !isWishlisted;
    setIsWishlisted(next);
    setWishlistLoading(true);
    try {
      if (next) await addToWishlist(listing.id);
      else await removeFromWishlist(listing.id);
      toast.success(next ? "Saved to wishlist" : "Removed from wishlist");
    } catch (e) {
      setIsWishlisted(!next);
      toast.error(e instanceof Error ? e.message : "Could not update wishlist");
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleBuyNow = () => {
    if (!listing) return;
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(`/listings/${listing.id}`)}`);
      return;
    }
    if (listing.status !== "approved" || isOwner) return;
    setCheckoutOpen(true);
  };

  const handleAskAi = () => {
    if (!listing) return;
    window.dispatchEvent(
      new CustomEvent("bechedaw:ai-prefill", {
        detail: { message: `Tell me about "${listing.title}" listed on Bechedaw for ৳${listing.price.toLocaleString("en-BD")} in ${listing.location}.` },
      })
    );
  };

  const description = listing?.description?.trim() || "No description provided.";
  const isLongDescription = description.length > 300;
  const shownDescription = !isLongDescription || descExpanded ? description : `${description.slice(0, 300).trimEnd()}…`;

  const sellerCardData: SellerCardData | null = useMemo(() => {
    if (sellerProfile) return sellerProfile;
    if (listing?.seller) {
      return {
        id: listing.sellerId || listing.seller.id,
        name: listing.seller.name,
        avatarUrl: listing.seller.avatarUrl,
        businessName: listing.seller.businessName,
        businessDescription: listing.seller.businessDescription,
        verified: listing.seller.verified,
        memberSince: listing.seller.memberSince,
      };
    }
    if (listing?.sellerId) return { id: listing.sellerId, name: "Unknown seller" };
    return null;
  }, [listing, sellerProfile]);

  if (loading) return <ListingDetailsSkeleton />;

  if (notFound) {
    return (
      <NotFoundState
        message="Listing not found"
        detail="This listing may have been removed or the link is incorrect. Browse other listings to find something you’ll love."
      />
    );
  }

  if (loadError || !listing) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-4 py-16 sm:px-6">
        <div className="w-full rounded-[16px] border border-rose-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-600">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-bold text-[#0F172A]">Couldn’t load this listing</h1>
          <p className="mt-2 text-sm text-slate-600">{loadError || "Something went wrong. Please try again."}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button onClick={() => void load()} className="bg-[#0F766E] hover:bg-[#115E59]">Try again</Button>
            <Button asChild variant="outline" className="border-slate-300">
              <Link href="/browse">Browse listings</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  if (isUnavailable) {
    return (
      <NotFoundState
        message="This listing is not available"
        detail="The listing you’re trying to view is pending review, unavailable, or has been removed. Check out other items on Bechedaw."
      />
    );
  }

  const displayCategory = categoryName || listing.categoryName || "Uncategorized";

  return (
    <main className="bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Breadcrumb / back */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <Link
            href="/browse"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to browse
          </Link>
          <nav aria-label="Breadcrumb" className="hidden text-xs text-slate-500 sm:block">
            <ol className="flex items-center gap-1.5">
              <li><Link href="/" className="hover:text-[#0F766E]">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/browse" className="hover:text-[#0F766E]">Browse</Link></li>
              <li aria-hidden="true">/</li>
              <li className="max-w-[220px] truncate text-slate-700">{listing.title}</li>
            </ol>
          </nav>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          {/* Left column */}
          <div className="space-y-6">
            <ImageGallery
              images={listing.images}
              title={listing.title}
              condition={listing.condition}
              featured={listing.featured}
              status={listing.status}
              isWishlisted={isWishlisted}
              wishlistLoading={wishlistLoading}
              onToggleWishlist={() => void handleToggleWishlist()}
            />

            {/* Title + badges */}
            <section aria-labelledby="listing-title" className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={listing.categoryId ? `/categories/${listing.categoryId}` : `/browse?category=${encodeURIComponent(displayCategory)}`}
                  className="inline-flex items-center rounded-full border border-[#0F766E]/25 bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-[#0F766E] hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                >
                  {displayCategory}
                </Link>
                <ConditionBadge condition={listing.condition} />
                {(sellerCardData?.verified || listing.seller?.verified) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verified Seller
                  </span>
                )}
                {listing.featured && (
                  <span className="inline-flex items-center rounded-full bg-[#F59E0B]/15 px-2.5 py-1 text-[11px] font-semibold text-[#B45309]">
                    Featured
                  </span>
                )}
                {listing.status === "sold" && (
                  <Badge variant="destructive" className="rounded-full bg-rose-100 text-rose-700 hover:bg-rose-100">
                    Sold
                  </Badge>
                )}
              </div>

              <div>
                <h1 id="listing-title" className="font-heading text-2xl font-bold leading-tight text-[#0F172A] sm:text-3xl">
                  {listing.title}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    Posted on {formatDate(listing.createdAt)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="h-4 w-4 text-slate-400" />
                    {listing.views.toLocaleString("en-BD")} view{listing.views === 1 ? "" : "s"}
                  </span>
                </div>
              </div>

              {/* Price + meta row */}
              <div className="flex flex-wrap items-end justify-between gap-4 rounded-[12px] border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Price</p>
                  <div className="mt-1">
                    <PriceTag price={listing.price} size="xl" />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5">
                    <MapPin className="h-4 w-4 text-[#0F766E]" />
                    {listing.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5">
                    <Tag className="h-4 w-4 text-[#0F766E]" />
                    {displayCategory}
                  </span>
                </div>
              </div>
            </section>

            {/* Description */}
            <section aria-labelledby="description-heading" className="rounded-[12px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 id="description-heading" className="font-heading text-xl font-semibold text-[#0F172A]">Description</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">{shownDescription}</p>
              {isLongDescription && (
                <button
                  type="button"
                  onClick={() => setDescExpanded((v) => !v)}
                  className="mt-3 text-sm font-semibold text-[#0F766E] hover:text-[#115E59] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-sm"
                >
                  {descExpanded ? "Show less" : "Show more"}
                </button>
              )}

              <div className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="text-sm font-semibold text-[#0F172A]">Key details</h3>
                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                  {[
                    { label: "Condition", value: listing.condition },
                    { label: "Category", value: displayCategory },
                    { label: "Location", value: listing.location },
                    { label: "Posted date", value: formatDate(listing.createdAt) },
                    { label: "Views", value: listing.views.toLocaleString("en-BD") },
                    { label: "Listing ID", value: shortId(listing.id) },
                  ].map((row) => (
                    <div key={row.label} className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-2 text-sm last:border-b-0 sm:last:border-b">
                      <dt className="text-slate-500">{row.label}</dt>
                      <dd className="font-medium text-[#0F172A] text-right">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>

            {/* Seller card (full) */}
            <SellerCard
              seller={sellerCardData}
              ratingAverage={reviewAverage}
              ratingCount={reviewTotal}
            />

            {/* Reviews */}
            <ReviewList reviews={reviews} average={reviewAverage} total={reviewTotal} />
          </div>

          {/* Right column (sticky buy box on desktop) */}
          <div className="space-y-4 lg:self-start lg:sticky lg:top-24">
            <BuyBox
              price={listing.price}
              condition={listing.condition}
              location={listing.location}
              categoryName={displayCategory}
              status={listing.status}
              isWishlisted={isWishlisted}
              wishlistLoading={wishlistLoading}
              isAuthenticated={isAuthenticated}
              isOwner={isOwner}
              onBuyNow={handleBuyNow}
              onToggleWishlist={() => void handleToggleWishlist()}
              onAskAi={handleAskAi}
            />

            {/* Seller mini-card */}
            <Card className="rounded-[12px] border-slate-200 bg-white shadow-sm">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <Avatar className="h-11 w-11 ring-1 ring-slate-100">
                    <AvatarImage src={safeImageSrc(sellerCardData?.avatarUrl, "") || undefined} alt={sellerCardData?.businessName || sellerCardData?.name || "Unknown seller"} />
                    <AvatarFallback className="bg-teal-50 text-sm font-semibold text-[#0F766E]">
                      {(sellerCardData?.businessName || sellerCardData?.name || "S")
                        .split(" ")
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((p) => p[0]?.toUpperCase())
                        .join("") || "S"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Sold by</p>
                    <div className="mt-1 flex items-center gap-2">
                      <p className="truncate font-heading text-base font-semibold text-[#0F172A]">
                        {sellerCardData?.businessName || sellerCardData?.name || "Unknown seller"}
                      </p>
                      {sellerCardData?.verified && (
                        <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-label="Verified seller" />
                      )}
                    </div>
                    {reviewTotal > 0 ? (
                      <p className="mt-1 text-xs text-slate-500">
                        <span className="font-medium text-[#0F172A]">{reviewAverage.toFixed(1)}</span> ★ · {reviewTotal} review{reviewTotal === 1 ? "" : "s"}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-slate-500">No reviews yet</p>
                    )}
                  </div>
                  {sellerCardData?.id && (
                    <Button asChild variant="outline" size="sm" className="shrink-0 border-slate-300">
                      <Link href={`/listings?sellerId=${encodeURIComponent(sellerCardData.id)}`}>View seller</Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            <SafetyTips />
          </div>
        </div>
      </div>

      {/* Mobile sticky buy bar */}
      {listing.status === "approved" && !isOwner && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur supports-[backdrop-filter]:bg-white/85 lg:hidden">
          <div className="mx-auto flex max-w-7xl items-center gap-3">
            <button
              type="button"
              onClick={() => void handleToggleWishlist()}
              disabled={wishlistLoading}
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={isWishlisted}
              className={cn(
                "grid h-12 w-12 shrink-0 place-items-center rounded-[10px] border border-slate-300 bg-white text-slate-600 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]",
                isWishlisted && "text-[#FB7185]"
              )}
            >
              <Heart className={cn("h-5 w-5", isWishlisted && "fill-[#FB7185]")} />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Price</p>
              <p className="truncate font-heading text-lg font-bold text-[#D97706]">৳{listing.price.toLocaleString("en-BD")}</p>
            </div>
            <Button
              onClick={handleBuyNow}
              className="h-12 rounded-[10px] bg-[#0F766E] px-6 font-semibold text-white hover:bg-[#115E59]"
            >
              Buy Now
            </Button>
          </div>
        </div>
      )}

      {/* Spacer so mobile fixed bar doesn't cover content */}
      {listing.status === "approved" && !isOwner && <div className="h-24 lg:hidden" aria-hidden="true" />}

      <CheckoutModal
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        listing={{
          id: listing.id,
          title: listing.title,
          price: listing.price,
          imageUrl: safeImageSrc(listing.images[0]),
        }}
      />
    </main>
  );
}
