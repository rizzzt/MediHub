import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint: string;
  tone: "teal" | "blue" | "green" | "amber";
}

const TONE_STYLES = {
  teal: "bg-brand-teal-soft text-brand-teal",
  blue: "bg-brand-blue-soft text-brand-blue",
  green: "bg-brand-green-soft text-brand-green",
  amber: "bg-amber-100 text-amber-700",
};

export function AdminMetricsCard({ icon: Icon, label, value, hint, tone = "teal" }: Props) {
  return (
    <Card className="space-y-3 p-5">
      <div className={cn("inline-flex rounded-xl p-2.5", TONE_STYLES[tone])}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="text-2xl font-bold text-foreground">{value}</div>
        <div className="text-sm font-medium text-foreground/80">{label}</div>
        {hint && <div className="text-xs text-muted-foreground mt-0.5">{hint}</div>}
      </div>
    </Card>
  );
}
