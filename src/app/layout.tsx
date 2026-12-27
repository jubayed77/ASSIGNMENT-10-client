/** Root layout — mounts AuthProvider (Express JWT), SiteChrome, and Toaster. */

import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import { Toaster } from "sonner";
import { SiteChrome } from "@/components/site-chrome";
import { AuthProvider } from "@/lib/auth-context";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bechedaw.com — Buy Smart. Sell Easy. Trust Verified.",
  description:
    "Bechedaw.com is a trusted community marketplace for pre-owned goods across Bangladesh. Buy smart, sell easy, with verified sellers and secure payments.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${jakarta.variable} ${inter.variable} h-full antialiased`}>
      <body suppressHydrationWarning className="min-h-full bg-[#F8FAFC] font-[family-name:var(--font-inter)] text-slate-900">
        <AuthProvider>
          <SiteChrome>{children}</SiteChrome>
          <Toaster richColors position="top-right" />
        </AuthProvider>
      </body>
    </html>
  );
}
