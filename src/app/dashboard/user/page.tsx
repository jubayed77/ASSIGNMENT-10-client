"use client";

import { ShoppingBag, Wallet, Heart, Star, TrendingUp, ArrowUpRight, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const STATS = [
  { label: "Total Orders", value: "12", icon: ShoppingBag, trend: "+2 this month", tone: "bg-teal-50 text-[#0F766E]" },
  { label: "Amount Spent", value: "৳84,200", icon: Wallet, trend: "+৳12,500", tone: "bg-amber-50 text-amber-700" },
  { label: "Wishlist Items", value: "6", icon: Heart, trend: "2 new saves", tone: "bg-rose-50 text-rose-600" },
  { label: "Reviews Given", value: "4", icon: Star, trend: "Avg 4.8★", tone: "bg-emerald-50 text-emerald-700" },
];

const SPENDING = [
  { month: "Jul", amount: 4200 },
  { month: "Aug", amount: 8500 },
  { month: "Sep", amount: 3200 },
  { month: "Oct", amount: 14500 },
  { month: "Nov", amount: 9800 },
  { month: "Dec", amount: 44000 },
];

const RECENT_ORDERS = [
  { id: "ORD-1042", listing: "Samsung Galaxy S22", amount: "৳38,000", payment: "Paid", status: "Shipped", date: "Dec 20, 2026" },
  { id: "ORD-1038", listing: "Wooden study table", amount: "৳4,500", payment: "Paid", status: "Delivered", date: "Dec 14, 2026" },
  { id: "ORD-1029", listing: "Denim jacket", amount: "৳1,200", payment: "Unpaid", status: "Pending", date: "Dec 10, 2026" },
  { id: "ORD-1021", listing: "HP Pavilion laptop", amount: "৳29,500", payment: "Paid", status: "Confirmed", date: "Dec 05, 2026" },
];

const RECENT_REVIEWS = [
  { id: "r1", item: "Wooden study table", rating: 5, comment: "Exactly as described. Seller was responsive and delivery was smooth.", date: "Dec 15, 2026" },
  { id: "r2", item: "Denim jacket", rating: 4, comment: "Good condition, minor wear but fair for the price.", date: "Dec 02, 2026" },
];

const STATUS_STYLES: Record<string, string> = {
  Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Unpaid: "bg-rose-50 text-rose-700 border-rose-200",
  Shipped: "bg-teal-50 text-[#0F766E] border-teal-200",
  Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Confirmed: "bg-sky-50 text-sky-700 border-sky-200",
};

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5 text-[#F59E0B]" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="h-3.5 w-3.5" fill={i < rating ? "currentColor" : "none"} />
      ))}
    </div>
  );
}

export default function UserDashboardOverview() {
  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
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
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* Spending chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-heading text-base font-semibold text-[#0F172A]">Spending overview</h2>
              <p className="mt-1 text-sm text-slate-500">Your purchase activity over the last 6 months.</p>
            </div>
            <div className="rounded-xl bg-teal-50 px-3 py-2 text-right">
              <p className="text-xs text-slate-500">This month</p>
              <p className="font-heading text-sm font-bold text-[#0F766E]">৳44,000</p>
            </div>
          </div>
          <div className="mt-6 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SPENDING} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F766E" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#0F766E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748B" }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748B" }} tickFormatter={(v) => `৳${v / 1000}k`} />
                <Tooltip
                  cursor={{ stroke: "#94A3B8", strokeDasharray: "4 4" }}
                  contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", boxShadow: "0 8px 24px rgba(15,23,42,0.08)" }}
                  formatter={(value) => [`৳${Number(value ?? 0).toLocaleString()}`, "Spent"]}
                />
                <Area type="monotone" dataKey="amount" stroke="#0F766E" strokeWidth={2.5} fill="url(#spendFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent reviews */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-base font-semibold text-[#0F172A]">Recent reviews</h2>
              <p className="mt-1 text-sm text-slate-500">Your latest feedback to sellers.</p>
            </div>
            <Button variant="ghost" size="sm" className="text-[#0F766E] hover:text-[#115E59]">
              View all
              <ArrowUpRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
          <div className="mt-5 space-y-4">
            {RECENT_REVIEWS.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">{r.item}</p>
                    <p className="mt-1 text-xs text-slate-500">{r.date}</p>
                  </div>
                  <Stars rating={r.rating} />
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-base font-semibold text-[#0F172A]">Recent orders</h2>
            <p className="mt-1 text-sm text-slate-500">Track your latest purchases and their status.</p>
          </div>
          <Button variant="outline" size="sm" className="w-fit rounded-lg">
            <Package className="mr-2 h-4 w-4" />
            All orders
          </Button>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <th className="pb-3 pr-4 font-medium">Order ID</th>
                <th className="pb-3 pr-4 font-medium">Listing</th>
                <th className="pb-3 pr-4 font-medium">Date</th>
                <th className="pb-3 pr-4 font-medium">Amount</th>
                <th className="pb-3 pr-4 font-medium">Payment</th>
                <th className="pb-3 pr-4 font-medium">Status</th>
                <th className="pb-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {RECENT_ORDERS.map((o) => (
                <tr key={o.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-4 pr-4 font-semibold text-[#0F172A]">{o.id}</td>
                  <td className="py-4 pr-4 text-slate-700">{o.listing}</td>
                  <td className="py-4 pr-4 text-slate-500">{o.date}</td>
                  <td className="py-4 pr-4 font-medium text-slate-700">{o.amount}</td>
                  <td className="py-4 pr-4">
                    <Badge variant="outline" className={STATUS_STYLES[o.payment]}>{o.payment}</Badge>
                  </td>
                  <td className="py-4 pr-4">
                    <Badge variant="outline" className={STATUS_STYLES[o.status]}>{o.status}</Badge>
                  </td>
                  <td className="py-4 text-right">
                    <button className="text-sm font-medium text-[#0F766E] hover:underline">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
