/**
 * ReviewList
 * Seller review summary + distribution bars + review list with "Load more".
 * Reviews are for the seller (not the listing).
 */
"use client";

import { useMemo, useState } from "react";
import { Star, MessageSquareText } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { safeImageSrc } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Review } from "@/lib/types";

type Props = {
  reviews: Review[];
  average: number;
  total?: number;
  className?: string;
};

function StarRow({ value, size = "md" }: { value: number; size?: "sm" | "md" }) {
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  return (
    <div className="flex items-center gap-0.5" aria-label={`Rating ${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = value >= n - 0.25;
        const half = !filled && value >= n - 0.75;
        return (
          <Star
            key={n}
            className={cn(
              iconClass,
              filled ? "fill-[#F59E0B] text-[#F59E0B]" : half ? "fill-[#FDE68A] text-[#F59E0B]" : "fill-slate-200 text-slate-200"
            )}
          />
        );
      })}
    </div>
  );
}

function formatDate(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function ReviewList({ reviews, average, total, className }: Props) {
  const [visible, setVisible] = useState(5);
  const count = total ?? reviews.length;

  const distribution = useMemo(() => {
    const buckets: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of reviews) {
      const k = Math.round(Math.max(1, Math.min(5, r.rating)));
      buckets[k] = (buckets[k] ?? 0) + 1;
    }
    const max = Math.max(1, ...Object.values(buckets));
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: buckets[star] ?? 0,
      pct: ((buckets[star] ?? 0) / max) * 100,
    }));
  }, [reviews]);

  const shown = reviews.slice(0, visible);
  const canLoadMore = visible < reviews.length;

  return (
    <Card className={cn("rounded-[12px] border-slate-200 bg-white shadow-sm", className)}>
      <CardHeader className="pb-4">
        <CardTitle className="font-heading text-xl font-semibold text-[#0F172A]">
          Seller Reviews ({count})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {count === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-white text-slate-400 shadow-sm">
              <MessageSquareText className="h-6 w-6" />
            </div>
            <p className="mt-3 font-heading text-base font-semibold text-[#0F172A]">No reviews yet for this seller.</p>
            <p className="mt-1 text-sm text-slate-500">Be the first to buy and share your experience.</p>
          </div>
        ) : (
          <>
            {/* Summary */}
            <div className="grid gap-6 rounded-[12px] bg-slate-50/70 p-4 sm:grid-cols-[auto_1fr] sm:items-center sm:p-5">
              <div className="flex flex-col items-start sm:items-center sm:pr-6">
                <p className="font-heading text-4xl font-bold text-[#0F172A]">{average.toFixed(1)}</p>
                <div className="mt-2">
                  <StarRow value={average} />
                </div>
                <p className="mt-2 text-sm text-slate-500">Based on {count} review{count === 1 ? "" : "s"}</p>
              </div>
              <div className="space-y-2">
                {distribution.map((row) => (
                  <div key={row.star} className="flex items-center gap-3 text-sm">
                    <span className="w-8 shrink-0 text-slate-600">{row.star}★</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-[#F59E0B] transition-all"
                        style={{ width: `${row.pct}%` }}
                        aria-hidden="true"
                      />
                    </div>
                    <span className="w-6 shrink-0 text-right text-xs text-slate-500">{row.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* List */}
            <ul className="space-y-4">
              {shown.map((review) => {
                const initials = review.reviewerName
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase())
                  .join("") || "B";
                return (
                  <li key={review.id} className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={safeImageSrc(review.reviewerAvatar, "") || undefined} alt={review.reviewerName} />
                        <AvatarFallback className="bg-slate-100 text-xs font-semibold text-slate-600">{initials}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#0F172A]">{review.reviewerName}</p>
                          <span className="text-xs text-slate-500">{formatDate(review.createdAt)}</span>
                        </div>
                        <div className="mt-1">
                          <StarRow value={review.rating} size="sm" />
                        </div>
                        {review.comment && (
                          <p className="mt-2 text-sm leading-relaxed text-slate-600 whitespace-pre-line">{review.comment}</p>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {canLoadMore && (
              <div className="flex justify-center pt-2">
                <Button
                  variant="outline"
                  className="border-slate-300"
                  onClick={() => setVisible((v) => v + 5)}
                >
                  Load more reviews
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
