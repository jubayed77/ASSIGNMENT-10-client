"use client";

/** Seller sales (approved seller). Data from GET /orders/seller/me. */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/action";
import { useRequireApprovedSeller } from "@/lib/guards";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Row = { _id: string; amount?: number; status?: string; paymentStatus?: string; listing?: { title?: string } };

export default function SellerSalesPage() {
  useRequireApprovedSeller();
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const load = async () => { setLoading(true); setError(null); try { const res = await apiFetch<{data: Row[]}>("/orders/seller/me"); setItems(Array.isArray(res.data)?res.data:[]);} catch(e){ setError(e instanceof Error?e.message:"Failed to load sales"); } finally { setLoading(false);} };
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount data load.
  useEffect(() => { void load(); }, []);
  const ship = async (id: string) => { try { await apiFetch(`/orders/${id}/ship`, {method:"PATCH"}); toast.success("Order marked as shipped"); await load(); } catch(e){ toast.error(e instanceof Error?e.message:"Failed"); } };
  if (loading) return <p className="text-sm text-slate-500">Loading sales...</p>;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  return (
    <Card className="rounded-[12px] border-slate-200"><CardHeader><CardTitle className="text-base">My Sales</CardTitle></CardHeader><CardContent>
      {items.length===0 ? <EmptyState title="No sales yet" /> : (
        <Table><TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Listing</TableHead><TableHead>Amount</TableHead><TableHead>Payment</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
          <TableBody>{items.map((o)=> (<TableRow key={o._id}><TableCell>{o._id.slice(-8)}</TableCell><TableCell>{o.listing?.title||"Listing"}</TableCell><TableCell>৳{Math.round(Number(o.amount||0)).toLocaleString("en-BD")}</TableCell><TableCell className="capitalize">{o.paymentStatus}</TableCell><TableCell className="capitalize">{o.status}</TableCell><TableCell>{o.status==="confirmed" && o.paymentStatus==="paid" ? <Button size="sm" variant="outline" onClick={()=>void ship(o._id)}>Mark shipped</Button> : <span className="text-xs text-slate-400">—</span>}</TableCell></TableRow>))}</TableBody>
        </Table>
      )}
    </CardContent></Card>
  );
}
