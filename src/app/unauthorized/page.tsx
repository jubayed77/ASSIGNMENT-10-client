import Link from "next/link";
import { ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl items-center px-6 py-16">
      <div className="w-full rounded-[16px] border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-600">
          <ShieldX className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-heading text-2xl font-bold text-[#0F172A]">Unauthorized</h1>
        <p className="mt-2 text-sm text-slate-600">
          You do not have permission to access this page.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild className="bg-[#0F766E] hover:bg-[#115E59]">
            <Link href="/">Go home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">My dashboard</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
