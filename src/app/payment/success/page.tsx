"use client";

/**
 * Order/payment success page (/payment/success?orderId=...).
 * Reached from the mock gateway after POST /payments/callback confirms the
 * payment. Shows the confirmation hero, order summary, transaction info and a
 * delivery status stepper. If the order isn't actually paid yet (direct visit),
 * it offers a "complete payment" retry instead of a fake success.
 */
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Loader2,
  MapPin,
  PackageCheck,
  RefreshCcw,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  createCheckoutSession,
  fetchMyPayments,
  fetchOrderById,
  PAYMENT_METHOD_LABEL,
  safeImageSrc,
  type MyPayment,
  type OrderDetail,
} from "@/lib/action";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { PaymentShell } from "@/components/payment/payment-shell";
import { ErrorState } from "@/components/shared/ErrorState";
import { PriceTag } from "@/components/listings/PriceTag";

const STEPS = [
  { key: "confirmed", label: "Payment confirmed", text: "We received your payment", Icon: ShieldCheck },
  { key: "shipped", label: "Shipped", text: "Seller dispatches the item", Icon: Truck },
  { key: "delivered", label: "Delivered", text: "You receive and confirm it", Icon: PackageCheck },
] as const;

function shortId(id: string) {
  return id.length > 12 ? `${id.slice(0, 6)}…${id.slice(-6)}` : id;
}

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function stepIndex(status: string): number {
  if (status === "delivered") return 2;
  if (status === "shipped") return 1;
  if (status === "confirmed") return 0;
  return -1; // pending / cancelled / refunded → stepper not started
}

