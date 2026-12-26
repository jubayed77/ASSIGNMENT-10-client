/**
 * Auth layout (split screen).
 * - Left: BrandPanel (desktop only)
 * - Right: centered form content
 * Used by /login and /register.
 */
import { BrandPanel } from "@/components/auth/BrandPanel";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="grid min-h-screen lg:grid-cols-2">
        <BrandPanel />
        <div className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
          <div className="w-full max-w-[480px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
