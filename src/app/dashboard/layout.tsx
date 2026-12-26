"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Star,
  UserCog,
  PanelLeftClose,
  PanelLeftOpen,
  Bell,
  Search,
  Menu,
  Tag,
  Store,
  LogOut,
  Heart,
  ChevronRight,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
  { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
  { label: "Wishlist", href: "/dashboard/user/wishlist", icon: Heart },
  { label: "My Reviews", href: "/dashboard/user/reviews", icon: Star },
  { label: "Become a Seller", href: "/dashboard/user/become-seller", icon: Store },
  { label: "Profile Settings", href: "/dashboard/user/profile", icon: UserCog },
];

function SidebarNav({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-1 flex-col gap-1 px-3 py-3" aria-label="Dashboard">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-teal-50 text-[#0F766E] shadow-sm ring-1 ring-teal-100"
                : "text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]"
            )}
            title={collapsed ? item.label : undefined}
          >
            <item.icon className={cn("h-[18px] w-[18px] shrink-0", active ? "text-[#0F766E]" : "text-slate-400 group-hover:text-slate-600")} />
            {!collapsed && <span className="truncate">{item.label}</span>}
            {!collapsed && active && <ChevronRight className="ml-auto h-4 w-4 text-teal-500" />}
          </Link>
        );
      })}
    </nav>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  const activeItem = NAV_ITEMS.find((i) => i.href === pathname) ?? NAV_ITEMS[0];
  const pageTitle = activeItem?.label ?? "Dashboard";

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-slate-200 bg-white transition-all duration-300 lg:flex lg:flex-col",
          collapsed ? "w-[80px]" : "w-[260px]"
        )}
      >
        <div className={cn("flex h-[68px] items-center border-b border-slate-100 px-4", collapsed ? "justify-center" : "justify-between")}>
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden" aria-label="Bechedaw home">
            <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[#0F766E] text-white">
              <Tag className="h-4.5 w-4.5 -rotate-45" strokeWidth={2.2} />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
            </span>
            {!collapsed && (
              <span className="font-heading text-lg font-bold tracking-tight text-[#0F172A]">
                Beche<span className="text-[#0F766E]">daw</span>
              </span>
            )}
          </Link>
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="h-5 w-5" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center border-b border-slate-100 py-2">
            <button
              onClick={() => setCollapsed(false)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen className="h-5 w-5" />
            </button>
          </div>
        )}

        <SidebarNav collapsed={collapsed} />

        <div className="border-t border-slate-100 p-3">
          <div className={cn("flex items-center gap-3 rounded-xl px-2 py-2", collapsed && "justify-center")}>
            <Avatar className="h-9 w-9 border border-slate-200">
              <AvatarImage src="https://i.pravatar.cc/100?img=12" alt="User avatar" />
              <AvatarFallback className="bg-teal-50 text-[#0F766E]">RA</AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#0F172A]">Rafiq Ahmed</p>
                <p className="truncate text-xs text-slate-500">Buyer account</p>
              </div>
            )}
            {!collapsed && (
              <button className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600" aria-label="Logout">
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile menu */}
            <Sheet>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon" aria-label="Open dashboard menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] p-0">
                <div className="flex h-full flex-col">
                  <div className="flex h-[68px] items-center gap-2.5 border-b border-slate-100 px-5">
                    <span className="relative grid h-9 w-9 place-items-center rounded-[10px] bg-[#0F766E] text-white">
                      <Tag className="h-4.5 w-4.5 -rotate-45" strokeWidth={2.2} />
                    </span>
                    <span className="font-heading text-lg font-bold text-[#0F172A]">Bechedaw</span>
                  </div>
                  <SidebarNav />
                  <div className="border-t border-slate-100 p-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src="https://i.pravatar.cc/100?img=12" alt="User avatar" />
                        <AvatarFallback>RA</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-semibold text-[#0F172A]">Rafiq Ahmed</p>
                        <p className="text-xs text-slate-500">Buyer account</p>
                      </div>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <div>
              <p className="hidden text-xs text-slate-500 sm:block">Dashboard</p>
              <h1 className="font-heading text-lg font-semibold text-[#0F172A] sm:text-xl">{pageTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input placeholder="Search..." className="h-10 w-56 rounded-xl bg-slate-50 pl-9" aria-label="Search dashboard" />
            </div>
            <button
              className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#FB7185] ring-2 ring-white" />
            </button>
            <Avatar className="h-9 w-9 border border-slate-200">
              <AvatarImage src="https://i.pravatar.cc/100?img=12" alt="Rafiq Ahmed" />
              <AvatarFallback className="bg-teal-50 text-[#0F766E]">RA</AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
