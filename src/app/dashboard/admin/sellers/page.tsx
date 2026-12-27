"use client";

/**
 * Admin → Sellers board: three separate lists (Pending / Approved / Cancelled)
 * built from the database — both seller applications and users who registered
 * directly as sellers (no application doc).
 *
 * GET  /seller-applications/admin/board → { pending, approved, rejected }
 * Actions:
 *   kind "application" → PATCH /seller-applications/admin/:id/review
 *   kind "user"        → PATCH /users/admin/:id/seller-status
 * Both accept status = pending | approved | rejected (free movement):
 *   pending    → approve | cancel
 *   approved   → move to pending | cancel
 *   cancelled  → move to pending | approve
 */
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Check, Clock, Undo2, X } from "lucide-react";
import { apiFetch } from "@/lib/action";
import { useRequireRole } from "@/lib/guards";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

type Status = "pending" | "approved" | "rejected";

type BoardEntry = {
  id: string;
  kind: "application" | "user";
  status: Status;
  businessName?: string;
  businessDescription?: string;
  createdAt?: string | null;
  user: { name?: string; email?: string; profileImage?: string };
};

type Board = Record<Status, BoardEntry[]>;

const TABS: { key: Status; label: string; icon: typeof Clock; active: string; text: string }[] = [
  { key: "pending", label: "Pending", icon: Clock, active: "bg-amber-500 text-white ring-amber-500", text: "text-amber-700" },
  { key: "approved", label: "Approved", icon: Check, active: "bg-emerald-600 text-white ring-emerald-600", text: "text-emerald-700" },
  { key: "rejected", label: "Cancelled", icon: X, active: "bg-rose-500 text-white ring-rose-500", text: "text-rose-700" },
];

const STATUS_BADGE: Record<Status, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-rose-200 bg-rose-50 text-rose-700",
};

const STATUS_LABEL: Record<Status, string> = {
  pending: "pending",
  approved: "approved",
  rejected: "cancelled",
};

const EMPTY_COPY: Record<Status, { title: string; description: string }> = {
  pending: {
    title: "No pending sellers",
    description: "Sellers awaiting approval — from applications or direct registration — will appear here.",
  },
  approved: {
    title: "No approved sellers",
    description: "Once you approve a seller, they will appear here.",
  },
  rejected: {
    title: "No cancelled sellers",
    description: "Cancelled sellers appear here and can be moved back to pending or approved.",
  },
};

const EMPTY_BOARD: Board = { pending: [], approved: [], rejected: [] };

function normalizeEntry(raw: unknown, fallbackStatus: Status): BoardEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const status = r.status as Status;
  const user = (r.user ?? {}) as Record<string, unknown>;
  return {
    id: String(r.id ?? r._id ?? ""),
    kind: r.kind === "user" ? "user" : "application",
    status: status === "approved" || status === "rejected" ? status : fallbackStatus,
    businessName: typeof r.businessName === "string" ? r.businessName : "",
    businessDescription: typeof r.businessDescription === "string" ? r.businessDescription : "",
    createdAt: typeof r.createdAt === "string" ? r.createdAt : null,
    user: {
      name: typeof user.name === "string" ? user.name : "",
      email: typeof user.email === "string" ? user.email : "",
      profileImage: typeof user.profileImage === "string" ? user.profileImage : "",
    },
  };
}

function normalizeBoard(raw: unknown): Board {
  if (!raw || typeof raw !== "object") return EMPTY_BOARD;
  const r = raw as Record<string, unknown>;
  const pick = (key: Status) =>
    Array.isArray(r[key])
      ? (r[key] as unknown[]).map((e) => normalizeEntry(e, key)).filter((e): e is BoardEntry => Boolean(e && e.id))
      : [];
  return { pending: pick("pending"), approved: pick("approved"), rejected: pick("rejected") };
}

