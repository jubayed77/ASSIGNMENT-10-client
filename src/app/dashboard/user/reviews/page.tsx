"use client";

/** User reviews (role=user). Data from GET /reviews/me. */
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/action";
import { useRequireRole } from "@/lib/guards";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ReviewRow = { _id: string; rating: number; comment: string; createdAt?: string; listing?: { title?: string } };

export default function UserReviewsPage() {
  useRequireRole(["user"]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: ReviewRow[] }>("/reviews/me");
      setReviews(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount data load.
  useEffect(() => { void load(); }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading reviews...</p>;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <Card className="rounded-[12px] border-slate-200 shadow-sm">
      <CardHeader><CardTitle className="text-base">My Reviews</CardTitle></CardHeader>
      <CardContent>
        {reviews.length === 0 ? (
          <EmptyState title="No reviews yet" description="You can review a listing after your order is delivered." />
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r._id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-[#0F172A]">{r.listing?.title || "Listing"}</p>
                  <span className="text-sm text-amber-600">{"★".repeat(r.rating)}{"☆".repeat(Math.max(0, 5 - r.rating))}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
