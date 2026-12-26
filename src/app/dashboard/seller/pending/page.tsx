"use client";

/**
 * Seller pending approval page.
 * Shown after seller registration/login when sellerStatus is not approved.
 */
import Link from "next/link";
import { Clock3, ArrowLeft, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";

export default function SellerPendingPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
          <Clock3 className="h-7 w-7" />
        </div>
        <p className="mt-6 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
          Seller approval pending
        </p>
        <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-[#0F172A]">
          Your seller account is under review
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          Thanks{user?.name ? `, ${user.name}` : ""}! Your seller account has been created. Our admin team will review and approve it before you can create listings.
        </p>
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          <p className="flex items-center gap-2 font-medium text-[#0F172A]"><Store className="h-4 w-4 text-[#0F766E]" />What you can do now</p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>Browse listings and buy items as a user.</li>
            <li>Complete your profile details.</li>
            <li>Check back after admin approval to start selling.</li>
          </ul>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild className="rounded-xl bg-[#0F766E] hover:bg-[#115E59]">
            <Link href="/browse">Browse listings</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/"><ArrowLeft className="mr-2 h-4 w-4" />Back to home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
