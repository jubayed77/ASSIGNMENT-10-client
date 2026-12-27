"use client";
/** Admin manage orders. GET /orders/admin/all. */
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/action";
import { useRequireRole } from "@/lib/guards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Row = { _id: string; amount?: number; status?: string; paymentStatus?: string; listing?: { title?: string } };

export default function AdminOrdersPage() {
  useRequireRole(["admin"]);
  const [items, setItems] = useState<Row[]>([]);
  useEffect(()=>{ (async()=>{ const res = await apiFetch<{data: Row[]}>("/orders/admin/all"); setItems(Array.isArray(res.data)?res.data:[]); })().catch(()=>{}); },[]);
  return <Card className="rounded-[12px] border-slate-200"><CardHeader><CardTitle className="text-base">Manage Orders</CardTitle></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Listing</TableHead><TableHead>Amount</TableHead><TableHead>Payment</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>{items.map(o=>(<TableRow key={o._id}><TableCell>{o._id.slice(-8)}</TableCell><TableCell>{o.listing?.title||"Listing"}</TableCell><TableCell>৳{Math.round(Number(o.amount||0)).toLocaleString("en-BD")}</TableCell><TableCell className="capitalize">{o.paymentStatus}</TableCell><TableCell className="capitalize">{o.status}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card>;
}
