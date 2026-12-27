"use client";
/** Admin transactions. GET /payments/admin/all. Method label is Card-only (other methods removed from UI). */
import { useEffect, useState } from "react";
import { apiFetch, PAYMENT_METHOD_LABEL } from "@/lib/action";
import { useRequireRole } from "@/lib/guards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Row = { _id:string; transactionId?:string; amount?:number; method?:string; status?:string; createdAt?:string };

export default function AdminTransactionsPage() {
  useRequireRole(["admin"]);
  const [items, setItems] = useState<Row[]>([]);
  useEffect(()=>{ (async()=>{ const res = await apiFetch<{data: Row[]}>("/payments/admin/all"); setItems(Array.isArray(res.data)?res.data:[]); })().catch(()=>{}); },[]);
  return <Card className="rounded-[12px] border-slate-200"><CardHeader><CardTitle className="text-base">Transactions</CardTitle></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Txn ID</TableHead><TableHead>Amount</TableHead><TableHead>Method</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>{items.map(p=>(<TableRow key={p._id}><TableCell>{p.transactionId||p._id.slice(-8)}</TableCell><TableCell>৳{Math.round(Number(p.amount||0)).toLocaleString("en-BD")}</TableCell><TableCell>{PAYMENT_METHOD_LABEL}</TableCell><TableCell className="capitalize">{p.status}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card>;
}
