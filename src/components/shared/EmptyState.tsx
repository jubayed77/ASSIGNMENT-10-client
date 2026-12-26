import { PackageOpen } from "lucide-react";

type Props = {
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export function EmptyState({ title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
      <PackageOpen className="h-10 w-10 text-slate-300" />
      <h3 className="mt-4 text-sm font-semibold text-slate-800">{title}</h3>
      {description ? <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
