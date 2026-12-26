import { Hero } from "@/components/sections/hero";
import { FeaturedListings } from "@/components/sections/featured-listings";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Categories } from "@/components/sections/categories";
import { WhyChoose } from "@/components/sections/why-choose";
import { CtaBand } from "@/components/sections/cta-band";
import { fetchCategories, fetchListings } from "@/lib/api";

export default async function HomePage() {
  const [listingsResult, categoriesResult] = await Promise.allSettled([
    fetchListings({ limit: 8, sort: "newest" }),
    fetchCategories(),
  ]);

  const listings = listingsResult.status === "fulfilled" ? listingsResult.value.items : [];
  const categories = categoriesResult.status === "fulfilled" ? categoriesResult.value : [];

  return (
    <main>
      <Hero />
      <FeaturedListings listings={listings.slice(0, 8)} />
      <HowItWorks />
      <Categories categories={categories} />
      <WhyChoose />
      <CtaBand />
    </main>
  );
}