function SuccessContent() {
  const params = useSearchParams();
  const orderId = params.get("orderId") ?? "";

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [payment, setPayment] = useState<MyPayment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [detail, payments] = await Promise.allSettled([fetchOrderById(orderId), fetchMyPayments()]);
      if (detail.status === "rejected") throw detail.reason;
      setOrder(detail.value);
      if (payments.status === "fulfilled") {
        setPayment(
          payments.value.find((p) => p.orderId === orderId && p.status === "paid") ?? null
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load this order.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!orderId) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount order load.
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- orderId is fixed per page visit; load is only used for retry.
  }, [orderId]);

  const handleRetryPayment = async () => {
    if (retrying || !order) return;
    setRetrying(true);
    try {
      const checkout = await createCheckoutSession(order.id);
      if (!checkout.checkoutUrl) throw new Error("Could not start checkout. Please try again.");
      window.location.assign(checkout.checkoutUrl);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not restart payment.");
      setRetrying(false);
    }
  };

  if (!orderId) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-500 ring-4 ring-rose-100">
          <XCircle className="h-7 w-7" />
        </div>
        <h2 className="mt-5 font-heading text-lg font-semibold text-[#0F172A]">Order not found</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
          This link is missing an order ID. Open it from your orders page instead.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild className="rounded-xl bg-[#0F766E] hover:bg-[#115E59]">
            <Link href="/dashboard/user/orders">My orders</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/browse">Continue shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <Skeleton className="mx-auto h-20 w-20 rounded-full" />
          <Skeleton className="mx-auto mt-5 h-7 w-64 rounded" />
          <Skeleton className="mx-auto mt-3 h-4 w-80 max-w-full rounded" />
          <Skeleton className="mx-auto mt-5 h-9 w-40 rounded" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Skeleton className="h-56 rounded-3xl" />
          <Skeleton className="h-56 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="space-y-5">
        <ErrorState message={error || "Could not load this order."} onRetry={() => void load()} />
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/dashboard/user/orders">My orders</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/browse">Continue shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  const paid = order.paymentStatus === "paid";
  const current = stepIndex(order.status);
  const image = safeImageSrc(order.listing?.images?.[0], "");

  /* ---------------- Not actually paid → honest state + retry ---------------- */
  if (!paid) {
    return (
      <div className="rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-amber-50 text-amber-600 ring-4 ring-amber-100">
          <XCircle className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
          Payment not completed
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          Order <span className="font-medium text-slate-700">#{shortId(order.id)}</span> is still unpaid. No money
          was taken — you can complete the payment now or later from your orders page.
        </p>
        <div className="mx-auto mt-5 max-w-xs">
          <PriceTag price={order.amount} size="lg" />
        </div>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button
            onClick={() => void handleRetryPayment()}
            disabled={retrying}
            className="rounded-xl bg-[#0F766E] px-6 hover:bg-[#115E59] disabled:opacity-70"
          >
            {retrying ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Redirecting...
              </>
            ) : (
              <>
                <RefreshCcw className="mr-2 h-4 w-4" />
                Complete payment
              </>
            )}
          </Button>
          <Button asChild variant="outline" className="rounded-xl px-6">
            <Link href="/dashboard/user/orders">View my orders</Link>
          </Button>
        </div>
      </div>
    );
  }

  /* ------------------------------ Paid → success ------------------------------ */
  return (
    <div className="space-y-5">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-3xl border border-teal-100 bg-white p-8 text-center shadow-sm"
      >
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 16 }}
          className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-teal-50 ring-4 ring-teal-100"
        >
          <svg
            viewBox="0 0 52 52"
            fill="none"
            stroke="#0F766E"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-10 w-10"
            aria-hidden="true"
          >
            <motion.path
              d="M12 27 L22 37 L40 17"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.45, delay: 0.2, ease: "easeOut" }}
            />
          </svg>
        </motion.div>

        <h1 className="mt-5 font-heading text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          Payment successful!
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          Thanks — your order is confirmed and paid. The seller will ship it soon; you&apos;ll see status updates in
          your orders page.
        </p>

        <div className="mx-auto mt-5 flex flex-wrap items-center justify-center gap-2">
          <Badge className="h-6 bg-emerald-50 px-3 text-emerald-700 ring-1 ring-emerald-200">
            <BadgeCheck className="h-3.5 w-3.5" />
            Paid
          </Badge>
          <Badge variant="outline" className="h-6 px-3 font-mono text-[11px] text-slate-500">
            Order #{shortId(order.id)}
          </Badge>
          {payment?.transactionId && payment.transactionId !== "—" && (
            <Badge variant="outline" className="h-6 px-3 font-mono text-[11px] text-slate-500">
              {payment.transactionId}
            </Badge>
          )}
        </div>

        <div className="mt-5">
          <PriceTag price={order.amount} size="xl" />
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild className="rounded-xl bg-[#0F766E] px-6 hover:bg-[#115E59]">
            <Link href="/dashboard/user/orders">
              <ShoppingBag className="mr-2 h-4 w-4" />
              View my orders
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl px-6">
            <Link href="/browse">
              Continue shopping
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </motion.div>

      {/* Summary + delivery */}
      <div className="grid gap-5 sm:grid-cols-2">
        {/* Order summary */}
        <Card className="rounded-3xl border-slate-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-base font-semibold text-[#0F172A]">Order summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3">
              <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                {image ? (
                  <Image
                    src={image}
                    alt={order.listing?.title || "Listing"}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center text-slate-300">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-semibold text-[#0F172A]">
                  {order.listing?.title || "Marketplace order"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {order.sellerName && (
                    <span className="inline-flex items-center gap-1">
                      <Store className="h-3 w-3" /> {order.sellerName}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Order ID</dt>
                <dd className="truncate font-mono text-xs text-slate-700">{shortId(order.id)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Placed</dt>
                <dd className="text-right text-slate-700">{formatDate(order.createdAt)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Payment</dt>
                {/* Card-only UI: always show Card instead of legacy gateway method labels. */}
                <dd className="capitalize text-slate-700">{PAYMENT_METHOD_LABEL}</dd>
              </div>
              {payment?.transactionId && payment.transactionId !== "—" && (
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Transaction</dt>
                  <dd className="truncate font-mono text-xs text-slate-700">{payment.transactionId}</dd>
                </div>
              )}
              <Separator />
              <div className="flex items-center justify-between gap-3">
                <dt className="font-medium text-[#0F172A]">Total paid</dt>
                <dd>
                  <PriceTag price={order.amount} size="md" />
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Delivery + stepper */}
        <Card className="rounded-3xl border-slate-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-base font-semibold text-[#0F172A]">Delivery status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/70 p-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Shipping to</p>
                <p className="mt-0.5 break-words text-sm leading-6 text-slate-700">
                  {order.shippingAddress || "—"}
                </p>
              </div>
            </div>

            <ol className="mt-5 space-y-0">
              {STEPS.map((step, i) => {
                const done = current >= i;
                const active = current === i;
                const isLast = i === STEPS.length - 1;
                return (
                  <li key={step.key} className="relative flex gap-3.5">
                    {!isLast && (
                      <span
                        className={`absolute left-[13px] top-8 h-[calc(100%-8px)] w-0.5 ${
                          current > i ? "bg-[#0F766E]" : "bg-slate-200"
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full ring-2 ${
                        done
                          ? "bg-[#0F766E] text-white ring-teal-100"
                          : "bg-white text-slate-300 ring-slate-200"
                      } ${active ? "animate-pulse" : ""}`}
                    >
                      <step.Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className={`pb-5 ${isLast ? "pb-0" : ""}`}>
                      <p className={`text-sm font-semibold ${done ? "text-[#0F172A]" : "text-slate-400"}`}>
                        {step.label}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-slate-500">{step.text}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <p className="mt-1 text-xs text-slate-400">
              Current status: <span className="font-medium capitalize text-slate-600">{order.status}</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Footer links */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pb-2 text-sm">
        <Link href="/" className="font-medium text-[#0F766E] hover:underline">
          Back to home
        </Link>
        <Link href="/contact" className="font-medium text-slate-500 hover:text-slate-700">
          Need help with this order?
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <PaymentShell>
      <Suspense fallback={null}>
        <SuccessContent />
      </Suspense>
    </PaymentShell>
  );
}
