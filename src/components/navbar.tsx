"use client";

/** Navbar — public navigation + auth-aware account menu (Express JWT session via useAuth). */

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Tag,
  Search,
  Menu,
  X,
  LayoutDashboard,
  Package,
  ShoppingBag,
  UserCog,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { safeImageSrc } from "@/lib/api";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { user, isAuthenticated, logout, getDashboardPath } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "border-b border-slate-200/70 bg-white/85 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.04)] backdrop-blur-xl"
          : "border-b border-transparent bg-white/95"
      )}
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-2.5 shrink-0" aria-label="Bechedaw home">
          <span className="relative grid h-10 w-10 place-items-center rounded-[12px] bg-[#0F766E] text-white shadow-sm shadow-teal-900/10 transition-transform duration-200 group-hover:-rotate-6">
            <Tag className="h-5 w-5 -rotate-45" strokeWidth={2.2} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
          </span>
          <span className="font-heading text-xl font-bold tracking-tight text-[#0F172A]">
            Beche<span className="text-[#0F766E]">daw</span>
            <span className="text-[#F59E0B]">.com</span>
          </span>
        </Link>

        {/* Center nav - desktop */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-teal-50 text-[#0F766E]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Search */}
        <div className="hidden flex-1 items-center justify-end md:flex">
          <div
            className={cn(
              "relative transition-all duration-300",
              searchOpen ? "w-full max-w-xs" : "w-full max-w-[180px]"
            )}
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search listings..."
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setSearchOpen(false)}
              className="h-10 rounded-full border-slate-200 bg-slate-50/80 pl-9 pr-4 text-sm focus-visible:ring-[#0F766E]"
              aria-label="Search listings"
            />
          </div>
        </div>

        {/* Right side */}
        <div className="hidden items-center gap-2 lg:flex">
          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]">
                <Avatar className="h-9 w-9 ring-2 ring-transparent transition hover:ring-[#0F766E]/25">
                  <AvatarImage src={safeImageSrc(user.profileImage, "") || undefined} alt={user.name} />
                  <AvatarFallback className="bg-teal-50 text-[#0F766E]">
                    {user.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl">
                <DropdownMenuItem asChild>
                  <Link href={getDashboardPath(user)}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                {user.role === "seller" && (
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/seller/listings">
                      <Package className="mr-2 h-4 w-4" />
                      My Listings
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link href={user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"}>
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    My Orders
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    href={
                      user.role === "seller"
                        ? "/dashboard/seller/profile"
                        : user.role === "admin"
                          ? "/dashboard/admin/profile"
                          : "/dashboard/user/profile"
                    }
                  >
                    <UserCog className="mr-2 h-4 w-4" />
                    Profile Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-rose-600 focus:text-rose-600"
                  // Base UI Menu.Item uses onClick (Radix-style onSelect is not supported).
                  onClick={() => void logout()}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" asChild className="text-slate-700 hover:text-[#0F172A]">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild className="rounded-lg bg-[#0F766E] px-5 hover:bg-[#115E59]">
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile */}
        <div className="flex items-center gap-2 lg:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] border-slate-200 p-0">
              <div className="flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <span className="font-heading text-lg font-bold text-[#0F172A]">
                    Beche<span className="text-[#0F766E]">daw</span>
                    <span className="text-[#F59E0B]">.com</span>
                  </span>
                  <Button variant="ghost" size="icon" aria-label="Close menu" onClick={() => setMobileOpen(false)}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <div className="px-5 py-4">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input placeholder="Search listings..." className="h-10 rounded-full bg-slate-50 pl-9" />
                  </div>
                </div>
                <nav className="flex flex-1 flex-col gap-1 px-3" aria-label="Mobile">
                  {NAV_LINKS.map((link) => {
                    const active = pathname === link.href;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "rounded-lg px-3 py-3 text-sm font-medium transition-colors",
                          active ? "bg-teal-50 text-[#0F766E]" : "text-slate-700 hover:bg-slate-100"
                        )}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                </nav>
                <div className="mt-auto flex flex-col gap-2 border-t border-slate-100 p-5">
                  {isAuthenticated && user ? (
                    <>
                      <Button variant="outline" asChild className="w-full">
                        <Link href={getDashboardPath(user)} onClick={() => setMobileOpen(false)}>Dashboard</Link>
                      </Button>
                      <Button
                        variant="ghost"
                        className="w-full justify-center text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        onClick={() => {
                          setMobileOpen(false);
                          void logout();
                        }}
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" asChild className="w-full">
                        <Link href="/login" onClick={() => setMobileOpen(false)}>Login</Link>
                      </Button>
                      <Button asChild className="w-full bg-[#0F766E] hover:bg-[#115E59]">
                        <Link href="/register" onClick={() => setMobileOpen(false)}>Create account</Link>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
