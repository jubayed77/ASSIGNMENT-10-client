"use client";
/** Admin manage reviews. GET /reviews/admin/all, DELETE /reviews/admin/:id. */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/action";
import { useRequireRole } from "@/lib/guards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Row = { _id:string; rating:number; comment:string; reviewer?:{name?:string}; listing?:{title?:string} };

export default function AdminReviewsPage() {
  useRequireRole(["admin"]);
  const [items, setItems] = useState<Row[]>([]);
  const load = async () => { const res = await apiFetch<{data: Row[]}>("/reviews/admin/all"); setItems(Array.isArray(res.data)?res.data:[]); };
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount data load.
  useEffect(()=>{void load().catch(()=>{});},[]);
  const remove = async (id:string) => { try { await apiFetch(`/reviews/admin/${id}`, {method:"DELETE"}); toast.success("Review removed"); await load(); } catch(e){ toast.error(e instanceof Error?e.message:"Failed"); } };
  return <Card className="rounded-[12px] border-slate-200"><CardHeader><CardTitle className="text-base">Manage Reviews</CardTitle></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Listing</TableHead><TableHead>Reviewer</TableHead><TableHead>Rating</TableHead><TableHead>Comment</TableHead><TableHead>Action</TableHead></TableRow></TableHeader><TableBody>{items.map(r=>(<TableRow key={r._id}><TableCell>{r.listing?.title||"Listing"}</TableCell><TableCell>{r.reviewer?.name||"User"}</TableCell><TableCell>{r.rating}/5</TableCell><TableCell className="max-w-[300px] truncate">{r.comment}</TableCell><TableCell><Button size="sm" variant="outline" className="text-rose-600" onClick={()=>void remove(r._id)}>Delete</Button></TableCell></TableRow>))}</TableBody></Table></CardContent></Card>;
}
