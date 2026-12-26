import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, Phone, Clock, MessageCircleQuestion, ShieldCheck, RotateCcw } from "lucide-react";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact Us — Bechedaw.com",
  description:
    "Get in touch with the Bechedaw.com team — support, seller questions, payments and partnerships. We usually reply within one business day.",
};

const CONTACT_INFO = [
  {
    icon: Mail,
    label: "Email",
    value: "support@bechedaw.com",
    href: "mailto:support@bechedaw.com",
    tone: "bg-teal-50 text-[#0F766E]",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "+880 1XXX-XXXXXX",
    href: undefined,
    tone: "bg-amber-50 text-amber-700",
  },
  {
    icon: MapPin,
    label: "Office",
    value: "Dhaka, Bangladesh",
    href: undefined,
    tone: "bg-rose-50 text-rose-500",
  },
  {
    icon: Clock,
    label: "Support hours",
    value: "Sat – Thu, 9:00 – 18:00",
    href: undefined,
    tone: "bg-emerald-50 text-emerald-700",
  },
];

const FAQS = [
  {
    icon: ShieldCheck,
    q: "How do I know a seller is trustworthy?",
    a: "Sellers are approved by our admin team, and reviews come only from buyers with delivered orders.",
  },
  {
    icon: RotateCcw,
    q: "My payment went through but the order looks pending.",
    a: "Orders confirm only after server-side payment verification. Share your order ID by email and we'll check it.",
  },
  {
    icon: MessageCircleQuestion,
    q: "How do I become a seller?",
    a: "Register as a seller (or open Become a Seller from your dashboard), submit an application, and wait for admin approval.",
  },
];

export default function ContactPage() {
  return (
    <main className="bg-[#F8FAFC]">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="text-sm font-medium text-[#0F766E]">Contact</p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            We&apos;re here to help
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Questions about an order, a listing, payments or becoming a seller? Reach out — we usually reply
            within one business day.
          </p>
        </div>
      </div>

      {/* Contact info cards */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CONTACT_INFO.map((info) => {
            const inner = (
              <>
                <div className={`grid h-11 w-11 place-items-center rounded-2xl ${info.tone}`}>
                  <info.icon className="h-5 w-5" />
                </div>
                <div className="mt-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{info.label}</p>
                  <p className="mt-1 text-sm font-semibold text-[#0F172A]">{info.value}</p>
                </div>
              </>
            );
            return info.href ? (
              <a
                key={info.label}
                href={info.href}
                className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-[0_10px_24px_rgba(15,23,42,0.06)]"
              >
                {inner}
              </a>
            ) : (
              <div key={info.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                {inner}
              </div>
            );
          })}
        </div>
      </section>

      {/* Form + FAQ */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <ContactForm />

          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-heading text-lg font-semibold text-[#0F172A]">Quick answers</h2>
              <div className="mt-5 space-y-5">
                {FAQS.map((f) => (
                  <div key={f.q} className="flex gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-50 text-[#0F766E] ring-1 ring-slate-100">
                      <f.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">{f.q}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-500">{f.a}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#0F766E] p-6 text-white shadow-sm">
              <h3 className="font-heading text-base font-semibold">Looking for something specific?</h3>
              <p className="mt-1.5 text-sm leading-6 text-teal-100">
                Browse approved listings or ask our AI shopping assistant — it can help you find the right item.
              </p>
              <Link
                href="/browse"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#0F766E] transition hover:bg-teal-50"
              >
                Browse listings
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
