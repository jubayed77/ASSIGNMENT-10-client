import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  message?: string;
  onRetry?: () => void;
};

export function ErrorState({ message = "Something went wrong.", onRetry }: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[12px] border border-rose-100 bg-rose-50/40 px-6 py-10 text-center">
      <AlertCircle className="h-8 w-8 text-rose-500" />
      <p className="mt-3 text-sm text-slate-700">{message}</p>
      {onRetry ? (
        <Button variant="outline" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}
