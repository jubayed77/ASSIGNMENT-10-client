"use client";

/** Seller listings (approved seller). Data from GET /listings/seller/me. */
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/action";
import { useRequireApprovedSeller } from "@/lib/guards";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Row = { _id: string; title: string; price: number; status: string; views?: number; createdAt?: string };

export default function SellerListingsPage() {
  useRequireApprovedSeller();
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const load = async () => { setLoading(true); setError(null); try { const res = await apiFetch<{data: Row[]}>("/listings/seller/me"); setItems(Array.isArray(res.data)?res.data:[]);} catch(e){ setError(e instanceof Error?e.message:"Failed to load listings"); } finally { setLoading(false);} };
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount data load.
  useEffect(() => { void load(); }, []);
  const del = async (id: string) => { if(!confirm("Delete this listing?")) return; try { await apiFetch(`/listings/${id}`, {method:"DELETE"}); toast.success("Listing removed"); await load(); } catch(e){ toast.error(e instanceof Error?e.message:"Delete failed"); } };
  if (loading) return <p className="text-sm text-slate-500">Loading listings...</p>;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  return (
    <Card className="rounded-[12px] border-slate-200"><CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-base">My Listings</CardTitle><Button asChild className="bg-[#0F766E] hover:bg-[#115E59]"><Link href="/dashboard/seller/listings/create">Create listing</Link></Button></CardHeader><CardContent>
      {items.length===0 ? <EmptyState title="No listings yet" description="Create your first listing to start selling." /> : (
        <Table><TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead><TableHead>Views</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
          <TableBody>{items.map((l)=> (<TableRow key={l._id}><TableCell className="font-medium">{l.title}</TableCell><TableCell>৳{Math.round(l.price).toLocaleString("en-BD")}</TableCell><TableCell className="capitalize">{l.status}</TableCell><TableCell>{l.views ?? 0}</TableCell><TableCell className="space-x-2"><Button size="sm" variant="outline" asChild><Link href={`/listings/${l._id}`}>View</Link></Button><Button size="sm" variant="outline" className="text-rose-600" onClick={()=>void del(l._id)}>Delete</Button></TableCell></TableRow>))}</TableBody>
        </Table>
      )}
    </CardContent></Card>
  );
}
