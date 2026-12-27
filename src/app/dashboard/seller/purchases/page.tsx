"use client";

/** Seller purchases (approved seller). Uses GET /orders/me (same as buyer flow). */
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/action";
import { useRequireApprovedSeller } from "@/lib/guards";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Row = { _id: string; amount?: number; status?: string; paymentStatus?: string; listing?: { title?: string } };

export default function SellerPurchasesPage() {
  useRequireApprovedSeller();
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const load = async () => { setLoading(true); setError(null); try { const res = await apiFetch<{data: Row[]}>("/orders/me"); setItems(Array.isArray(res.data)?res.data:[]);} catch(e){ setError(e instanceof Error?e.message:"Failed to load purchases"); } finally { setLoading(false);} };
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount data load.
  useEffect(() => { void load(); }, []);
  if (loading) return <p className="text-sm text-slate-500">Loading...</p>;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  return (<Card className="rounded-[12px] border-slate-200"><CardHeader><CardTitle className="text-base">My Purchases</CardTitle></CardHeader><CardContent>{items.length===0 ? <EmptyState title="No purchases yet" /> : (<Table><TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Listing</TableHead><TableHead>Amount</TableHead><TableHead>Payment</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>{items.map((o)=> (<TableRow key={o._id}><TableCell>{o._id.slice(-8)}</TableCell><TableCell>{o.listing?.title||"Listing"}</TableCell><TableCell>৳{Math.round(Number(o.amount||0)).toLocaleString("en-BD")}</TableCell><TableCell className="capitalize">{o.paymentStatus}</TableCell><TableCell className="capitalize">{o.status}</TableCell></TableRow>))}</TableBody></Table>)}</CardContent></Card>);
}
