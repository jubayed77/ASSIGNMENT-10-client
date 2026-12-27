"use client";

/**
 * Dashboard shell — Express JWT session from useAuth() + role-aware navigation; avatars sanitized with safeImageSrc.
 * Layout: h-screen overflow-hidden shell; sidebar is pinned with a scrollable nav middle and shrink-0 profile footer;
 * only the main content area scrolls (overflow-y-auto).
 */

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
  Menu,
  Tag,
  Store,
  LogOut,
  Heart,
  ChevronRight,
  Package,
  PlusCircle,
  Users,
  FolderTree,
  Receipt,
  BarChart3,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { safeImageSrc } from "@/lib/action";

type NavItem = { label: string; href: string; icon: React.ComponentType<{ className?: string }> };

const USER_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
  { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
  { label: "My Reviews", href: "/dashboard/user/reviews", icon: Star },
  { label: "Wishlist", href: "/dashboard/user/wishlist", icon: Heart },
  { label: "Become a Seller", href: "/dashboard/user/become-seller", icon: Store },
  { label: "Profile", href: "/dashboard/user/profile", icon: UserCog },
];

const SELLER_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
  { label: "My Listings", href: "/dashboard/seller/listings", icon: Package },
  { label: "Create Listing", href: "/dashboard/seller/listings/create", icon: PlusCircle },
  { label: "My Sales", href: "/dashboard/seller/sales", icon: Receipt },
  { label: "My Purchases", href: "/dashboard/seller/purchases", icon: ShoppingBag },
  { label: "Profile", href: "/dashboard/seller/profile", icon: UserCog },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: BarChart3 },
  { label: "Users", href: "/dashboard/admin/users", icon: Users },
  { label: "Sellers", href: "/dashboard/admin/sellers", icon: Store },
  { label: "Listings", href: "/dashboard/admin/listings", icon: Package },
  { label: "Categories", href: "/dashboard/admin/categories", icon: FolderTree },
  { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
  { label: "Transactions", href: "/dashboard/admin/transactions", icon: Receipt },
  { label: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
  { label: "Profile", href: "/dashboard/admin/profile", icon: UserCog },
];

function getNav(role?: string, sellerStatus?: string): NavItem[] {
  if (role === "admin") return ADMIN_NAV;
  if (role === "seller") {
    if (sellerStatus !== "approved") {
      return [
        { label: "Seller Status", href: "/dashboard/seller/pending", icon: Store },
        { label: "Profile", href: "/dashboard/seller/profile", icon: UserCog },
      ];
    }
    return SELLER_NAV;
  }
  return USER_NAV;
}

function SidebarNav({
  items,
  collapsed = false,
  onNavigate,
}: {
  items: NavItem[];
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    // flex-1 + min-h-0 + overflow-y-auto: only the nav links scroll when they overflow; sidebar header/footer stay put.
    <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-3 py-3" aria-label="Dashboard">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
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
  const { user, isLoading, isAuthenticated, logout, getDashboardPath } = useAuth();

  // Middleware handles hard redirects; this is a safe client-side fallback.
  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading dashboard...</div>;
  }
  if (!isAuthenticated || !user) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Redirecting to login...</div>;
  }

  const navItems = getNav(user.role, user.sellerStatus);
  const activeItem = navItems.find((i) => i.href === pathname) ?? navItems[0];
  const pageTitle = activeItem?.label ?? "Dashboard";
  const initials = user.name?.slice(0, 2).toUpperCase() || "U";
  const roleLabel =
    user.role === "admin" ? "Admin" : user.role === "seller" ? `Seller (${user.sellerStatus || "pending"})` : "Buyer";

  return (
    // Full-viewport shell: no page scroll; the sidebar stays pinned while only <main> scrolls.
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
      <aside
        className={cn(
          // h-screen + overflow-hidden keeps the sidebar fixed; flex-col lets the footer pin to the bottom.
          "hidden h-screen shrink-0 overflow-hidden border-r border-slate-200 bg-white transition-all duration-300 lg:flex lg:flex-col",
          collapsed ? "w-[80px]" : "w-[260px]"
        )}
      >
        {/* Fixed sidebar brand header */}
        <div className={cn("flex h-[68px] shrink-0 items-center border-b border-slate-100 px-4", collapsed ? "justify-center" : "justify-between")}>
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden" aria-label="Bechedaw home">
            <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[#0F766E] text-white">
              <Tag className="h-4 w-4 -rotate-45" strokeWidth={2.2} />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
            </span>
            {!collapsed && (
              <span className="font-heading text-lg font-bold tracking-tight text-[#0F172A]">
                Beche<span className="text-[#0F766E]">daw</span>
              </span>
            )}
          </Link>
          {!collapsed && (
            <button onClick={() => setCollapsed(true)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Collapse sidebar">
              <PanelLeftClose className="h-5 w-5" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex shrink-0 justify-center border-b border-slate-100 py-2">
            <button onClick={() => setCollapsed(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Expand sidebar">
              <PanelLeftOpen className="h-5 w-5" />
            </button>
          </div>
        )}

        <SidebarNav items={navItems} collapsed={collapsed} />

        {/* Pinned footer (shrink-0): always visible at the bottom of the sidebar regardless of content length. */}
        <div className="shrink-0 border-t border-slate-100 p-3">
          <div className={cn("flex items-center gap-3 rounded-xl px-2 py-2", collapsed && "justify-center")}>
            <Avatar className="h-9 w-9 border border-slate-200">
              <AvatarImage src={safeImageSrc(user.profileImage, "") || undefined} alt={user.name} />
              <AvatarFallback className="bg-teal-50 text-[#0F766E]">{initials}</AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#0F172A]">{user.name}</p>
                <p className="truncate text-xs text-slate-500">{roleLabel}</p>
              </div>
            )}
            {!collapsed && (
              <button onClick={() => void logout()} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600" aria-label="Logout">
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Right column: fills remaining width, hidden overflow, main content is the only scroll container. */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-[68px] shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <Sheet>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon" aria-label="Open dashboard menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] p-0">
                {/* Mobile drawer uses the same pinned-footer pattern: scrollable nav + shrink-0 profile section. */}
                <div className="flex h-full min-h-0 flex-col overflow-hidden">
                  <div className="flex h-[68px] shrink-0 items-center gap-2.5 border-b border-slate-100 px-5">
                    <span className="relative grid h-9 w-9 place-items-center rounded-[10px] bg-[#0F766E] text-white">
                      <Tag className="h-4 w-4 -rotate-45" strokeWidth={2.2} />
                    </span>
                    <span className="font-heading text-lg font-bold text-[#0F172A]">Bechedaw</span>
                  </div>
                  <SidebarNav items={navItems} />
                  {/* Pinned drawer footer: stays at the bottom edge while nav links scroll independently. */}
                  <div className="shrink-0 border-t border-slate-100 p-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={safeImageSrc(user.profileImage, "") || undefined} alt={user.name} />
                        <AvatarFallback>{initials}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0F172A]">{user.name}</p>
                        <p className="truncate text-xs text-slate-500">{roleLabel}</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      className="mt-3 w-full justify-center text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      onClick={() => void logout()}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </Button>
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
            <button className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-700" aria-label="Notifications">
              <Bell className="h-5 w-5" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger
                className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                aria-label="Open profile menu"
              >
                <Avatar className="h-9 w-9 border border-slate-200 ring-2 ring-transparent transition hover:ring-[#0F766E]/25">
                  <AvatarImage src={safeImageSrc(user.profileImage, "") || undefined} alt={user.name} />
                  <AvatarFallback className="bg-teal-50 text-[#0F766E]">{initials}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl">
                <div className="px-2 py-1.5">
                  <p className="truncate text-sm font-semibold text-[#0F172A]">{user.name}</p>
                  <p className="truncate text-xs text-slate-500">{roleLabel}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={getDashboardPath(user)}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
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
                {/* Base UI Menu.Item uses onClick (Radix-style onSelect is not supported). */}
                <DropdownMenuItem
                  className="text-rose-600 focus:text-rose-600"
                  onClick={() => void logout()}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Only the main content area scrolls; sidebar and its profile footer remain fixed. */}
        <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
