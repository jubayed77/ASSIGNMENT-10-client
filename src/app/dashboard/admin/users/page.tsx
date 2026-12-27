"use client";
/** Admin manage users. GET /users/admin/all, PATCH ban/promote. */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/action";
import { useRequireRole } from "@/lib/guards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Row = { _id: string; name: string; email: string; role: string; sellerStatus?: string; banned?: boolean };

export default function AdminUsersPage() {
  useRequireRole(["admin"]);
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const load = async () => { setLoading(true); try { const res = await apiFetch<{data: Row[]}>("/users/admin/all"); setItems(Array.isArray(res.data)?res.data:[]);} finally { setLoading(false);} };
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount data load.
  useEffect(()=>{void load();},[]);
  const ban = async (id:string, banned:boolean) => { try { await apiFetch(`/users/admin/${id}/ban`, {method:"PATCH", body: JSON.stringify({banned})}); toast.success(banned?"User banned":"User unbanned"); await load(); } catch(e){ toast.error(e instanceof Error?e.message:"Failed"); } };
  if (loading) return <p className="text-sm text-slate-500">Loading users...</p>;
  return <Card className="rounded-[12px] border-slate-200"><CardHeader><CardTitle className="text-base">Manage Users</CardTitle></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader><TableBody>{items.map(u=>(<TableRow key={u._id}><TableCell>{u.name}</TableCell><TableCell>{u.email}</TableCell><TableCell className="capitalize">{u.role}</TableCell><TableCell>{u.banned?"Banned":(u.sellerStatus||"active")}</TableCell><TableCell><Button size="sm" variant="outline" onClick={()=>void ban(u._id,!u.banned)}>{u.banned?"Unban":"Ban"}</Button></TableCell></TableRow>))}</TableBody></Table></CardContent></Card>;
}
