"use client";

/** Create listing (approved seller). Categories from GET /categories/public, submit POST /listings. */
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiFetch, fetchCategories } from "@/lib/api";
import { useRequireApprovedSeller } from "@/lib/guards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Category } from "@/lib/types";

export default function CreateListingPage() {
  useRequireApprovedSeller();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title:"", description:"", price:"", categoryId:"", condition:"Used", location:"", imageUrl:"" });

  useEffect(() => { fetchCategories().then(setCategories).catch(()=>setCategories([])); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/listings", { method:"POST", body: JSON.stringify({ title: form.title, description: form.description, price: Number(form.price), categoryId: form.categoryId, condition: form.condition, location: form.location, images: form.imageUrl ? [form.imageUrl] : [] }) });
      toast.success("Listing submitted for admin review");
      router.push("/dashboard/seller/listings");
    } catch(e){ toast.error(e instanceof Error?e.message:"Failed to create listing"); }
    finally { setSaving(false); }
  };

  return (
    <Card className="max-w-2xl rounded-[12px] border-slate-200"><CardHeader><CardTitle className="text-base">Create Listing</CardTitle></CardHeader><CardContent>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="mb-1 block text-sm font-medium">Title</label><Input value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} required /></div>
        <div><label className="mb-1 block text-sm font-medium">Description</label><Textarea value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} required /></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><label className="mb-1 block text-sm font-medium">Price (৳)</label><Input type="number" min="1" value={form.price} onChange={(e)=>setForm({...form,price:e.target.value})} required /></div>
          <div><label className="mb-1 block text-sm font-medium">Location</label><Input value={form.location} onChange={(e)=>setForm({...form,location:e.target.value})} required /></div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><label className="mb-1 block text-sm font-medium">Category</label>
            <Select value={form.categoryId} onValueChange={(v)=>{ if(typeof v==="string") setForm({...form,categoryId:v}); }}>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>{categories.map((c)=><SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><label className="mb-1 block text-sm font-medium">Condition</label>
            <Select value={form.condition} onValueChange={(v)=>{ if(typeof v==="string") setForm({...form,condition:v}); }}>
              <SelectTrigger><SelectValue placeholder="Condition" /></SelectTrigger>
              <SelectContent>{["New","Like New","Used","Refurbished"].map((c)=><SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        <div><label className="mb-1 block text-sm font-medium">Image URL</label><Input value={form.imageUrl} onChange={(e)=>setForm({...form,imageUrl:e.target.value})} placeholder="https://..." /></div>
        <Button type="submit" disabled={saving} className="bg-[#0F766E] hover:bg-[#115E59]">{saving?"Submitting...":"Submit for review"}</Button>
      </form>
    </CardContent></Card>
  );
}
