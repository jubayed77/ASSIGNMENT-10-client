"use client";

/**
 * wishlist-context.tsx — per-user wishlist state shared across the whole app.
 *
 * - Loads the logged-in user's saved listings from GET /users/me/wishlist (Bearer JWT),
 *   so the red heart appears everywhere for the user who saved an item — and only that user.
 * - Clears immediately on logout/user switch, so another user always starts unfilled and can
 *   save listings themselves.
 * - toggleWishlist() optimistically adds/removes via POST/DELETE /users/me/wishlist/:listingId
 *   with rollback on failure; removing from the dashboard wishlist page drops the card instantly.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} from "@/lib/action";
import { getToken } from "@/lib/api";
import type { Listing } from "@/lib/types";

type WishlistContextValue = {
  /** Full saved listings (used by the dashboard wishlist grid). */
  wishlistItems: Listing[];
  /** Fast id lookup for every heart icon (cards, listing details, buy box). */
  isWishlisted: (listingId: string) => boolean;
  /** True while a save/remove request for this listing is in flight. */
  isPending: (listingId: string) => boolean;
  isLoading: boolean;
  error: string | null;
  toggleWishlist: (listingId: string, listing?: Listing) => Promise<void>;
  refreshWishlist: () => Promise<void>;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [items, setItems] = useState<Listing[]>([]);
  const [ids, setIds] = useState<Set<string>>(() => new Set());
  const [pendingIds, setPendingIds] = useState<Set<string>>(() => new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Request generation guards against stale responses after logout/user switch.
  const requestRef = useRef(0);
  const pendingRef = useRef<Set<string>>(new Set());

  const refreshWishlist = useCallback(async () => {
    if (!getToken()) {
      setItems([]);
      setIds(new Set());
      setError(null);
      setIsLoading(false);
      return;
    }
    const requestId = ++requestRef.current;
    setIsLoading(true);
    setError(null);
    try {
      const list = await getWishlist();
      if (requestId !== requestRef.current) return;
      setItems(list);
      setIds(new Set(list.map((l) => l.id)));
    } catch (e) {
      if (requestId !== requestRef.current) return;
      setError(e instanceof Error ? e.message : "Failed to load wishlist");
    } finally {
      if (requestId === requestRef.current) setIsLoading(false);
    }
  }, []);

  const resetWishlist = useCallback(() => {
    setItems([]);
    setIds(new Set());
    setPendingIds(new Set());
    setError(null);
    setIsLoading(false);
  }, []);

  // Load the wishlist for the current user; reset it when the session changes or ends.
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !user?.id) {
      requestRef.current += 1;
      pendingRef.current = new Set();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset shared wishlist when the logged-in user changes/logs out.
      resetWishlist();
      return;
    }

    void refreshWishlist();
  }, [authLoading, isAuthenticated, user?.id, refreshWishlist, resetWishlist]);

  const toggleWishlist = useCallback(
    async (listingId: string, listing?: Listing) => {
      const nextPath =
        typeof window !== "undefined"
          ? `${window.location.pathname}${window.location.search}`
          : "/";

      if (!isAuthenticated || !user?.id || !getToken()) {
        toast.error("Please log in to save items");
        router.push(`/login?next=${encodeURIComponent(nextPath)}`);
        return;
      }
      if (!listingId || pendingRef.current.has(listingId)) return;

      const wasWishlisted = ids.has(listingId);
      const next = !wasWishlisted;
      const removedItem = next ? undefined : items.find((it) => it.id === listingId);
      const generation = requestRef.current;

      pendingRef.current.add(listingId);
      setPendingIds(new Set(pendingRef.current));

      // Optimistic update: red heart everywhere, and remove/add the item in the wishlist grid.
      setIds((prev) => {
        const nextIds = new Set(prev);
        if (next) nextIds.add(listingId);
        else nextIds.delete(listingId);
        return nextIds;
      });
      if (next) {
        if (listing) {
          setItems((prev) =>
            prev.some((it) => it.id === listing.id) ? prev : [listing, ...prev]
          );
        }
      } else {
        setItems((prev) => prev.filter((it) => it.id !== listingId));
      }

      try {
        if (next) await addToWishlist(listingId);
        else await removeFromWishlist(listingId);
        if (generation !== requestRef.current) return;
        toast.success(next ? "Saved to wishlist" : "Removed from wishlist");

        // Fallback: if the caller didn't pass the full listing, sync the saved items list.
        if (next && !listing) {
          try {
            const list = await getWishlist();
            if (generation !== requestRef.current) return;
            setItems(list);
            setIds(new Set(list.map((l) => l.id)));
          } catch {
            /* non-critical; ids already updated optimistically */
          }
        }
      } catch (e) {
        if (generation !== requestRef.current) return;
        // Roll back the optimistic update.
        setIds((prev) => {
          const rolledBack = new Set(prev);
          if (next) rolledBack.delete(listingId);
          else rolledBack.add(listingId);
          return rolledBack;
        });
        if (next) {
          if (listing) setItems((prev) => prev.filter((it) => it.id !== listingId));
        } else if (removedItem) {
          setItems((prev) =>
            prev.some((it) => it.id === removedItem.id) ? prev : [removedItem, ...prev]
          );
        }
        toast.error(e instanceof Error ? e.message : "Could not update wishlist");
      } finally {
        pendingRef.current.delete(listingId);
        setPendingIds(new Set(pendingRef.current));
      }
    },
    [ids, items, isAuthenticated, user?.id, router]
  );

  const isWishlisted = useCallback(
    (listingId: string) => ids.has(listingId),
    [ids]
  );
  const isPending = useCallback(
    (listingId: string) => pendingIds.has(listingId),
    [pendingIds]
  );

  const value = useMemo<WishlistContextValue>(
    () => ({
      wishlistItems: items,
      isWishlisted,
      isPending,
      isLoading,
      error,
      toggleWishlist,
      refreshWishlist,
    }),
    [items, isWishlisted, isPending, isLoading, error, toggleWishlist, refreshWishlist]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
