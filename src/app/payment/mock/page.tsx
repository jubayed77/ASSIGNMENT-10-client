"use client";

/**
 * Mock payment gateway (/payment/mock?sessionId=...&orderId=...&secret=...).
 * The server's checkout redirect lands here. It shows the order summary and
 * the Card payment option only (bKash/Nagad options removed from the UI), then
 * POSTs /payments/callback with the `x-callback-secret` from the URL and
 * forwards to /payment/success.
 */
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, CreditCard, Loader2, Lock, ShieldCheck, XCircle, LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { confirmMockPayment, fetchOrderById, safeImageSrc, type OrderDetail, type PaymentMethodId } from "@/lib/action";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { PaymentShell } from "@/components/payment/payment-shell";
import { PriceTag } from "@/components/listings/PriceTag";

// Card is the only payment method shown in the UI; other wallet options were removed.
const METHODS: { id: PaymentMethodId; name: string; hint: string; Icon: LucideIcon; tone: string }[] = [
  { id: "card", name: "Debit / Credit Card", hint: "Visa · Mastercard · Amex", Icon: CreditCard, tone: "bg-teal-50 text-[#0F766E]" },
];

function shortId(id: string) {
  return id.length > 10 ? `…${id.slice(-8)}` : id;
}

function MockPaymentForm() {
  const router = useRouter();
  const params = useSearchParams();
  const orderId = params.get("orderId") ?? "";
  const secret = params.get("secret") ?? "";
  const sessionId = params.get("sessionId") ?? "";

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unauthorized, setUnauthorized] = useState(false);
  // Default/selected method is Card (removed bKash/Nagad selection state).
  const [method, setMethod] = useState<PaymentMethodId>("card");
  const [paying, setPaying] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    setUnauthorized(false);
    try {
      const detail = await fetchOrderById(orderId);
      // Already paid (double visit / refresh) → straight to the success page.
      if (detail.paymentStatus === "paid") {
        router.replace(`/payment/success?orderId=${encodeURIComponent(orderId)}`);
        return;
      }
      setOrder(detail);
    } catch (e) {
      const err = e as Error & { status?: number };
      if (err.status === 401 || err.status === 403) setUnauthorized(true);
      setError(err.message || "Could not load this order.");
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

  const handlePay = async () => {
    if (paying || !order) return;
    setPaying(true);
    try {
      await confirmMockPayment({ orderId, secret, method, sessionId });
      toast.success("Payment confirmed!");
      // Stay in `paying` state so the button spins until navigation completes.
      router.replace(`/payment/success?orderId=${encodeURIComponent(orderId)}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Payment failed. Please try again.");
      setPaying(false);
    }
  };

  if (!orderId || (error && !order && !loading)) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-500 ring-4 ring-rose-100">
          <XCircle className="h-7 w-7" />
        </div>
        <h2 className="mt-5 font-heading text-lg font-semibold text-[#0F172A]">Payment link problem</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
          {error || "This payment link is invalid or expired."}
        </p>
        {unauthorized && (
          <p className="mt-2 text-sm text-slate-500">
            Please{" "}
            <Link href={`/login?next=${encodeURIComponent(`/payment/mock?orderId=${orderId}`)}`} className="font-semibold text-[#0F766E] hover:underline">
              log in
            </Link>{" "}
            to complete this payment.
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild className="rounded-xl bg-[#0F766E] hover:bg-[#115E59]">
            <Link href="/browse">Continue shopping</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (loading || !order) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex gap-4">
          <Skeleton className="h-20 w-24 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-3/4 rounded" />
            <Skeleton className="h-6 w-28 rounded" />
          </div>
        </div>
        <Separator className="my-6" />
        <Skeleton className="h-4 w-40 rounded" />
        {/* Card-only selector skeleton (other payment method options removed). */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Skeleton className="h-20 rounded-xl" />
        </div>
        <Skeleton className="mt-6 h-12 w-full rounded-xl" />
      </div>
    );
  }

  const image = safeImageSrc(order.listing?.images?.[0], "");

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {/* Order summary */}
        <div className="flex gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
          <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
            {image ? (
              <Image src={image} alt={order.listing?.title || "Listing"} fill sizes="96px" className="object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-slate-300">
                <CreditCard className="h-6 w-6" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 font-heading text-sm font-semibold text-[#0F172A]">
              {order.listing?.title || "Marketplace order"}
            </p>
            <p className="mt-1 text-xs text-slate-500">Order #{shortId(order.id)}</p>
            <div className="mt-1.5">
              <PriceTag price={order.amount} size="md" />
            </div>
          </div>
        </div>

        {/* Payment method — Card-only selector; other payment method options removed. */}
        <p className="mt-6 flex items-center gap-2 text-sm font-medium text-[#0F172A]">
          <ShieldCheck className="h-4 w-4 text-[#0F766E]" />
          Payment method
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Payment method">
          {METHODS.map((m) => {
            const selected = method === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setMethod(m.id)}
                disabled={paying}
                className={`rounded-xl border p-3.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] disabled:opacity-70 ${
                  selected
                    ? "border-[#0F766E] bg-teal-50/60 ring-2 ring-[#0F766E]/30"
                    : "border-slate-200 bg-white hover:border-teal-200 hover:bg-slate-50/60"
                }`}
              >
                <span className={`grid h-9 w-9 place-items-center rounded-lg ${m.tone}`}>
                  <m.Icon className="h-4.5 w-4.5" />
                </span>
                <span className="mt-2.5 block font-heading text-sm font-semibold text-[#0F172A]">{m.name}</span>
                <span className="mt-0.5 block text-xs text-slate-500">{m.hint}</span>
              </button>
            );
          })}
        </div>

        {/* Total */}
        <div className="mt-6 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3.5">
          <div>
            <p className="text-sm font-medium text-[#0F172A]">Total payable</p>
            <p className="text-xs text-slate-500">Demo gateway — no real money is charged.</p>
          </div>
          <PriceTag price={order.amount} size="md" />
        </div>

        {/* Actions */}
        <Button
          type="button"
          onClick={() => void handlePay()}
          disabled={paying}
          className="mt-5 h-12 w-full rounded-xl bg-[#0F766E] font-semibold text-white hover:bg-[#115E59] disabled:opacity-70"
        >
          {paying ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Confirming payment...
            </>
          ) : (
            <>
              <Lock className="mr-2 h-4 w-4" />
              Pay ৳{order.amount.toLocaleString("en-BD")} securely
            </>
          )}
        </Button>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => router.replace(`/payment/cancel?orderId=${encodeURIComponent(orderId)}`)}
            disabled={paying}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-700 disabled:opacity-60"
          >
            <ArrowLeft className="h-4 w-4" />
            Cancel payment
          </button>
          <span className="flex items-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Payments verified server-side
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default function MockPaymentPage() {
  return (
    <PaymentShell title="Complete your payment" subtitle="You're one step away — confirm below to finish checkout.">
      <Suspense
        fallback={
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex gap-4">
              <Skeleton className="h-20 w-24 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4 rounded" />
                <Skeleton className="h-6 w-28 rounded" />
              </div>
            </div>
            <Skeleton className="mt-6 h-12 w-full rounded-xl" />
          </div>
        }
      >
        <MockPaymentForm />
      </Suspense>
    </PaymentShell>
  );
}
