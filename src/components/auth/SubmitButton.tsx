"use client";

/**
 * Primary submit button with loading spinner and disabled state.
 */
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SubmitButtonProps = {
  loading?: boolean;
  loadingText?: string;
  children: React.ReactNode;
  className?: string;
};

export function SubmitButton({ loading, loadingText = "Please wait...", children, className }: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      disabled={loading}
      className={cn(
        "h-11 w-full rounded-xl bg-[#0F766E] text-white hover:bg-[#115E59] disabled:opacity-70",
        className
      )}
    >
      {loading ? (
        <>
          <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
          {loadingText}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
