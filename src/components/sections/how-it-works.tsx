"use client";

import { motion } from "framer-motion";
import { UserPlus, ListChecks, ShieldCheck, PackageCheck } from "lucide-react";

const STEPS = [
  {
    icon: UserPlus,
    title: "Create account",
    desc: "Sign up as a buyer or seller in under a minute and join the community.",
  },
  {
    icon: ListChecks,
    title: "List or browse",
    desc: "Post your pre-owned item with photos, or browse thousands of verified listings.",
  },
  {
    icon: ShieldCheck,
    title: "Secure pay",
    desc: "Pay confidently. Your payment is handled safely until the order is confirmed.",
  },
  {
    icon: PackageCheck,
    title: "Receive & review",
    desc: "Get your item, confirm delivery, and help the community with an honest review.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#0F766E] ring-1 ring-teal-100">
            Simple process
          </span>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            How it works
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
            From listing to delivery, Bechedaw keeps every step clear, safe, and easy.
          </p>
        </div>

        <div className="relative mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="absolute left-[10%] right-[10%] top-7 hidden h-px bg-gradient-to-r from-transparent via-teal-200 to-transparent lg:block" aria-hidden="true" />
          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: i * 0.08 }}
              className="relative flex flex-col items-center text-center"
            >
              <div className="relative z-10 grid h-14 w-14 place-items-center rounded-2xl bg-[#0F766E] text-white shadow-md shadow-teal-900/10">
                <step.icon className="h-6 w-6" />
                <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-[#F59E0B] text-[11px] font-bold text-slate-900 ring-2 ring-[#F8FAFC]">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-5 font-heading text-base font-semibold text-[#0F172A]">{step.title}</h3>
              <p className="mt-2 max-w-[26ch] text-sm leading-6 text-slate-500">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
