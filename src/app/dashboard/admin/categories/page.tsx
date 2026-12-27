"use client";
/** Admin manage categories. CRUD via /categories. */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/action";
import { useRequireRole } from "@/lib/guards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Row = { _id: string; name: string; description?: string; isActive?: boolean };

export default function AdminCategoriesPage() {
  useRequireRole(["admin"]);
  const [items, setItems] = useState<Row[]>([]);
  const [name, setName] = useState("");
  const load = async () => { const res = await apiFetch<{data: Row[]}>("/categories"); setItems(Array.isArray(res.data)?res.data:[]); };
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount data load.
  useEffect(()=>{void load().catch(()=>{});},[]);
  const create = async () => { if(!name.trim()) return; try { await apiFetch("/categories", {method:"POST", body: JSON.stringify({name, description:"", image:"", isActive:true})}); setName(""); toast.success("Category created"); await load(); } catch(e){ toast.error(e instanceof Error?e.message:"Failed"); } };
  const remove = async (id:string) => { try { await apiFetch(`/categories/${id}`, {method:"DELETE"}); toast.success("Category deleted"); await load(); } catch(e){ toast.error(e instanceof Error?e.message:"Delete failed"); } };
  return <Card className="rounded-[12px] border-slate-200"><CardHeader><CardTitle className="text-base">Manage Categories</CardTitle></CardHeader><CardContent className="space-y-4"><div className="flex gap-2"><Input value={name} onChange={(e)=>setName(e.target.value)} placeholder="New category name" /><Button onClick={()=>void create()} className="bg-[#0F766E] hover:bg-[#115E59]">Add</Button></div><Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Active</TableHead><TableHead>Action</TableHead></TableRow></TableHeader><TableBody>{items.map(c=>(<TableRow key={c._id}><TableCell>{c.name}</TableCell><TableCell>{c.isActive===false?"No":"Yes"}</TableCell><TableCell><Button size="sm" variant="outline" className="text-rose-600" onClick={()=>void remove(c._id)}>Delete</Button></TableCell></TableRow>))}</TableBody></Table></CardContent></Card>;
}
