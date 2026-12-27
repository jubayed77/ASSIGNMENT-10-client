"use client";

/**
 * User wishlist (role=user) — compact marketplace-style grid.
 * Reads the shared per-user wishlist (GET/POST/DELETE /users/me/wishlist, Bearer JWT),
 * so clicking a red heart here removes the item from the wishlist immediately.
 */
import { useWishlist } from "@/lib/wishlist-context";
import { useRequireRole } from "@/lib/guards";
import { ListingCard } from "@/components/listing-card";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";

export default function WishlistPage() {
  useRequireRole(["user"]);
  const {
    wishlistItems: items,
    isLoading: loading,
    error,
    refreshWishlist,
  } = useWishlist();

  if (loading) return <p className="text-sm text-slate-500">Loading wishlist...</p>;
  if (error) return <ErrorState message={error} onRetry={() => void refreshWishlist()} />;

  return (
    <div>
      <h2 className="mb-4 font-heading text-lg font-semibold text-[#0F172A]">Wishlist</h2>
      {items.length === 0 ? (
        <EmptyState title="Your wishlist is empty" description="Save listings you like and they will appear here." />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {/* Hearts are filled red via the shared per-user wishlist; clicking one removes the item. */}
          {items.map((l) => <ListingCard key={l.id} listing={l} compact />)}
        </div>
      )}
    </div>
  );
}