function formatDate(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function AdminSellersPage() {
  useRequireRole(["admin"]);
  const [board, setBoard] = useState<Board>(EMPTY_BOARD);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [tab, setTab] = useState<Status>("pending");

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: unknown }>("/seller-applications/admin/board");
      setBoard(normalizeBoard(res.data));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load sellers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount dashboard load.
    void load();
  }, []);

  const move = async (entry: BoardEntry, status: Status) => {
    setWorkingId(entry.id);
    try {
      const path =
        entry.kind === "application"
          ? `/seller-applications/admin/${entry.id}/review`
          : `/users/admin/${entry.id}/seller-status`;
      await apiFetch(path, { method: "PATCH", body: JSON.stringify({ status }) });
      const msg =
        status === "approved"
          ? "Seller approved"
          : status === "rejected"
            ? "Seller cancelled"
            : "Seller moved back to pending";
      toast.success(msg);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update seller");
    } finally {
      setWorkingId(null);
    }
  };

  const counts = useMemo(
    () => ({ pending: board.pending.length, approved: board.approved.length, rejected: board.rejected.length }),
    [board]
  );
  const rows = board[tab];

  return (
    <Card className="rounded-[12px] border-slate-200 shadow-sm">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-base">Sellers</CardTitle>
          <p className="mt-1 text-sm text-slate-500">
            Pending, approved and cancelled sellers from the database — approve, cancel or move between lists.
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Seller status">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition-colors",
                tab === t.key ? t.active : cn("bg-white ring-slate-200 hover:bg-slate-50", t.text)
              )}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                  tab === t.key ? "bg-white/25 text-white" : "bg-slate-100 text-slate-600"
                )}
              >
                {counts[t.key]}
              </span>
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={() => void load()} />
        ) : rows.length === 0 ? (
          <EmptyState title={EMPTY_COPY[tab].title} description={EMPTY_COPY[tab].description} />
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[760px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Seller</TableHead>
                  <TableHead>Business</TableHead>
                  <TableHead>Since</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((entry) => {
                  const busy = workingId === entry.id;
                  const business = entry.businessName || (entry.kind === "user" ? "Direct registration" : "—");
                  return (
                    <TableRow key={`${entry.kind}-${entry.id}`}>
                      <TableCell>
                        <div className="font-medium text-slate-900">{entry.user.name || "User"}</div>
                        <div className="text-xs text-slate-500">{entry.user.email || "-"}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-slate-800">{business}</div>
                        {entry.businessDescription ? (
                          <div className="max-w-[280px] truncate text-xs text-slate-500">{entry.businessDescription}</div>
                        ) : null}
                      </TableCell>
                      <TableCell className="text-sm text-slate-500">{formatDate(entry.createdAt)}</TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Badge variant="outline" className={cn("w-fit", STATUS_BADGE[entry.status])}>
                            {STATUS_LABEL[entry.status]}
                          </Badge>
                          <span className="text-[10px] uppercase tracking-wide text-slate-400">
                            {entry.kind === "user" ? "registered" : "application"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap justify-end gap-2">
                          {entry.status !== "approved" && (
                            <Button
                              size="sm"
                              className="bg-[#0F766E] hover:bg-[#115E59]"
                              disabled={busy}
                              onClick={() => void move(entry, "approved")}
                            >
                              <Check className="mr-1 h-3.5 w-3.5" />
                              {busy ? "Saving..." : "Approve"}
                            </Button>
                          )}
                          {entry.status !== "pending" && (
                            <Button size="sm" variant="outline" disabled={busy} onClick={() => void move(entry, "pending")}>
                              <Undo2 className="mr-1 h-3.5 w-3.5" />
                              {busy ? "Saving..." : "To Pending"}
                            </Button>
                          )}
                          {entry.status !== "rejected" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                              disabled={busy}
                              onClick={() => void move(entry, "rejected")}
                            >
                              <X className="mr-1 h-3.5 w-3.5" />
                              {busy ? "Saving..." : "Cancel"}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
