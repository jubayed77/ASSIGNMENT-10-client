import { Hero } from "@/components/sections/hero";
import { Community } from "@/components/sections/community";
import { FeaturedListings } from "@/components/sections/featured-listings";
import { Categories } from "@/components/sections/categories";
import { CtaBand } from "@/components/sections/cta-band";
import { fetchCategories, fetchHomeSummary } from "@/lib/api";

/**
 * Home page — all dynamic data (hero stats, featured listings, categories)
 * is fetched from the backend API. No hardcoded products/stats.
 */
export default async function HomePage() {
  const [homeResult, categoriesResult] = await Promise.allSettled([
    fetchHomeSummary(),
    fetchCategories(),
  ]);

  const home = homeResult.status === "fulfilled" ? homeResult.value : null;
  const categories = categoriesResult.status === "fulfilled" ? categoriesResult.value : [];
  const listings = home?.featuredListings ?? [];

  return (
    <main>
      <Hero listings={listings} stats={home?.stats ?? null} recentMembers={home?.recentMembers ?? []} />
      <Community stats={home?.stats ?? null} listings={listings} />
      <FeaturedListings listings={listings.slice(0, 8)} />
      <Categories categories={categories} />
      <CtaBand />
    </main>
  );
}
