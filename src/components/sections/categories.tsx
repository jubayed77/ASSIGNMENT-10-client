"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Smartphone, Sofa, Shirt, BookOpen, Bike, Lamp, ArrowRight, LucideIcon } from "lucide-react";
import { Category } from "@/lib/types";

const ICONS: Record<string, LucideIcon> = { Smartphone, Sofa, Shirt, BookOpen, Bike, Lamp };

export function Categories({ categories }: { categories: Category[] }) {
  return (
    <section id="categories" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
              Browse by category
            </span>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
              Popular categories
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
              Find what you need — from electronics to home essentials.
            </p>
          </div>
          <Link href="/browse" className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F766E] hover:text-[#115E59]">
            Browse all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat, index) => {
            const Icon = ICONS[cat.icon] ?? Smartphone;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.3, delay: index * 0.04 }}
              >
                <Link
                  href={`/browse?category=${cat.id}`}
                  className="group flex h-full flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-200 hover:bg-white hover:shadow-[0_10px_24px_rgba(15,23,42,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                >
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-[#0F766E] shadow-sm ring-1 ring-slate-100 transition-all duration-300 group-hover:bg-[#0F766E] group-hover:text-white group-hover:shadow-md">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="block font-heading text-sm font-semibold text-[#0F172A]">{cat.name}</span>
                    <span className="mt-1 block text-xs text-slate-500">Explore items</span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
