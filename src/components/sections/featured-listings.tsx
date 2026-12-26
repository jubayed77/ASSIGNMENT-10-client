"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, PackageSearch } from "lucide-react";
import { ListingCard, ListingCardSkeleton } from "@/components/listing-card";
import { Button } from "@/components/ui/button";
import { Listing } from "@/lib/types";

export function FeaturedListings({ listings, loading = false }: { listings: Listing[]; loading?: boolean }) {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
              Fresh picks
            </span>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
              Featured listings
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              Quality pre-owned items from verified sellers across Bangladesh — handpicked and ready for a new home.
            </p>
          </div>
          <Button variant="outline" asChild className="w-fit rounded-xl border-slate-300">
            <Link href="/browse">
              View all listings
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-16 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-slate-400 shadow-sm">
              <PackageSearch className="h-7 w-7" />
            </div>
            <p className="font-heading text-lg font-semibold text-[#0F172A]">No listings yet</p>
            <p className="max-w-sm text-sm leading-6 text-slate-500">
              Check back soon, or be the first to list something in your area.
            </p>
            <Button asChild className="mt-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59]">
              <Link href="/register">Start selling</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((listing, index) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
                className="h-full"
              >
                <ListingCard listing={listing} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
