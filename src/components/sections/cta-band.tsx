import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CtaBand() {
  return (
    <section className="relative overflow-hidden bg-[#0F766E] py-16">
      <div className="pointer-events-none absolute inset-0 opacity-20" aria-hidden="true">
        <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full border border-white/30" />
        <div className="absolute -left-2 -top-2 h-56 w-56 rounded-full border border-white/20" />
        <div className="absolute -right-10 bottom-0 h-48 w-48 rotate-12 rounded-3xl border border-white/20" />
      </div>
      <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-100/80">Ready when you are</p>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Have something to sell? Start today.
          </h2>
          <p className="mt-3 text-base leading-7 text-teal-50/85">
            Turn your pre-owned items into value. List in minutes and reach real buyers across Bangladesh.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button size="lg" asChild className="h-12 rounded-xl bg-[#F59E0B] px-6 font-semibold text-slate-900 hover:bg-[#D97706]">
            <Link href="/register">
              Start selling
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="h-12 rounded-xl border-white/30 bg-transparent px-6 font-semibold text-white hover:bg-white/10 hover:text-white">
            <Link href="/browse">Browse listings</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
