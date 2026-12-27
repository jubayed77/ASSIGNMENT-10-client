"use client";
/** Admin manage listings. GET /listings/admin/all, PATCH status/feature. */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/action";
import { useRequireRole } from "@/lib/guards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Row = { _id: string; title: string; price: number; status: string; featured?: boolean };

export default function AdminListingsPage() {
  useRequireRole(["admin"]);
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const load = async () => { setLoading(true); try { const res = await apiFetch<{data: Row[]}>("/listings/admin/all"); setItems(Array.isArray(res.data)?res.data:[]);} finally { setLoading(false);} };
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount data load.
  useEffect(()=>{void load();},[]);
  const setStatus = async (id:string,status:string) => { try { await apiFetch(`/listings/${id}/status`, {method:"PATCH", body: JSON.stringify({status})}); toast.success(`Listing ${status}`); await load(); } catch(e){ toast.error(e instanceof Error?e.message:"Failed"); } };
  if (loading) return <p className="text-sm text-slate-500">Loading listings...</p>;
  return <Card className="rounded-[12px] border-slate-200"><CardHeader><CardTitle className="text-base">Manage Listings</CardTitle></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>{items.map(l=>(<TableRow key={l._id}><TableCell>{l.title}</TableCell><TableCell>৳{Math.round(l.price).toLocaleString("en-BD")}</TableCell><TableCell className="capitalize">{l.status}</TableCell><TableCell className="space-x-2">{l.status==="pending" && <><Button size="sm" variant="outline" onClick={()=>void setStatus(l._id,"approved")}>Approve</Button><Button size="sm" variant="outline" className="text-rose-600" onClick={()=>void setStatus(l._id,"rejected")}>Reject</Button></>}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card>;
}
