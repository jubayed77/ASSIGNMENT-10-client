import type { Metadata } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  Leaf,
  BadgeCheck,
  ArrowRight,
  Handshake,
  Recycle,
  Wallet,
  ScanSearch,
  CreditCard,
  PackageCheck,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchPublicStats } from "@/lib/api";

export const metadata: Metadata = {
  title: "About Us — Bechedaw.com",
  description:
    "Bechedaw.com is a trusted community marketplace for pre-owned goods across Bangladesh. Learn about our mission, values and how we keep trading safe.",
};

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Trust & Safety",
    text: "Every seller goes through admin approval, listings are moderated, and payments are verified server-side before an order is confirmed.",
    tone: "bg-teal-50 text-[#0F766E]",
  },
  {
    icon: Wallet,
    title: "Fair Prices",
    text: "Buy pre-owned at a fraction of the original price and negotiate directly with real people — no hidden platform markups.",
    tone: "bg-amber-50 text-amber-700",
  },
  {
    icon: Users,
    title: "Community First",
    text: "Built for buyers and sellers across Bangladesh, with reviews from verified purchases so reputation is earned, not bought.",
    tone: "bg-rose-50 text-rose-600",
  },
  {
    icon: Leaf,
    title: "Sustainable Trading",
    text: "Every reused item keeps perfectly good goods out of landfills and gives them a second life with a new owner.",
    tone: "bg-emerald-50 text-emerald-700",
  },
];

const BUYING_STEPS = [
  { icon: ScanSearch, title: "Browse", text: "Search approved listings by category, price, condition and location." },
  { icon: CreditCard, title: "Pay securely", text: "Complete checkout — the order confirms only after server-side payment verification." },
  { icon: PackageCheck, title: "Get delivered", text: "The seller ships the item and you track the order from your dashboard." },
  { icon: Star, title: "Review", text: "Received it? Leave a review so the community knows who to trust." },
];

const SELLING_STEPS = [
  { icon: Handshake, title: "Apply", text: "Register as a seller and submit your application from the dashboard." },
  { icon: BadgeCheck, title: "Get approved", text: "Our admin team reviews every application to keep the marketplace safe." },
  { icon: Recycle, title: "List items", text: "Create listings with photos, price and condition — they go through moderation." },
  { icon: Handshake, title: "Start selling", text: "Ship when an order comes in and build your seller reputation with reviews." },
];

function formatStat(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k+` : `${value}+`;
}

export default async function AboutPage() {
  let stats: Awaited<ReturnType<typeof fetchPublicStats>> | null = null;
  try {
    stats = await fetchPublicStats();
  } catch {
    stats = null; // stats band is optional — never fail the page for it
  }

  return (
    <main className="bg-[#F8FAFC]">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="text-sm font-medium text-[#0F766E]">About us</p>
          <h1 className="mt-2 max-w-3xl font-heading text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl lg:text-5xl">
            Buy smart, sell easy — <span className="text-[#0F766E]">trust verified.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Bechedaw.com is a trusted community marketplace for pre-owned goods across Bangladesh — connecting
            buyers and sellers who want a fair, safe and simple way to trade.
          </p>
        </div>
      </div>

      {/* Mission */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
          <div>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
              Our mission
            </span>
            <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              Make reusing and trading pre-owned goods effortless for everyone
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
              <p>
                Every year, perfectly good electronics, furniture and fashion end up unused while someone else
                is looking for exactly those things. Bechedaw.com brings them together in one place — a
                community marketplace where quality is visible, sellers are reviewed, and payments are protected.
              </p>
              <p>
                We moderate every listing, verify every seller application, and only confirm orders after
                payment is verified on our servers. That means less risk for buyers, more reach for sellers,
                and a marketplace where reputation actually means something.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild className="rounded-lg bg-[#0F766E] px-5 hover:bg-[#115E59]">
                <Link href="/browse">
                  Browse listings
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-lg px-5">
                <Link href="/register">Become a seller</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-[#0F766E]">
              <BadgeCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-5 font-heading text-lg font-semibold text-[#0F172A]">What makes Bechedaw different</h3>
            <ul className="mt-4 space-y-3.5">
              {[
                "Admin-approved sellers and moderated listings",
                "Payments verified server-side before an order confirms",
                "Reviews only from buyers with delivered orders",
                "AI shopping assistant to help you find the right item",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-6 text-slate-600">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Real stats from GET /analytics/public */}
      {stats && (
        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4">
            {[
              { label: "Active listings", value: stats.listings, tone: "text-[#0F766E]" },
              { label: "Verified sellers", value: stats.sellers, tone: "text-amber-600" },
              { label: "Community members", value: stats.members, tone: "text-rose-500" },
              { label: "Categories", value: stats.categories, tone: "text-emerald-600" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className={`font-heading text-3xl font-bold tracking-tight sm:text-4xl ${s.tone}`}>
                  {formatStat(s.value)}
                </p>
                <p className="mt-1.5 text-xs font-medium uppercase tracking-wide text-slate-500 sm:text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Values */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
          What we stand for
        </span>
        <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          Values built into the platform
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => (
            <div
              key={v.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(15,23,42,0.06)]"
            >
              <div className={`grid h-11 w-11 place-items-center rounded-2xl ${v.tone}`}>
                <v.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-heading text-base font-semibold text-[#0F172A]">{v.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works — both flows */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">For buyers</h2>
              <div className="mt-6 space-y-5">
                {BUYING_STEPS.map((step, i) => (
                  <div key={step.title} className="flex gap-4">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal-50 text-[#0F766E] ring-1 ring-teal-100">
                      <span className="text-sm font-bold">{i + 1}</span>
                    </div>
                    <div>
                      <p className="flex items-center gap-2 font-heading text-sm font-semibold text-[#0F172A]">
                        <step.icon className="h-4 w-4 text-[#0F766E]" />
                        {step.title}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-slate-500">{step.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">For sellers</h2>
              <div className="mt-6 space-y-5">
                {SELLING_STEPS.map((step, i) => (
                  <div key={step.title} className="flex gap-4">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-50 text-amber-700 ring-1 ring-amber-100">
                      <span className="text-sm font-bold">{i + 1}</span>
                    </div>
                    <div>
                      <p className="flex items-center gap-2 font-heading text-sm font-semibold text-[#0F172A]">
                        <step.icon className="h-4 w-4 text-amber-600" />
                        {step.title}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-slate-500">{step.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="rounded-3xl bg-[#0F766E] px-6 py-10 text-center shadow-lg shadow-teal-900/10 sm:px-12 sm:py-14">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Ready to give great stuff a second life?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-teal-100 sm:text-base">
            Join the community — buy your next favourite thing or start selling what you no longer need.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild className="rounded-lg bg-[#F59E0B] px-6 font-semibold text-slate-900 hover:bg-[#D97706]">
              <Link href="/browse">Start browsing</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-lg border-white/40 bg-transparent px-6 text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/register">Create an account</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
