import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type Props = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string;
};

export function StatCard({ label, value, icon: Icon, hint }: Props) {
  return (
    <Card className="rounded-[12px] border-slate-200 shadow-sm">
      <CardContent className="flex items-start justify-between p-5">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-[#0F172A]">{value}</p>
          {hint ? <p className="mt-1 text-xs text-slate-400">{hint}</p> : null}
        </div>
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#0F766E]/10 text-[#0F766E]">
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}
