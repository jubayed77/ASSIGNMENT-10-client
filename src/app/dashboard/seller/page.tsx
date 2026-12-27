"use client";

/** Seller overview (role=seller, sellerStatus=approved). Data from GET /analytics/seller/me. */
import { useEffect, useState } from "react";
import { Package, ShoppingBag, Wallet, Clock } from "lucide-react";
import { apiFetch } from "@/lib/action";
import { useRequireApprovedSeller } from "@/lib/guards";
import { StatCard } from "@/components/dashboard/StatCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type SellerAnalytics = {
  listingsByStatus?: { _id: string; count: number }[];
  totals?: { totalOrders: number; revenue: number; pendingShipments: number };
  monthlyTrend?: { _id: { year: number; month: number }; revenue: number; orders: number }[];
  recentOrders?: Array<Record<string, unknown>>;
};

export default function SellerOverviewPage() {
  const { isLoading } = useRequireApprovedSeller();
  const [data, setData] = useState<SellerAnalytics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: SellerAnalytics }>("/analytics/seller/me");
      setData(res.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount data load.
  useEffect(() => { void load(); }, []);

  if (isLoading || loading) return <p className="text-sm text-slate-500">Loading seller dashboard...</p>;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  const statusCounts = Object.fromEntries((data?.listingsByStatus || []).map((s) => [s._id, s.count]));
  const totalListings = Object.values(statusCounts).reduce((a, b) => a + b, 0);
  const totals = data?.totals;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Listings" value={totalListings} icon={Package} hint={`Active: ${statusCounts.approved || 0}, Pending: ${statusCounts.pending || 0}, Sold: ${statusCounts.sold || 0}`} />
        <StatCard label="Orders Received" value={totals?.totalOrders ?? 0} icon={ShoppingBag} />
        <StatCard label="Total Revenue" value={`৳${Math.round(totals?.revenue ?? 0).toLocaleString("en-BD")}`} icon={Wallet} />
        <StatCard label="Pending Shipments" value={totals?.pendingShipments ?? 0} icon={Clock} />
      </div>

      <Card className="rounded-[12px] border-slate-200 shadow-sm">
        <CardHeader><CardTitle className="text-base">Monthly revenue</CardTitle></CardHeader>
        <CardContent>
          {!data?.monthlyTrend?.length ? (
            <EmptyState title="No revenue data yet" description="Revenue trend will appear when orders are paid." />
          ) : (
            <div className="space-y-2">
              {data.monthlyTrend.map((m, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                  <span className="text-slate-600">{m._id?.month}/{m._id?.year}</span>
                  <span className="font-medium text-[#0F172A]">৳{Math.round(m.revenue || 0).toLocaleString("en-BD")} ({m.orders} orders)</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-[12px] border-slate-200 shadow-sm">
        <CardHeader><CardTitle className="text-base">Recent orders</CardTitle></CardHeader>
        <CardContent>
          {!data?.recentOrders?.length ? (
            <EmptyState title="No orders yet" description="Orders for your listings will appear here." />
          ) : (
            <Table>
              <TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Payment</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.recentOrders.slice(0, 5).map((o) => {
                  const row = o as { _id?: string; amount?: number; status?: string; paymentStatus?: string };
                  return (
                    <TableRow key={String(row._id)}>
                      <TableCell className="font-medium">{String(row._id).slice(-8)}</TableCell>
                      <TableCell>৳{Math.round(Number(row.amount || 0)).toLocaleString("en-BD")}</TableCell>
                      <TableCell className="capitalize">{String(row.status || "-")}</TableCell>
                      <TableCell className="capitalize">{String(row.paymentStatus || "-")}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
