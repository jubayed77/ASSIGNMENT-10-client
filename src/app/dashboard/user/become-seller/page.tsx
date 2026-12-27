"use client";

/** Become a Seller (role=user). GET /seller-applications/me, POST /seller-applications. */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/action";
import { useRequireRole } from "@/lib/guards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type AppRow = { status?: string; businessName?: string; businessDescription?: string };

export default function BecomeSellerPage() {
  useRequireRole(["user"]);
  const [app, setApp] = useState<AppRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ businessName: "", businessDescription: "", nidOrDocument: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ data: AppRow | null }>("/seller-applications/me");
      setApp(res.data ?? null);
    } catch {
      setApp(null);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount data load.
  useEffect(() => { void load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/seller-applications", { method: "POST", body: JSON.stringify(form) });
      toast.success("Seller application submitted");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to submit application");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-slate-500">Loading...</p>;

  if (app?.status === "pending") {
    return <Card className="max-w-2xl rounded-[12px] border-slate-200"><CardHeader><CardTitle className="text-base">Seller application</CardTitle></CardHeader><CardContent><p className="text-sm text-slate-700">Your application is pending admin review.</p><p className="mt-2 text-sm text-slate-500">Business: {app.businessName}</p></CardContent></Card>;
  }
  if (app?.status === "approved") {
    return <Card className="max-w-2xl rounded-[12px] border-slate-200"><CardHeader><CardTitle className="text-base">Seller application</CardTitle></CardHeader><CardContent><p className="text-sm text-emerald-700">Approved. Please log out and log in again if your seller dashboard is not visible yet.</p></CardContent></Card>;
  }

  return (
    <Card className="max-w-2xl rounded-[12px] border-slate-200">
      <CardHeader><CardTitle className="text-base">Become a Seller</CardTitle></CardHeader>
      <CardContent>
        {app?.status === "rejected" && <p className="mb-4 text-sm text-rose-600">Your previous application was rejected. You can apply again.</p>}
        <form onSubmit={submit} className="space-y-4">
          <div><label className="mb-1 block text-sm font-medium">Business name</label><Input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} required /></div>
          <div><label className="mb-1 block text-sm font-medium">Business description</label><Input value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} required /></div>
          <div><label className="mb-1 block text-sm font-medium">NID / Document reference</label><Input value={form.nidOrDocument} onChange={(e) => setForm({ ...form, nidOrDocument: e.target.value })} required /></div>
          <Button type="submit" disabled={saving} className="bg-[#0F766E] hover:bg-[#115E59]">{saving ? "Submitting..." : "Submit application"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
