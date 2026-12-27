"use client";

/** Admin overview (role=admin). Data from GET /analytics/admin/overview. */
import { useEffect, useState } from "react";
import { Users, Store, Package, ShoppingBag, Wallet, FolderTree } from "lucide-react";
import { apiFetch } from "@/lib/action";
import { useRequireRole } from "@/lib/guards";
import { StatCard } from "@/components/dashboard/StatCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type AdminOverview = {
  totalUsers?: number;
  totalSellers?: number;
  totalListings?: number;
  totalOrders?: number;
  revenue?: number;
  totalCategories?: number;
  totalApprovedSellers?: number;
  totalPendingSellers?: number;
  pendingListings?: number;
  approvedListings?: number;
  soldListings?: number;
  pendingSellerApplications?: number;
  approvedSellerApplications?: number;
  rejectedSellerApplications?: number;
  categoryDistribution?: { categoryName?: string; count?: number }[];
  listingsByStatus?: { _id?: string; count?: number }[];
  monthlyOrderTrend?: { _id?: { year: number; month: number }; revenue?: number; orders?: number }[];
};

export default function AdminOverviewPage() {
  useRequireRole(["admin"]);
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: AdminOverview }>("/analytics/admin/overview");
      setData(res.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load admin overview");
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount data load.
  useEffect(() => { void load(); }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading admin overview...</p>;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!data) return <EmptyState title="No analytics data" description="Overview data is not available yet." />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total Users" value={data.totalUsers ?? 0} icon={Users} />
        <StatCard label="Total Sellers" value={data.totalSellers ?? 0} icon={Store} hint={`Approved: ${data.totalApprovedSellers ?? 0}, Pending: ${data.totalPendingSellers ?? 0}`} />
        <StatCard label="Total Listings" value={data.totalListings ?? 0} icon={Package} hint={`Active: ${data.approvedListings ?? 0}, Pending: ${data.pendingListings ?? 0}, Sold: ${data.soldListings ?? 0}`} />
        <StatCard label="Total Orders" value={data.totalOrders ?? 0} icon={ShoppingBag} />
        <StatCard label="Total Revenue" value={`৳${Math.round(data.revenue ?? 0).toLocaleString("en-BD")}`} icon={Wallet} />
        <StatCard label="Categories" value={data.totalCategories ?? 0} icon={FolderTree} hint={`Seller apps pending: ${data.pendingSellerApplications ?? 0}`} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card className="rounded-[12px] border-slate-200 shadow-sm">
          <CardHeader><CardTitle className="text-base">Listings by category</CardTitle></CardHeader>
          <CardContent>
            {!data.categoryDistribution?.length ? <EmptyState title="No category data" /> : (
              <div className="space-y-2">
                {data.categoryDistribution.map((c, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                    <span className="text-slate-600">{c.categoryName || "Uncategorized"}</span>
                    <span className="font-medium text-[#0F172A]">{c.count ?? 0}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-[12px] border-slate-200 shadow-sm">
          <CardHeader><CardTitle className="text-base">Monthly orders / revenue</CardTitle></CardHeader>
          <CardContent>
            {!data.monthlyOrderTrend?.length ? <EmptyState title="No monthly trend yet" /> : (
              <div className="space-y-2">
                {data.monthlyOrderTrend.map((m, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                    <span className="text-slate-600">{m._id?.month}/{m._id?.year}</span>
                    <span className="font-medium text-[#0F172A]">৳{Math.round(m.revenue || 0).toLocaleString("en-BD")} ({m.orders || 0} orders)</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
