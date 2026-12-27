/**
 * Brand panel for auth pages.
 * Shows Bechedaw identity, value props, and a decorative image.
 * Hidden on mobile; visible on desktop split layout.
 */
import Link from "next/link";
import Image from "next/image";
import { Tag, BadgeCheck, ShieldCheck, Star } from "lucide-react";

const VALUE_PROPS = [
  {
    icon: BadgeCheck,
    title: "Verified sellers",
    desc: "Trade with real people in a moderated community.",
  },
  {
    icon: ShieldCheck,
    title: "Secure payments",
    desc: "A safer flow for buyers and sellers across Bangladesh.",
  },
  {
    icon: Star,
    title: "Community reviews",
    desc: "Honest ratings help you buy and sell with confidence.",
  },
];

export function BrandPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-[#0F766E] lg:flex lg:flex-col">
      <div className="absolute inset-0">
        <Image
          src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1400&q=80&auto=format&fit=crop"
          alt="People using a marketplace"
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F766E]/95 via-[#115E59]/88 to-[#0F172A]/75" />
        <div className="tag-motif absolute inset-0 opacity-10" />
      </div>

      <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
        <Link href="/" className="inline-flex w-fit items-center gap-3" aria-label="Bechedaw home">
          <span className="relative grid h-11 w-11 place-items-center rounded-[12px] bg-white/12 text-white ring-1 ring-white/15 backdrop-blur">
            <Tag className="h-5 w-5 -rotate-45" strokeWidth={2.2} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
          </span>
          <span className="font-heading text-2xl font-bold tracking-tight text-white">
            Beche<span className="text-teal-100">daw</span>
            <span className="text-[#F59E0B]">.com</span>
          </span>
        </Link>

        <div className="max-w-lg">
          <p className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-teal-50 ring-1 ring-white/15">
            Bangladesh&apos;s trusted pre-owned marketplace
          </p>
          <h2 className="mt-6 font-heading text-4xl font-extrabold leading-tight tracking-tight text-white xl:text-5xl">
            Buy Smart.
            <br />
            Sell Easy.
            <br />
            <span className="text-amber-300">Trust Verified.</span>
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-teal-50/85">
            Join a community where pre-owned goods get a second life — with verified sellers, moderated listings, and secure payments.
          </p>

          <div className="mt-10 space-y-5">
            {VALUE_PROPS.map((item) => (
              <div key={item.title} className="flex items-start gap-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-amber-300 ring-1 ring-white/10">
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-heading text-sm font-semibold text-white">{item.title}</p>
                  <p className="mt-1 text-sm leading-6 text-teal-50/75">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-sm text-teal-100/65">© {new Date().getFullYear()} Bechedaw.com. Made for Bangladesh.</p>
      </div>
    </div>
  );
}
