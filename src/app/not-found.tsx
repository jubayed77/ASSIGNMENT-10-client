import Link from "next/link";
import { Tag, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="mx-auto max-w-lg text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-teal-50 text-[#0F766E] ring-1 ring-teal-100">
          <Tag className="h-10 w-10 -rotate-45" />
        </div>
        <p className="mt-8 font-heading text-7xl font-extrabold tracking-tight text-[#0F766E]">404</p>
        <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          This page went missing
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
          The listing or page you’re looking for doesn’t exist, was removed, or the link may be incorrect.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild className="rounded-xl bg-[#0F766E] hover:bg-[#115E59]">
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Back to home
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/browse">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Browse listings
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
