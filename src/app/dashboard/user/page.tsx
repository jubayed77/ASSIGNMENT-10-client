"use client";

/**
 * User dashboard overview — real data only (no demo/mock data).
 * APIs (via apiFetch):
 *   GET /analytics/user/me → { totalOrders, totalSpent, wishlistCount }
 *   GET /orders/me         → recent orders (listing populated)
 *   GET /payments/me       → recent payments
 * Spending chart + status counts are derived client-side from /orders/me.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Wallet,
  Heart,
  PackageCheck,
  TrendingUp,
  ArrowUpRight,
  Package,
  CreditCard,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  fetchMyOrders,
  fetchMyPayments,
  fetchUserAnalytics,
  PAYMENT_METHOD_LABEL,
  type MyOrder,
  type MyPayment,
  type UserAnalytics,
} from "@/lib/action";

const BDT = (value: number) => `৳${Math.round(value).toLocaleString("en-BD")}`;

const STATUS_STYLES: Record<string, string> = {
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  unpaid: "bg-rose-50 text-rose-700 border-rose-200",
  failed: "bg-rose-50 text-rose-700 border-rose-200",
  refunded: "bg-amber-50 text-amber-700 border-amber-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-sky-50 text-sky-700 border-sky-200",
  shipped: "bg-teal-50 text-[#0F766E] border-teal-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDate(iso: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function statusClass(value: string) {
  return STATUS_STYLES[value] ?? "bg-slate-100 text-slate-600 border-slate-200";
}

export default function UserDashboardOverview() {
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);
  const [orders, setOrders] = useState<MyOrder[]>([]);
  const [payments, setPayments] = useState<MyPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [a, o, p] = await Promise.allSettled([
      fetchUserAnalytics(),
      fetchMyOrders(),
      fetchMyPayments(),
    ]);

    if (a.status === "fulfilled") setAnalytics(a.value);
    if (o.status === "fulfilled") setOrders(o.value);
    if (p.status === "fulfilled") setPayments(p.value);

    const failed = [a, o, p].filter((r) => r.status === "rejected");
    if (failed.length === 3) {
      const reason = (failed[0] as PromiseRejectedResult).reason;
      const message = reason instanceof Error ? reason.message : "Failed to load dashboard data.";
      setError(message);
      toast.error(message);
    } else if (failed.length > 0) {
      toast.error("Some dashboard data could not be loaded.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount dashboard load.
    void load();
  }, [load]);

  /* ---------------- derived data ---------------- */

  const derived = useMemo(() => {
    const pending = orders.filter((o) => o.status === "pending").length;
    const delivered = orders.filter((o) => o.status === "delivered").length;
    const paid = orders.filter((o) => o.paymentStatus === "paid").length;

    // Spending trend: last 6 calendar months from /orders/me.
    const now = new Date();
    const buckets: { key: string; month: string; amount: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      buckets.push({ key: `${d.getFullYear()}-${d.getMonth()}`, month: MONTHS[d.getMonth()], amount: 0 });
    }
    const index = new Map(buckets.map((b, i) => [b.key, i]));
    for (const order of orders) {
      const d = new Date(order.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      const i = index.get(`${d.getFullYear()}-${d.getMonth()}`);
      if (i !== undefined) buckets[i].amount += order.amount;
    }
    const thisMonthKey = `${now.getFullYear()}-${now.getMonth()}`;
    const thisMonth = buckets.find((b) => b.key === thisMonthKey)?.amount ?? 0;

    return { pending, delivered, paid, chart: buckets, thisMonth };
  }, [orders]);

  const stats = analytics
    ? [
        {
          label: "Total Orders",
          value: String(analytics.totalOrders),
          icon: ShoppingBag,
          trend: derived.pending ? `${derived.pending} pending` : "No pending orders",
          tone: "bg-teal-50 text-[#0F766E]",
        },
        {
          label: "Amount Spent",
          value: BDT(analytics.totalSpent),
          icon: Wallet,
          trend: `${derived.paid}/${orders.length} paid`,
          tone: "bg-amber-50 text-amber-700",
        },
        {
          label: "Wishlist Items",
          value: String(analytics.wishlistCount),
          icon: Heart,
          trend: analytics.wishlistCount ? "Saved for later" : "Nothing saved yet",
          tone: "bg-rose-50 text-rose-600",
        },
        {
          label: "Delivered Orders",
          value: String(derived.delivered),
          icon: PackageCheck,
          trend: orders.length ? `${derived.delivered} of ${orders.length}` : "No orders yet",
          tone: "bg-emerald-50 text-emerald-700",
        },
      ]
    : [];

  /* ---------------- loading / error ---------------- */

  if (loading && !analytics) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="rounded-2xl border-slate-200 shadow-sm">
              <CardContent className="space-y-4 p-5">
                <div className="flex items-start justify-between">
                  <Skeleton className="h-11 w-11 rounded-2xl" />
                  <Skeleton className="h-6 w-24 rounded-full" />
                </div>
                <Skeleton className="h-7 w-28" />
                <Skeleton className="h-4 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
          <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardHeader className="space-y-2"><Skeleton className="h-5 w-44" /><Skeleton className="h-4 w-64" /></CardHeader>
            <CardContent><Skeleton className="h-[260px] w-full rounded-xl" /></CardContent>
          </Card>
          <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardHeader className="space-y-2"><Skeleton className="h-5 w-40" /><Skeleton className="h-4 w-52" /></CardHeader>
            <CardContent className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
            </CardContent>
          </Card>
        </div>
        <Card className="rounded-2xl border-slate-200 shadow-sm">
          <CardHeader className="space-y-2"><Skeleton className="h-5 w-36" /><Skeleton className="h-4 w-56" /></CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && !analytics) {
    return (
      <Card className="rounded-2xl border-slate-200 shadow-sm">
        <CardContent className="flex flex-col items-center justify-center gap-4 p-10 text-center">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-rose-50 text-rose-600">
            <RefreshCw className="h-6 w-6" />
          </div>
          <div>
            <p className="font-heading text-lg font-semibold text-[#0F172A]">Couldn’t load your dashboard</p>
            <p className="mt-1 text-sm text-slate-500">{error}</p>
          </div>
          <Button onClick={() => void load()} className="bg-[#0F766E] hover:bg-[#115E59]">
            <RefreshCw className="mr-2 h-4 w-4" />
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stat cards (from GET /analytics/user/me + derived from /orders/me) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="rounded-2xl border-slate-200 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className={`grid h-11 w-11 place-items-center rounded-2xl ${s.tone}`}>
                  <s.icon className="h-5 w-5" />
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 ring-1 ring-slate-100">
                  <TrendingUp className="h-3 w-3 text-emerald-600" />
                  {s.trend}
                </span>
              </div>
              <p className="mt-5 font-heading text-2xl font-bold tracking-tight text-[#0F172A]">{s.value}</p>
              <p className="mt-1 text-sm text-slate-500">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* Spending overview — derived from GET /orders/me */}
        <Card className="rounded-2xl border-slate-200 shadow-sm">
          <CardHeader className="flex-row items-start justify-between gap-4 space-y-0 p-6">
            <div>
              <CardTitle className="font-heading text-base font-semibold text-[#0F172A]">Spending overview</CardTitle>
              <CardDescription className="mt-1">Your order activity over the last 6 months.</CardDescription>
            </div>
            <div className="rounded-xl bg-teal-50 px-3 py-2 text-right">
              <p className="text-xs text-slate-500">This month</p>
              <p className="font-heading text-sm font-bold text-[#0F766E]">{BDT(derived.thisMonth)}</p>
            </div>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            {orders.length === 0 ? (
              <div className="flex h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-center">
                <Package className="h-8 w-8 text-slate-400" />
                <p className="mt-3 text-sm font-medium text-slate-600">No orders yet</p>
                <p className="mt-1 text-xs text-slate-500">Your spending chart will appear after your first order.</p>
                <Button asChild variant="outline" size="sm" className="mt-4 border-slate-300">
                  <Link href="/browse">Browse listings</Link>
                </Button>
              </div>
            ) : (
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={derived.chart} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0F766E" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#0F766E" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748B" }} />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: "#64748B" }}
                      tickFormatter={(v) => `৳${Number(v ?? 0) / 1000}k`}
                    />
                    <Tooltip
                      cursor={{ stroke: "#94A3B8", strokeDasharray: "4 4" }}
                      contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", boxShadow: "0 8px 24px rgba(15,23,42,0.08)" }}
                      formatter={(value) => [BDT(Number(value ?? 0)), "Spent"]}
                    />
                    <Area type="monotone" dataKey="amount" stroke="#0F766E" strokeWidth={2.5} fill="url(#spendFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent payments — GET /payments/me */}
        <Card className="rounded-2xl border-slate-200 shadow-sm">
          <CardHeader className="flex-row items-center justify-between gap-4 space-y-0 p-6">
            <div>
              <CardTitle className="font-heading text-base font-semibold text-[#0F172A]">Recent payments</CardTitle>
              <CardDescription className="mt-1">Your latest payment transactions.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-[#0F766E] hover:text-[#115E59]">
              <CreditCard className="mr-1 h-4 w-4" />
              {payments.length} total
            </Button>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            {payments.length === 0 ? (
              <div className="flex h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-center">
                <CreditCard className="h-8 w-8 text-slate-400" />
                <p className="mt-3 text-sm font-medium text-slate-600">No payments yet</p>
                <p className="mt-1 text-xs text-slate-500">Payments will appear here after checkout.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {payments.slice(0, 5).map((p) => (
                  <div key={p.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0F172A]">{p.transactionId}</p>
                        {/* Card-only payment history label (other methods removed from UI). */}
                        <p className="mt-1 text-xs text-slate-500">
                          {PAYMENT_METHOD_LABEL} · {formatDate(p.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-heading text-sm font-bold text-[#0F172A]">{BDT(p.amount)}</p>
                        <Badge variant="outline" className={`mt-1 ${statusClass(p.status)}`}>
                          {p.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent orders — GET /orders/me */}
      <Card className="rounded-2xl border-slate-200 shadow-sm">
        <CardHeader className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="font-heading text-base font-semibold text-[#0F172A]">Recent orders</CardTitle>
            <CardDescription className="mt-1">Track your latest purchases and their status.</CardDescription>
          </div>
          <Button asChild variant="outline" size="sm" className="w-fit rounded-lg">
            <Link href="/dashboard/user/orders">
              <Package className="mr-2 h-4 w-4" />
              All orders
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="px-6 pb-6">
          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-10 text-center">
              <ShoppingBag className="h-8 w-8 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-600">You haven’t ordered anything yet.</p>
              <p className="mt-1 text-xs text-slate-500">Find something you love on Bechedaw.</p>
              <Button asChild size="sm" className="mt-4 bg-[#0F766E] hover:bg-[#115E59]">
                <Link href="/browse">Start browsing</Link>
              </Button>
            </div>
          ) : (
            <Table className="min-w-[720px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Listing</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.slice(0, 8).map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-semibold text-[#0F172A]">
                      #{o.id.slice(-8).toUpperCase()}
                    </TableCell>
                    <TableCell className="max-w-[240px] truncate">{o.listing?.title ?? "—"}</TableCell>
                    <TableCell className="text-slate-500">{formatDate(o.createdAt)}</TableCell>
                    <TableCell className="font-medium">{BDT(o.amount)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusClass(o.paymentStatus)}>
                        {o.paymentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusClass(o.status)}>
                        {o.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="sm" className="text-[#0F766E] hover:text-[#115E59]">
                        <Link href={`/dashboard/user/orders#${o.id}`}>
                          View
                          <ArrowUpRight className="ml-1 h-4 w-4" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
