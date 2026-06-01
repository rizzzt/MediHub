import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Step {
  label: string;
  description?: string;
}

interface Props {
  steps: Step[];
  currentIndex: number;
}

export function StepperTimeline({ steps, currentIndex }: Props) {
  return (
    <ol className="space-y-3">
      {steps.map((step, i) => {
        const done = i < currentIndex;
        const active = i === currentIndex;
        return (
          <li key={i} className="flex items-start gap-3">
            <div className="mt-0.5 shrink-0">
              {done ? (
                <CheckCircle2 className="h-5 w-5 text-brand-green" />
              ) : active ? (
                <div className="h-5 w-5 rounded-full border-2 border-brand-teal bg-brand-teal-soft" />
              ) : (
                <Circle className="h-5 w-5 text-muted-foreground/40" />
              )}
            </div>
            <div className="min-w-0">
              <div
                className={cn(
                  "text-sm font-semibold",
                  done
                    ? "text-brand-green"
                    : active
                      ? "text-brand-teal"
                      : "text-muted-foreground/60",
                )}
              >
                {step.label}
              </div>
              {step.description && (
                <div className="mt-0.5 text-xs text-muted-foreground">{step.description}</div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
