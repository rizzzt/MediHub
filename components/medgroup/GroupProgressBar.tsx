import { cn } from "@/lib/utils";

interface Props {
  current: number;
  target: number;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
}

export function GroupProgressBar({ current, target, showLabel = true, size = "md" }: Props) {
  const pct = Math.min(100, Math.round((current / target) * 100));
  const reached = current >= target;

  return (
    <div className="space-y-1.5">
      {showLabel && (
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-foreground">
            {current} de {target} unidades comprometidas
          </span>
          <span className={cn("font-bold", reached ? "text-brand-green" : "text-brand-teal")}>
            {pct}%
          </span>
        </div>
      )}
      <div
        className={cn(
          "w-full overflow-hidden rounded-full bg-muted",
          size === "sm" ? "h-1.5" : size === "lg" ? "h-4" : "h-2.5",
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700",
            reached ? "bg-brand-green" : "bg-brand-teal",
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
