/** Categories page — public category grid via GET /categories (public routes). */

export const dynamic = "force-dynamic";
export const revalidate = 0;

import type { Metadata } from "next";
import Link from "next/link";
import {
  Smartphone,
  Sofa,
  Shirt,
  BookOpen,
  Bike,
  Lamp,
  Gamepad2,
  Camera,
  Baby,
  Armchair,
  Wrench,
  Dumbbell,
  Music,
  Package,
  ArrowRight,
  LayoutGrid,
  LucideIcon,
} from "lucide-react";
import type { PublicCategory } from "@/lib/action";
import { getPublicCategoriesAction } from "@/lib/action";

export const metadata: Metadata = {
  title: "Categories — Bechedaw.com",
  description:
    "Browse every category on Bechedaw.com — electronics, furniture, fashion, books, bikes and more, with live listing counts.",
};

/** Icon name → lucide component (matches the `icon` field on categories). */
const ICONS: Record<string, LucideIcon> = {
  Smartphone,
  Sofa,
  Shirt,
  BookOpen,
  Bike,
  Lamp,
  Gamepad2,
  Camera,
  Baby,
  Armchair,
  Wrench,
  Dumbbell,
  Music,
  Package,
};

function CategoryCard({ cat }: { cat: PublicCategory }) {
  const Icon = ICONS[cat.icon] ?? Smartphone;
  const countLabel = `${cat.listingCount} ${cat.listingCount === 1 ? "listing" : "listings"}`;

  return (
    <Link
      href={`/browse?category=${cat.id}`}
      className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-200 hover:shadow-[0_10px_24px_rgba(15,23,42,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-teal-50 text-[#0F766E] ring-1 ring-teal-100 transition-all duration-300 group-hover:bg-[#0F766E] group-hover:text-white group-hover:ring-[#0F766E]">
          <Icon className="h-6 w-6" />
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
            cat.listingCount > 0
              ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
              : "bg-slate-50 text-slate-500 ring-slate-100"
          }`}
        >
          {countLabel}
        </span>
      </div>
      <h2 className="mt-5 font-heading text-base font-semibold text-[#0F172A]">{cat.name}</h2>
      <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-6 text-slate-500">
        {cat.description || "Explore items in this category."}
      </p>
      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E]">
        Browse
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

export default async function CategoriesPage() {
  const { items: categories, error } = await getPublicCategoriesAction();
  const loadError = Boolean(error);

  return (
    <main className="bg-[#F8FAFC]">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="text-sm font-medium text-[#0F766E]">Categories</p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Browse by category
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Every category on Bechedaw.com with live listing counts — tap one to see what&apos;s available right now.
          </p>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        {loadError ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
              <Package className="h-6 w-6" />
            </div>
            <p className="mt-4 font-heading text-lg font-semibold text-[#0F172A]">Couldn&apos;t load categories</p>
            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              The server didn&apos;t respond. Please try again in a moment.
            </p>
            <Link
              href="/categories"
              className="mt-5 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115E59]"
            >
              Reload
            </Link>
          </div>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
              <LayoutGrid className="h-6 w-6" />
            </div>
            <p className="mt-4 font-heading text-lg font-semibold text-[#0F172A]">No categories yet</p>
            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Categories appear here once they are added to the marketplace.
            </p>
            <Link
              href="/browse"
              className="mt-5 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115E59]"
            >
              Browse all listings
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <CategoryCard key={cat.id} cat={cat} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
