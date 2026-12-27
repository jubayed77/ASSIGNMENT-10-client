/**
 * ImageGallery
 * Main listing image viewer with thumbnail strip, arrows, keyboard/swipe nav,
 * condition/featured badges, image counter, and a wishlist toggle overlay.
 */
"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { PLACEHOLDER_IMAGE, safeImageSrc } from "@/lib/action";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Heart, ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { Condition, ListingStatus } from "@/lib/types";
import { ConditionBadge } from "./ConditionBadge";

type Props = {
  images: string[];
  title: string;
  condition: Condition;
  featured?: boolean;
  status: ListingStatus;
  isWishlisted: boolean;
  wishlistLoading?: boolean;
  onToggleWishlist: () => void;
};

const FALLBACK = PLACEHOLDER_IMAGE;

export function ImageGallery({
  images,
  title,
  condition,
  featured,
  status,
  isWishlisted,
  wishlistLoading,
  onToggleWishlist,
}: Props) {
  // Sanitize every URL (blocks base64 data: URIs / invalid values) before rendering.
  const safeImages = useMemo(() => {
    const cleaned = (Array.isArray(images) ? images : [])
      .map((img) => safeImageSrc(img, ""))
      .filter(Boolean);
    return cleaned.length > 0 ? cleaned : [FALLBACK];
  }, [images]);
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState<Record<number, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  // Reset state when the image list changes (React-recommended render-time adjustment).
  const imagesKey = safeImages.join("\n");
  const [prevImagesKey, setPrevImagesKey] = useState(imagesKey);
  if (prevImagesKey !== imagesKey) {
    setPrevImagesKey(imagesKey);
    setBroken({});
    setIndex(0);
  }

  const clampIndex = useCallback(
    (next: number) => {
      const len = safeImages.length;
      return ((next % len) + len) % len;
    },
    [safeImages.length]
  );

  const goPrev = useCallback(() => setIndex((i) => clampIndex(i - 1)), [clampIndex]);
  const goNext = useCallback(() => setIndex((i) => clampIndex(i + 1)), [clampIndex]);

  // Keyboard navigation when the gallery region is focused.
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current == null) return;
    const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta > 0) goPrev();
      else goNext();
    }
    touchStartX.current = null;
  };

  const currentSrc = broken[index] ? null : safeImages[index];
  const isSold = status === "sold";

  return (
    <div className="w-full" onKeyDown={onKeyDown} tabIndex={0} aria-roledescription="carousel" aria-label={`${title} images`} >
      {/* Main image */}
      <div
        className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] border border-slate-200 bg-slate-100 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${index}-${currentSrc ?? "fallback"}`}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.4 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
          >
            {currentSrc ? (
              <Image
                src={currentSrc}
                alt={`${title} - image ${index + 1}`}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
                priority={index === 0}
                onError={() => setBroken((b) => ({ ...b, [index]: true }))}
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-100 text-slate-400">
                <ImageOff className="h-10 w-10" />
                <span className="text-sm">Image unavailable</span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* SOLD overlay */}
        {isSold && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/35">
            <span className="rotate-[-12deg] rounded-md border-4 border-white px-6 py-2 font-heading text-3xl font-extrabold tracking-widest text-white shadow-lg sm:text-4xl">
              SOLD
            </span>
          </div>
        )}

        {/* Top-left: condition */}
        <div className="absolute left-3 top-3 z-20 flex flex-wrap gap-2">
          <ConditionBadge condition={condition} className="shadow-sm" />
        </div>

        {/* Top-right: featured + wishlist */}
        <div className="absolute right-3 top-3 z-20 flex flex-col items-end gap-2">
          {featured && (
            <span className="inline-flex items-center rounded-full bg-[#F59E0B] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
              Featured
            </span>
          )}
          <button
            type="button"
            onClick={onToggleWishlist}
            disabled={wishlistLoading}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={isWishlisted}
            className="grid h-10 w-10 place-items-center rounded-full bg-white/95 text-slate-500 shadow-md backdrop-blur transition hover:scale-105 hover:text-[#FB7185] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] disabled:opacity-60"
          >
            <Heart className={cn("h-5 w-5 transition", isWishlisted && "fill-[#FB7185] text-[#FB7185]")} />
          </button>
        </div>

        {/* Bottom-left: counter */}
        {safeImages.length > 1 && (
          <div className="absolute bottom-3 left-3 z-20 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
            {index + 1} / {safeImages.length}
          </div>
        )}

        {/* Arrows */}
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-slate-700 shadow-md backdrop-blur transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-slate-700 shadow-md backdrop-blur transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {safeImages.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1" aria-label="Image thumbnails">
          {safeImages.map((src, i) => {
            const thumbBroken = broken[i];
            const isActive = i === index;
            return (
              <button
                type="button"
                key={`${src}-${i}`}
                onClick={() => setIndex(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "relative h-16 w-20 shrink-0 overflow-hidden rounded-[10px] border-2 bg-slate-100 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] sm:h-20 sm:w-24",
                  isActive ? "border-[#0F766E] ring-1 ring-[#0F766E]/30" : "border-transparent hover:border-slate-300"
                )}
              >
                {thumbBroken ? (
                  <div className="flex h-full w-full items-center justify-center text-slate-400">
                    <ImageOff className="h-4 w-4" />
                  </div>
                ) : (
                  <Image
                    src={src}
                    alt={`${title} thumbnail ${i + 1}`}
                    fill
                    sizes="96px"
                    className="object-cover"
                    onError={() => setBroken((b) => ({ ...b, [i]: true }))}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
