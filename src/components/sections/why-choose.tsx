"use client";

import { motion } from "framer-motion";
import { BadgeCheck, ShieldHalf, Lock, MessagesSquare, Sparkles } from "lucide-react";

const FEATURES = [
  {
    icon: BadgeCheck,
    title: "Verified sellers",
    desc: "Every seller goes through a review process so you know who you're dealing with.",
    color: "bg-teal-50 text-[#0F766E] ring-teal-100",
  },
  {
    icon: ShieldHalf,
    title: "Moderated listings",
    desc: "Listings are reviewed before going live to keep the marketplace clean and trustworthy.",
    color: "bg-amber-50 text-amber-700 ring-amber-100",
  },
  {
    icon: Lock,
    title: "Secure payments",
    desc: "Payments are handled safely, giving both buyers and sellers peace of mind.",
    color: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  },
  {
    icon: MessagesSquare,
    title: "Community reviews",
    desc: "Real ratings and reviews from real buyers help you make confident decisions.",
    color: "bg-rose-50 text-rose-600 ring-rose-100",
  },
  {
    icon: Sparkles,
    title: "AI assistant",
    desc: "Get quick help finding the right listing, price, or category with our smart assistant.",
    color: "bg-sky-50 text-sky-700 ring-sky-100",
  },
];

export function WhyChoose() {
  return (
    <section className="bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
            Why Bechedaw
          </span>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Built for trust. Designed for ease.
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
            We combine community, moderation, and smart tools to make pre-owned buying and selling feel safe and simple.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURES.map((f, index) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(15,23,42,0.08)]"
            >
              <div className={`grid h-12 w-12 place-items-center rounded-2xl ring-1 ${f.color}`}>
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-heading text-base font-semibold text-[#0F172A]">{f.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
