"use client";

/** User wishlist (role=user) — compact marketplace-style grid. Data from GET /users/me/wishlist (Bearer JWT) via action. */
import { useEffect, useState } from "react";
import { getMyWishlistListingsAction } from "@/lib/action";
import { useRequireRole } from "@/lib/guards";
import { Listing } from "@/lib/types";
import { ListingCard } from "@/components/listing-card";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";

export default function WishlistPage() {
  useRequireRole(["user"]);
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getMyWishlistListingsAction();
      setItems(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load wishlist");
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount data load.
  useEffect(() => { void load(); }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading wishlist...</p>;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <div>
      <h2 className="mb-4 font-heading text-lg font-semibold text-[#0F172A]">Wishlist</h2>
      {items.length === 0 ? (
        <EmptyState title="Your wishlist is empty" description="Save listings you like and they will appear here." />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {/* Every item here is already saved — show the filled red heart on all wishlist cards. */}
          {items.map((l) => <ListingCard key={l.id} listing={l} compact initialWishlisted />)}
        </div>
      )}
    </div>
  );
}
