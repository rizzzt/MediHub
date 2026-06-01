import { TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  percent: number;
  size?: "sm" | "md";
}

export function SavingsBadge({ percent, size = "md" }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-semibold",
        percent >= 20
          ? "bg-brand-green text-white"
          : percent >= 10
            ? "bg-brand-teal text-white"
            : "bg-muted text-muted-foreground",
        size === "sm" ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-1 text-xs",
      )}
    >
      <TrendingDown className={size === "sm" ? "h-2.5 w-2.5" : "h-3 w-3"} />
      {percent}% ahorro
    </span>
  );
}
