"use client";

/**
 * Create listing (approved seller). Categories from GET /categories, submit POST /listings.
 *
 * Category select passes Base UI's `items` prop — without it the trigger renders
 * the raw MongoDB ObjectId instead of the category name.
 */
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { RefreshCcw } from "lucide-react";
import { apiFetch, fetchCategories } from "@/lib/api";
import { useRequireApprovedSeller } from "@/lib/guards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Category } from "@/lib/types";

type CategoryState = "loading" | "ready" | "error";

export default function CreateListingPage() {
  useRequireApprovedSeller();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryState, setCategoryState] = useState<CategoryState>("loading");
  const [categoryTouched, setCategoryTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title:"", description:"", price:"", categoryId:"", condition:"Used", location:"", imageUrl:"" });

  const loadCategories = async () => {
    setCategoryState("loading");
    try {
      const items = await fetchCategories();
      setCategories(items);
      setCategoryState("ready");
    } catch {
      setCategoryState("error");
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount category load.
    void loadCategories();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Field-specific messages — the API would only answer "Invalid id"/"Validation failed".
    if (form.title.trim().length < 3) { toast.error("Title must be at least 3 characters"); return; }
    if (form.description.trim().length < 10) { toast.error("Description must be at least 10 characters"); return; }
    if (!(Number(form.price) > 0)) { toast.error("Enter a valid price"); return; }
    if (form.location.trim().length < 2) { toast.error("Enter a location"); return; }
    if (!form.categoryId) { setCategoryTouched(true); toast.error("Please select a category"); return; }

    setSaving(true);
    try {
      await apiFetch("/listings", { method:"POST", body: JSON.stringify({ title: form.title.trim(), description: form.description.trim(), price: Number(form.price), categoryId: form.categoryId, condition: form.condition, location: form.location.trim(), images: form.imageUrl.trim() ? [form.imageUrl.trim()] : [] }) });
      toast.success("Listing submitted for admin review");
      router.push("/dashboard/seller/listings");
    } catch(e){ toast.error(e instanceof Error?e.message:"Failed to create listing"); }
    finally { setSaving(false); }
  };

  const categoryPlaceholder =
    categoryState === "loading" ? "Loading categories..."
    : categoryState === "error" ? "Couldn't load categories"
    : categories.length === 0 ? "No categories available"
    : "Select category";

  return (
    <Card className="max-w-2xl rounded-[12px]">
      <CardHeader>
        <CardTitle className="text-base">Create Listing</CardTitle>
        <CardDescription>Your listing is reviewed by an admin before it goes live.</CardDescription>
      </CardHeader>
      <CardContent>
      <form onSubmit={submit} className="space-y-4">
        <div><label htmlFor="listing-title" className="mb-1 block text-sm font-medium">Title</label><Input id="listing-title" value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} required /></div>
        <div><label htmlFor="listing-description" className="mb-1 block text-sm font-medium">Description</label><Textarea id="listing-description" value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} required /></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><label htmlFor="listing-price" className="mb-1 block text-sm font-medium">Price (৳)</label><Input id="listing-price" type="number" min="1" value={form.price} onChange={(e)=>setForm({...form,price:e.target.value})} required /></div>
          <div><label htmlFor="listing-location" className="mb-1 block text-sm font-medium">Location</label><Input id="listing-location" value={form.location} onChange={(e)=>setForm({...form,location:e.target.value})} required /></div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="listing-category" className="mb-1 block text-sm font-medium">
              Category <span className="text-rose-500">*</span>
            </label>
            <Select
              value={form.categoryId}
              items={categories.map((c) => ({ value: c.id, label: c.name }))}
              onValueChange={(v)=>{ if(typeof v==="string"){ setForm({...form,categoryId:v}); setCategoryTouched(true); } }}
              disabled={categoryState !== "ready"}
            >
              <SelectTrigger
                id="listing-category"
                className="w-full"
                aria-invalid={categoryTouched && !form.categoryId ? true : undefined}
              >
                <SelectValue placeholder={categoryPlaceholder} />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c)=>(
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {categoryState === "error" && (
              <button
                type="button"
                onClick={() => void loadCategories()}
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
              >
                <RefreshCcw className="h-3 w-3" />
                Retry loading categories
              </button>
            )}
            {categoryState === "ready" && categories.length === 0 && (
              <p className="mt-1.5 text-xs text-slate-500">No categories yet — ask an admin to add one first.</p>
            )}
            {categoryTouched && !form.categoryId && (
              <p className="mt-1.5 text-xs text-rose-600">Please select a category</p>
            )}
          </div>
          <div>
            <label htmlFor="listing-condition" className="mb-1 block text-sm font-medium">Condition</label>
            <Select value={form.condition} onValueChange={(v)=>{ if(typeof v==="string") setForm({...form,condition:v}); }}>
              <SelectTrigger id="listing-condition" className="w-full"><SelectValue placeholder="Condition" /></SelectTrigger>
              <SelectContent>{["New","Like New","Used","Refurbished"].map((c)=><SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        <div><label htmlFor="listing-image" className="mb-1 block text-sm font-medium">Image URL</label><Input id="listing-image" value={form.imageUrl} onChange={(e)=>setForm({...form,imageUrl:e.target.value})} placeholder="https://..." /></div>
        <Button type="submit" disabled={saving} className="bg-[#0F766E] hover:bg-[#115E59]">{saving?"Submitting...":"Submit for review"}</Button>
      </form>
      </CardContent>
    </Card>
  );
}
