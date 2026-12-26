"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Users, ShieldCheck, BadgeCheck, ArrowRight, PackageSearch } from "lucide-react";
import type { HomeStats } from "@/lib/api";
import type { Listing } from "@/lib/types";

type CommunityProps = {
  stats: HomeStats | null;
  listings: Listing[];
};

export function Community({ stats, listings }: CommunityProps) {
  // Total registered accounts = users + sellers + admins.
  const totalCommunity = stats?.totalCommunity ?? stats?.totalUsers ?? stats?.members ?? 0;
  const admins = stats?.totalAdmins ?? 0;
  const sellers = stats?.totalSellers ?? 0;

  // Pick 5 real listing images for the community gallery.
  const gallery = listings.filter((l) => l.imageUrl).slice(0, 5);

  const statCards = [
    {
      icon: Users,
      label: "Total Users",
      value: totalCommunity,
      note: "Users + sellers + admins",
      color: "bg-teal-50 text-[#0F766E] ring-teal-100",
      valueColor: "text-[#0F766E]",
    },
    {
      icon: ShieldCheck,
      label: "Admins",
      value: admins,
      note: "Keeping the marketplace safe",
      color: "bg-amber-50 text-amber-700 ring-amber-100",
      valueColor: "text-amber-700",
    },
    {
      icon: BadgeCheck,
      label: "Sellers",
      value: sellers,
      note: "Verified & active sellers",
      color: "bg-emerald-50 text-emerald-700 ring-emerald-100",
      valueColor: "text-emerald-700",
    },
  ];

  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#0F766E] ring-1 ring-teal-200">
              Our community
            </span>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
              A growing community you can trust
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              Real people, real trades. See the community behind Bechedaw — our users, admins, and verified sellers.
            </p>
          </div>
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:text-[#115E59]"
          >
            Learn about us <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Stats */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {statCards.map((s, index) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: index * 0.06 }}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 shadow-sm"
            >
              <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ring-1 ${s.color}`}>
                <s.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">{s.label}</p>
                <p className={`font-heading text-3xl font-extrabold tracking-tight ${s.valueColor}`}>
                  {s.value.toLocaleString("en-BD")}
                  <span className="text-lg font-semibold">+</span>
                </p>
                <p className="mt-0.5 text-xs text-slate-500">{s.note}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Image gallery (4-5 real listing images) */}
        <div className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold text-[#0F172A]">From our community marketplace</p>
            <p className="text-xs text-slate-500">{gallery.length} featured picks</p>
          </div>
          {gallery.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {gallery.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.35, delay: index * 0.05 }}
                >
                  <Link
                    href={`/listings/${item.id}`}
                    className="group relative block aspect-[4/5] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-3">
                      <p className="truncate text-xs font-semibold text-white">{item.title}</p>
                      <p className="mt-0.5 text-[11px] text-white/80">৳ {item.price.toLocaleString("en-BD")}</p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="grid aspect-[4/5] place-items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-slate-400"
                >
                  <PackageSearch className="h-7 w-7" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
