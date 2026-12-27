"use client";

/**
 * Shared profile editor for every role (buyer / seller / admin).
 * GET  /users/me  → load
 * PATCH /users/me → save (name, phone, address, profile image, + business fields for sellers)
 * After save, refreshUser() syncs the name/avatar into the navbar and sidebar.
 */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, Save, RotateCcw, LoaderCircle, Mail, ShieldCheck, Store, UserRound } from "lucide-react";
import { apiFetch, safeImageSrc } from "@/lib/action";
import { useAuth } from "@/lib/auth-context";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/auth/FormField";

type Me = {
  name?: string;
  email?: string;
  profileImage?: string;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
};

type ProfileFormProps = {
  /** Show business name/description fields (sellers only). */
  showBusiness?: boolean;
  title?: string;
  description?: string;
};

const EMPTY: Me = {};

export function ProfileForm({ showBusiness = false, title = "Profile Settings", description }: ProfileFormProps) {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState<Me>(EMPTY);
  const [initial, setInitial] = useState<Me>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      // Authenticated Express route (Bearer JWT): returns the fresh DB user.
      const res = await apiFetch<{ data: Me }>("/users/me");
      if (res.data) {
        setForm(res.data);
        setInitial(res.data);
      }
    } catch (e) {
      // Fallback to auth context values so the form still renders.
      const fallback: Me = {
        name: user?.name,
        email: user?.email,
        profileImage: user?.profileImage,
        phone: user?.phone,
        address: user?.address,
        businessName: user?.businessName,
        businessDescription: user?.businessDescription,
      };
      setForm(fallback);
      setInitial(fallback);
      setLoadError(e instanceof Error ? e.message : "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount profile load.
    void load();
  }, []);

  const set = (key: keyof Me, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const nameValid = (form.name ?? "").trim().length >= 2;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameValid) {
      toast.error("Name must be at least 2 characters");
      return;
    }
    setSaving(true);
    try {
      const body: Record<string, string> = {
        name: form.name!.trim(),
        profileImage: (form.profileImage ?? "").trim(),
        phone: (form.phone ?? "").trim(),
        address: (form.address ?? "").trim(),
      };
      if (showBusiness) {
        body.businessName = (form.businessName ?? "").trim();
        body.businessDescription = (form.businessDescription ?? "").trim();
      }
      // Authenticated Express route (Bearer JWT): updates the current user only.
      const res = await apiFetch<{ data: Me }>("/users/me", { method: "PATCH", body: JSON.stringify(body) });
      const next = res.data ?? form;
      setForm(next);
      setInitial(next);
      await refreshUser();
      toast.success("Profile updated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setForm(initial);
    toast.info("Changes discarded");
  };

  const initials = (form.name || user?.name || "?").trim().slice(0, 2).toUpperCase();
  const roleBadge =
    user?.role === "admin"
      ? { label: "Admin", className: "bg-rose-50 text-rose-600 ring-rose-200", icon: ShieldCheck }
      : user?.role === "seller"
        ? { label: user.sellerStatus === "approved" ? "Verified seller" : "Seller", className: "bg-teal-50 text-[#0F766E] ring-teal-200", icon: Store }
        : { label: "Buyer", className: "bg-amber-50 text-amber-700 ring-amber-200", icon: UserRound };

  if (loading) {
    return (
      <Card className="max-w-3xl rounded-2xl border-slate-200 shadow-sm">
        <CardHeader className="space-y-3">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-4 w-72" />
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-56" />
            </div>
          </div>
          {Array.from({ length: showBusiness ? 6 : 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
          <Skeleton className="h-11 w-36 rounded-xl" />
        </CardContent>
      </Card>
    );
  }

  if (loadError) {
    return (
      <Card className="max-w-3xl rounded-2xl border-slate-200 shadow-sm">
        <CardContent className="flex flex-col items-center justify-center gap-4 p-10 text-center">
          <div>
            <p className="font-heading text-lg font-semibold text-[#0F172A]">Couldn&apos;t load your profile</p>
            <p className="mt-1 text-sm text-slate-500">{loadError}</p>
          </div>
          <Button variant="outline" onClick={() => void load()}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-3xl rounded-2xl border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="font-heading text-base font-semibold text-[#0F172A]">{title}</CardTitle>
        {description ? (
          <CardDescription>{description}</CardDescription>
        ) : (
          <CardDescription>Update your personal information. Your name shows across the site.</CardDescription>
        )}
      </CardHeader>
      <CardContent>
        {/* Summary */}
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
          <Avatar className="h-16 w-16 border-2 border-white shadow-sm">
            <AvatarImage src={safeImageSrc(form.profileImage || user?.profileImage, "") || undefined} alt={form.name || "Profile"} />
            <AvatarFallback className="bg-teal-50 text-base font-semibold text-[#0F766E]">{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 font-heading text-lg font-semibold text-[#0F172A]">
              {form.name || "Unnamed"}
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${roleBadge.className}`}
              >
                <roleBadge.icon className="h-3 w-3" />
                {roleBadge.label}
              </span>
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-slate-500">
              <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              {form.email || user?.email || "—"}
            </p>
          </div>
          {dirty && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 ring-1 ring-amber-200">
              <BadgeCheck className="h-3.5 w-3.5" />
              Unsaved changes
            </span>
          )}
        </div>

        <form onSubmit={save} className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Full name"
              htmlFor="profile-name"
              required
              error={form.name !== undefined && !nameValid ? "At least 2 characters" : undefined}
            >
              <Input
                id="profile-name"
                value={form.name ?? ""}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Your name"
                autoComplete="name"
              />
            </FormField>
            <FormField label="Email address" htmlFor="profile-email" helperText="Email can't be changed here.">
              <Input id="profile-email" value={form.email ?? ""} disabled className="bg-slate-50" />
            </FormField>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Phone" htmlFor="profile-phone">
              <Input
                id="profile-phone"
                value={form.phone ?? ""}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
                autoComplete="tel"
              />
            </FormField>
            <FormField label="Address" htmlFor="profile-address">
              <Input
                id="profile-address"
                value={form.address ?? ""}
                onChange={(e) => set("address", e.target.value)}
                placeholder="City, Bangladesh"
                autoComplete="street-address"
              />
            </FormField>
          </div>

          <FormField
            label="Profile image URL"
            htmlFor="profile-image"
            helperText="Paste an image link — the preview updates as you type."
          >
            <Input
              id="profile-image"
              value={form.profileImage ?? ""}
              onChange={(e) => set("profileImage", e.target.value)}
              placeholder="https://example.com/photo.jpg"
            />
          </FormField>

          {showBusiness && (
            <>
              <FormField label="Business name" htmlFor="profile-business">
                <Input
                  id="profile-business"
                  value={form.businessName ?? ""}
                  onChange={(e) => set("businessName", e.target.value)}
                  placeholder="Your shop or brand name"
                />
              </FormField>
              <FormField label="Business description" htmlFor="profile-business-desc">
                <Textarea
                  id="profile-business-desc"
                  rows={3}
                  value={form.businessDescription ?? ""}
                  onChange={(e) => set("businessDescription", e.target.value)}
                  placeholder="What do you sell?"
                  className="resize-y"
                />
              </FormField>
            </>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
            <Button
              type="submit"
              disabled={saving || !dirty || !nameValid}
              className="rounded-xl bg-[#0F766E] px-5 hover:bg-[#115E59] disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save changes
                </>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={reset} disabled={saving || !dirty} className="rounded-xl">
              <RotateCcw className="mr-2 h-4 w-4" />
              Discard
            </Button>
            <p className="text-xs text-slate-400">Name and contact info appear on your public activity.</p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
