"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Star, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const collage = [
  {
    src: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&q=80&auto=format&fit=crop",
    alt: "Pre-owned watch listing",
    className: "aspect-[4/5]",
  },
  {
    src: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=700&q=80&auto=format&fit=crop",
    alt: "Pre-owned camera listing",
    className: "aspect-square",
  },
  {
    src: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=80&auto=format&fit=crop",
    alt: "Pre-owned headphones listing",
    className: "aspect-square",
  },
  {
    src: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700&q=80&auto=format&fit=crop",
    alt: "Pre-owned furniture listing",
    className: "aspect-[4/5]",
  },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#F8FAFC]">
      {/* subtle tag-motif background */}
      <div className="tag-motif pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-teal-100/60 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-56 w-56 rounded-full bg-amber-100/70 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="max-w-xl"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[#0F766E] shadow-sm">
            <ShieldCheck className="h-3.5 w-3.5" />
            Trusted community marketplace in Bangladesh
          </span>

          <h1 className="mt-6 font-heading text-4xl font-extrabold leading-[1.08] tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl">
            Buy Smart.
            <br />
            <span className="text-[#0F766E]">Sell Easy.</span>
            <br />
            <span className="relative inline-block">
              Trust Verified.
              <span className="absolute -bottom-1 left-0 h-3 w-full rounded-full bg-[#F59E0B]/25" aria-hidden="true" />
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-7 text-slate-600 sm:text-lg">
            Bechedaw.com connects real people across Bangladesh to buy and sell pre-owned goods safely — with verified sellers, moderated listings, and secure payments.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              asChild
              className="h-12 rounded-xl bg-[#0F766E] px-6 text-base font-semibold text-white shadow-md shadow-teal-900/10 hover:bg-[#115E59]"
            >
              <Link href="/register">
                Start Selling
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="h-12 rounded-xl border-slate-300 bg-white px-6 text-base font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              <Link href="/listings">Explore Listings</Link>
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {["img=12", "img=32", "img=47", "img=15"].map((img) => (
                  <img
                    key={img}
                    src={`https://i.pravatar.cc/64?${img}`}
                    alt=""
                    className="h-8 w-8 rounded-full border-2 border-white object-cover"
                  />
                ))}
              </div>
              <span className="font-medium text-slate-700">10k+ community members</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="flex text-[#F59E0B]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <span className="font-medium text-slate-700">4.8/5 trusted</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
          className="relative mx-auto w-full max-w-lg lg:max-w-none"
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="group relative aspect-[4/5] overflow-hidden rounded-[16px] border border-white/60 bg-slate-100 shadow-[0_8px_30px_rgba(15,23,42,0.08)]">
                <Image src={collage[0].src} alt={collage[0].alt} fill className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" sizes="(max-width: 1024px) 50vw, 25vw" />
              </div>
              <div className="group relative aspect-square overflow-hidden rounded-[16px] border border-white/60 bg-slate-100 shadow-[0_8px_30px_rgba(15,23,42,0.08)]">
                <Image src={collage[2].src} alt={collage[2].alt} fill className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" sizes="(max-width: 1024px) 50vw, 25vw" />
              </div>
            </div>
            <div className="space-y-4 pt-8">
              <div className="group relative aspect-square overflow-hidden rounded-[16px] border border-white/60 bg-slate-100 shadow-[0_8px_30px_rgba(15,23,42,0.08)]">
                <Image src={collage[1].src} alt={collage[1].alt} fill className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" sizes="(max-width: 1024px) 50vw, 25vw" />
              </div>
              <div className="group relative aspect-[4/5] overflow-hidden rounded-[16px] border border-white/60 bg-slate-100 shadow-[0_8px_30px_rgba(15,23,42,0.08)]">
                <Image src={collage[3].src} alt={collage[3].alt} fill className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" sizes="(max-width: 1024px) 50vw, 25vw" />
              </div>
            </div>
          </div>

          {/* Floating price-tag card */}
          <div className="absolute -left-2 top-10 hidden rounded-2xl border border-slate-200/80 bg-white/95 p-3 shadow-lg backdrop-blur sm:block lg:-left-6">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-[#B45309]">
                <TagIcon />
              </div>
              <div>
                <p className="text-xs text-slate-500">Great deal found</p>
                <p className="text-sm font-bold text-[#0F172A]">৳ 1,200 <span className="font-normal text-slate-400 line-through">৳ 2,500</span></p>
              </div>
            </div>
          </div>

          {/* Floating verified card */}
          <div className="absolute -bottom-2 right-2 hidden rounded-2xl border border-slate-200/80 bg-white/95 p-3 shadow-lg backdrop-blur sm:block">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                <BadgeCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">Seller verified</p>
                <p className="text-xs text-slate-500">Safe & moderated listings</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function TagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
      <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
    </svg>
  );
}
