# Bechedaw.com — Client additions

## How to merge
Drop these files into your existing project at the same paths (merge, don't overwrite anything you've already customized):

```
src/components/navbar.tsx
src/components/footer.tsx
src/components/listing-card.tsx
src/components/sections/*
src/app/page.tsx
src/app/browse/page.tsx
src/app/dashboard/layout.tsx
src/app/dashboard/user/page.tsx
src/lib/types.ts
src/lib/placeholder-data.ts
```

Then mount the Navbar/Footer in `src/app/layout.tsx`:

```tsx
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
```

## Install dependencies
```bash
npm install framer-motion lucide-react recharts
npx shadcn@latest add button input badge avatar dropdown-menu sheet checkbox slider select table dialog tabs skeleton sonner
```

## Fonts
Add to `src/app/layout.tsx` (or your font config file):
```tsx
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
const heading = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-heading" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });
```
Then reference `font-[Plus_Jakarta_Sans]` classes already used in these files, or swap for `font-heading`/`font-sans` to match your Tailwind config.

## What's built here (matches the brief's "foundation" deliverable)
- Sticky glassmorphism navbar + mobile drawer
- 4-column dark footer with newsletter UI
- Home page: hero, featured listings (with skeleton/empty states), how-it-works, categories, why-choose, testimonials carousel, CTA band
- Reusable `ListingCard` with condition badge + wishlist heart
- Browse Listings page: sidebar filters (desktop) + drawer (mobile), search, sort, client-side pagination
- Dashboard shell (sidebar + header), reused by `/dashboard/user` overview with stat cards + recent orders table

## Still to build (reusing the same patterns above)
- Listing details page (image gallery + sticky buy box) — reuse `CONDITION_STYLES` from `lib/types.ts`
- Auth pages (login/register, split-screen, role toggle, password strength)
- `/dashboard/user/orders`, `/reviews`, `/profile`, `/become-seller` — reuse the `dashboard/layout.tsx` shell, just add new `NAV_ITEMS`
- `/dashboard/seller/*` and `/dashboard/admin/*` — copy `dashboard/layout.tsx`, swap `NAV_ITEMS`, add charts with `recharts`
- AI Assistant floating widget (calls `POST /ai/chat` on the backend)
- 404 / Unauthorized error pages
- Wire `placeholder-data.ts` arrays to real `fetch()` calls once the API is deployed
