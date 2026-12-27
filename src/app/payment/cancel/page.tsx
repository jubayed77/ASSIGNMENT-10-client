"use client";

/**
 * Payment cancelled page (/payment/cancel?orderId=...).
 * The mock gateway's "cancel" path lands here. No money is taken — the order
 * stays unpaid and the buyer can restart checkout, open their orders, or keep
 * shopping.
 */
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, RefreshCcw, ShoppingBag, XCircle } from "lucide-react";
import { toast } from "sonner";
import { createCheckoutSession, fetchOrderById, type OrderDetail } from "@/lib/action";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PaymentShell } from "@/components/payment/payment-shell";
import { PriceTag } from "@/components/listings/PriceTag";

function shortId(id: string) {
  return id.length > 12 ? `${id.slice(0, 6)}…${id.slice(-6)}` : id;
}

function CancelContent() {
  const params = useSearchParams();
  const orderId = params.get("orderId") ?? "";

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [restarting, setRestarting] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    // Fetch order + payment on mount (order ID comes from the checkout redirect).
    (async () => {
      try {
        const detail = await fetchOrderById(orderId);
        // Paid already (stale cancel link) → show the success page instead.
        if (detail.paymentStatus === "paid") {
          window.location.replace(`/payment/success?orderId=${encodeURIComponent(orderId)}`);
          return;
        }
        setOrder(detail);
      } catch {
        // Order details are optional here — the page still works without them.
      } finally {
        setLoading(false);
      }
    })();
  }, [orderId]);

  const handleRetry = async () => {
    if (restarting || !order) return;
    setRestarting(true);
    try {
      const checkout = await createCheckoutSession(order.id);
      if (!checkout.checkoutUrl) throw new Error("Could not restart checkout. Please try again.");
      window.location.assign(checkout.checkoutUrl);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not restart payment.");
      setRestarting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm"
    >
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-rose-50 text-rose-400 ring-4 ring-rose-100">
        <XCircle className="h-8 w-8" />
      </div>

      <h1 className="mt-5 font-heading text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
        Payment cancelled
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        No money was taken — your order is still waiting. You can restart the payment whenever you&apos;re ready.
      </p>

      {/* Order mini-summary (optional — shown once loaded) */}
      {loading ? (
        <div className="mx-auto mt-5 max-w-sm">
          <Skeleton className="h-16 w-full rounded-2xl" />
        </div>
      ) : order ? (
        <div className="mx-auto mt-5 flex max-w-sm items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-left">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#0F172A]">
              {order.listing?.title || "Marketplace order"}
            </p>
            <p className="mt-0.5 font-mono text-xs text-slate-500">#{shortId(order.id)}</p>
          </div>
          <PriceTag price={order.amount} size="md" />
        </div>
      ) : (
        orderId && (
          <p className="mt-4 font-mono text-xs text-slate-400">Order #{shortId(orderId)}</p>
        )
      )}

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button
          onClick={() => void handleRetry()}
          disabled={restarting || loading || !order}
          className="rounded-xl bg-[#0F766E] px-6 hover:bg-[#115E59] disabled:opacity-70"
        >
          {restarting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Redirecting...
            </>
          ) : (
            <>
              <RefreshCcw className="mr-2 h-4 w-4" />
              Try payment again
            </>
          )}
        </Button>
        <Button asChild variant="outline" className="rounded-xl px-6">
          <Link href="/dashboard/user/orders">
            <ShoppingBag className="mr-2 h-4 w-4" />
            View my orders
          </Link>
        </Button>
        <Button asChild variant="ghost" className="rounded-xl px-6 text-slate-600">
          <Link href="/browse">
            Continue shopping
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      <p className="mt-6 text-xs text-slate-400">
        Unpaid orders can be paid later from{" "}
        <Link href="/dashboard/user/orders" className="font-medium text-[#0F766E] hover:underline">
          My Orders
        </Link>
        .
      </p>
    </motion.div>
  );
}

export default function PaymentCancelPage() {
  return (
    <PaymentShell title="Checkout not finished" subtitle="You cancelled before completing payment.">
      <Suspense
        fallback={
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <Skeleton className="mx-auto h-16 w-16 rounded-full" />
            <Skeleton className="mx-auto mt-5 h-7 w-56 rounded" />
            <Skeleton className="mx-auto mt-3 h-4 w-72 max-w-full rounded" />
          </div>
        }
      >
        <CancelContent />
      </Suspense>
    </PaymentShell>
  );
}
