"use client";

import { Users, PackageSearch, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@/components/ui/avatar";
import { safeImageSrc } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import type { CommunityMember, HomeStats } from "@/lib/action";

export type CommunityStatsBarProps = {
  /** Stats from the backend API. When null, graceful fallback values are shown. */
  stats: HomeStats | null;
  /** 3-4 recent members for the overlapping avatar stack. */
  recentMembers?: CommunityMember[];
  /** Show skeleton loading state. */
  loading?: boolean;
  /** Optional className for the outer wrapper. */
  className?: string;
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/**
 * Community stats bar.
 * - Total community count is dynamic: users + sellers + admins (total registered accounts).
 * - Shows 2-3 overlapping avatars next to the community count.
 * - Shows skeletons while stats are loading (stats === null).
 */
export function CommunityStatsBar({
  stats,
  recentMembers = [],
  loading = false,
  className,
}: CommunityStatsBarProps) {
  // Total registered accounts = Users + Sellers + Admins.
  const totalCommunity = stats?.totalCommunity ?? stats?.totalUsers ?? stats?.members ?? 0;
  const sellers = stats?.totalSellers ?? 0;
  const totalListings = stats?.totalListings ?? 0;
  const averageRating = stats?.averageRating ?? 0;
  const totalReviews = stats?.totalReviews ?? 0;
  const isLoading = loading;

  return (
    <div className={className ?? "flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600"}>
      {/* Community members + overlapping avatars */}
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-100 text-[#0F766E]">
          <Users className="h-4 w-4" />
        </span>

        {isLoading ? (
          <Skeleton className="h-4 w-36" />
        ) : (
          <span className="font-medium text-slate-700">
            {totalCommunity.toLocaleString("en-BD")}+ community members
          </span>
        )}

        {/* 3-4 overlapping user avatars */}
        {isLoading ? (
          <div className="ml-1 flex -space-x-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-7 w-7 rounded-full ring-2 ring-background" />
            ))}
          </div>
        ) : (
          recentMembers.length > 0 && (
            <AvatarGroup className="ml-1 *:data-[slot=avatar]:size-7 *:data-[slot=avatar]:ring-background">
              {recentMembers.slice(0, 4).map((member) => (
                <Avatar key={member.id} size="sm" className="size-7">
                  <AvatarImage src={safeImageSrc(member.photoURL, "") || undefined} alt={member.name} />
                  <AvatarFallback className="bg-teal-100 text-[10px] font-semibold text-[#0F766E]">
                    {getInitials(member.name)}
                  </AvatarFallback>
                </Avatar>
              ))}
            </AvatarGroup>
          )
        )}
      </div>

      {/* Live listings */}
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-amber-100 text-[#B45309]">
          <PackageSearch className="h-4 w-4" />
        </span>
        {isLoading ? (
          <Skeleton className="h-4 w-24" />
        ) : (
          <span className="font-medium text-slate-700">
            {totalListings.toLocaleString("en-BD")} live listings
          </span>
        )}
      </div>

      {/* Rating (shown when real reviews exist) */}
      {!isLoading && totalReviews > 0 && (
        <div className="flex items-center gap-1.5">
          <div className="flex text-[#F59E0B]">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${i < Math.round(averageRating) ? "fill-current" : "opacity-40"}`}
              />
            ))}
          </div>
          <span className="font-medium text-slate-700">{averageRating}/5 trusted</span>
        </div>
      )}

      {/* Verified sellers */}
      {isLoading ? (
        <Skeleton className="h-4 w-28" />
      ) : (
        <span className="font-medium text-slate-700">
          {sellers.toLocaleString("en-BD")} verified sellers
        </span>
      )}
    </div>
  );
}
