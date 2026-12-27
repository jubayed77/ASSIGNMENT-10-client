/**
 * CheckoutModal
 * Buy Now flow: collects shipping address, creates an order, creates a payment
 * checkout session, then redirects the buyer to the payment provider URL.
 */
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Loader2, Lock, MapPin } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createCheckoutSession, createOrder, safeImageSrc } from "@/lib/action";
import { PriceTag } from "./PriceTag";

export type CheckoutListingSummary = {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listing: CheckoutListingSummary;
};

export function CheckoutModal({ open, onOpenChange, listing }: Props) {
  const [shippingAddress, setShippingAddress] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const trimmed = shippingAddress.trim();
  const addressError = useMemo(() => {
    if (trimmed.length === 0) return "Shipping address is required.";
    if (trimmed.length < 5) return "Please enter a full shipping address (at least 5 characters).";
    return null;
  }, [trimmed]);

  const showError = touched && Boolean(addressError);

  const handleConfirm = async () => {
    setTouched(true);
    if (addressError) return;
    if (submitting) return;

    setSubmitting(true);
    try {
      const order = await createOrder({
        listingId: listing.id,
        shippingAddress: trimmed,
      });

      if (!order.success) {
        if (order.error.toLowerCase().includes("log in")) {
          toast.error(order.error);
          window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
          return;
        }
        throw new Error(order.error);
      }

      const checkout = await createCheckoutSession(order.data.id);
      if (!checkout.checkoutUrl) {
        throw new Error("Checkout URL was not returned. Please try again from your orders page.");
      }

      toast.success("Order created. Redirecting to secure payment...");
      window.location.href = checkout.checkoutUrl;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not start checkout. Please try again.";
      toast.error(message);
      setSubmitting(false);
    }
  };

  const handleOpenChange = (next: boolean) => {
    if (submitting) return;
    if (next) {
      setTouched(false);
      setSubmitting(false);
    }
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg rounded-[12px] border-slate-200 p-0 sm:p-0">
        <DialogHeader className="border-b border-slate-100 px-5 py-4 sm:px-6">
          <DialogTitle className="font-heading text-xl font-semibold text-[#0F172A]">Confirm your order</DialogTitle>
          <DialogDescription className="text-slate-500">
            Review the item and enter your shipping address to continue to secure payment.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 px-5 py-5 sm:px-6">
          {/* Listing summary */}
          <div className="flex gap-4 rounded-[12px] border border-slate-200 bg-slate-50/60 p-3">
            <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-[10px] bg-slate-100">
              <Image
                src={safeImageSrc(listing.imageUrl)}
                alt={listing.title}
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 font-heading text-sm font-semibold text-[#0F172A]">{listing.title}</p>
              <div className="mt-2">
                <PriceTag price={listing.price} size="md" />
              </div>
            </div>
          </div>

          {/* Shipping address */}
          <div className="space-y-2">
            <label htmlFor="shipping-address" className="flex items-center gap-2 text-sm font-medium text-[#0F172A]">
              <MapPin className="h-4 w-4 text-[#0F766E]" />
              Shipping address <span className="text-rose-500">*</span>
            </label>
            <Textarea
              id="shipping-address"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="House, road, area, city, district (e.g. House 12, Road 5, Dhanmondi, Dhaka)"
              rows={4}
              className="rounded-[10px] border-slate-300 bg-white text-sm focus-visible:ring-[#0F766E]"
              aria-invalid={showError}
              aria-describedby={showError ? "shipping-address-error" : undefined}
              disabled={submitting}
            />
            {showError && (
              <p id="shipping-address-error" className="text-xs text-rose-600">
                {addressError}
              </p>
            )}
          </div>

          {/* Total */}
          <div className="flex items-center justify-between rounded-[10px] border border-slate-200 bg-white px-4 py-3">
            <div>
              <p className="text-sm font-medium text-[#0F172A]">Order total</p>
              <p className="text-xs text-slate-500">Delivery fee (if any) is confirmed at payment.</p>
            </div>
            <PriceTag price={listing.price} size="md" />
          </div>
        </div>

        <DialogFooter className="border-t border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-xs text-slate-500">
              <Lock className="h-3.5 w-3.5 text-emerald-600" />
              You’ll be redirected to secure payment.
            </p>
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={submitting}
              className="h-11 rounded-[8px] bg-[#0F766E] px-6 font-semibold text-white hover:bg-[#115E59]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Confirm & Pay"
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
