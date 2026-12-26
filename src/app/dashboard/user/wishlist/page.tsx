"use client";

/** User wishlist (role=user). Data from GET /users/me/wishlist. */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch, normalizeListing } from "@/lib/api";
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
      const res = await apiFetch<{ data: any[] }>("/users/me/wishlist");
      const list = Array.isArray(res.data) ? res.data.map((x) => normalizeListing(x)) : [];
      setItems(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load wishlist");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading wishlist...</p>;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <div>
      <h2 className="mb-4 font-heading text-lg font-semibold text-[#0F172A]">Wishlist</h2>
      {items.length === 0 ? (
        <EmptyState title="Your wishlist is empty" description="Save listings you like and they will appear here." />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((l) => <ListingCard key={l.id} listing={l} />)}
        </div>
      )}
    </div>
  );
}
