/**
 * SafetyTips
 * Static trust/safety reminders shown below the buy box on the listing details page.
 */
"use client";

import { ShieldCheck, MapPin, Eye, Banknote } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const TIPS = [
  {
    icon: MapPin,
    text: "Meet in a safe public place",
  },
  {
    icon: Eye,
    text: "Check the item before paying",
  },
  {
    icon: Banknote,
    text: "Never send money in advance",
  },
];

export function SafetyTips() {
  return (
    <Card className="rounded-[12px] border-slate-200 bg-white shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 font-heading text-base font-semibold text-[#0F172A]">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-4 w-4" />
          </span>
          Safety tips
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-3">
          {TIPS.map((tip) => (
            <li key={tip.text} className="flex items-start gap-3 text-sm text-slate-600">
              <tip.icon className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
              <span>{tip.text}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
