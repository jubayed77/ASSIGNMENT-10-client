export const dynamic = "force-dynamic";
export const revalidate = 0;

import { Hero } from "@/components/sections/hero";
import { FeaturedListings } from "@/components/sections/featured-listings";
import { Categories } from "@/components/sections/categories";
import { CtaBand } from "@/components/sections/cta-band";
import { getHomePageDataAction } from "@/lib/action";

/**
 * Home page (Server Component).
 * Data flow: UI -> Server Action -> Backend API -> MongoDB.
 */
export default async function HomePage() {
  const { home, categories, community } = await getHomePageDataAction();
  const listings = home?.featuredListings ?? [];

  // Prefer dedicated community stats endpoint; fall back to home summary stats.
  const heroStats = community
    ? {
        totalListings: community.liveListings,
        totalSellers: community.verifiedSellers,
        totalAdmins: community.totalAdmins,
        totalUsers: community.totalUsers,
        totalCommunity: community.totalCommunityMembers,
        totalOrders: home?.stats?.totalOrders ?? 0,
        members: home?.stats?.members ?? community.totalCommunityMembers,
        averageRating: home?.stats?.averageRating ?? 0,
        totalReviews: home?.stats?.totalReviews ?? 0,
      }
    : home?.stats ?? null;

  const recentMembers = community?.recentAvatars ?? home?.recentMembers ?? [];

  return (
    <main>
      <Hero listings={listings} stats={heroStats} recentMembers={recentMembers} />
      <FeaturedListings listings={listings.slice(0, 8)} />
      <Categories categories={categories} />
      <CtaBand />
    </main>
  );
}
