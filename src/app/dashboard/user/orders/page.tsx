"use client";

/** User orders (role=user). Data from GET /orders/me. */
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/action";
import { useRequireRole } from "@/lib/guards";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type OrderRow = { _id: string; amount?: number; status?: string; paymentStatus?: string; listing?: { title?: string } };

export default function UserOrdersPage() {
  useRequireRole(["user"]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: OrderRow[] }>("/orders/me");
      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount data load.
  useEffect(() => { void load(); }, []);

  const markDelivered = async (id: string) => {
    try {
      await apiFetch(`/orders/${id}/deliver`, { method: "PATCH" });
      toast.success("Order marked as delivered");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update order");
    }
  };

  if (loading) return <p className="text-sm text-slate-500">Loading orders...</p>;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <Card className="rounded-[12px] border-slate-200 shadow-sm">
      <CardHeader><CardTitle className="text-base">My Orders</CardTitle></CardHeader>
      <CardContent>
        {orders.length === 0 ? (
          <EmptyState title="No orders yet" description="Your orders will appear here after you buy a listing." action={<Button asChild className="bg-[#0F766E] hover:bg-[#115E59]"><Link href="/listings">Browse listings</Link></Button>} />
        ) : (
          <Table>
            <TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Listing</TableHead><TableHead>Amount</TableHead><TableHead>Payment</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
            <TableBody>
              {orders.map((o) => (
                <TableRow key={o._id}>
                  <TableCell className="font-medium">{o._id.slice(-8)}</TableCell>
                  <TableCell>{o.listing?.title || "Listing"}</TableCell>
                  <TableCell>৳{Math.round(Number(o.amount || 0)).toLocaleString("en-BD")}</TableCell>
                  <TableCell className="capitalize">{o.paymentStatus || "-"}</TableCell>
                  <TableCell className="capitalize">{o.status || "-"}</TableCell>
                  <TableCell>
                    {o.status === "shipped" ? (
                      <Button size="sm" variant="outline" onClick={() => void markDelivered(o._id)}>Mark delivered</Button>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
