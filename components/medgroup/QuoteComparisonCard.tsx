import { CheckCircle2, Clock, Package, Truck, Star, AlertTriangle, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SavingsBadge } from "./SavingsBadge";
import { cn } from "@/lib/utils";
import type { ScoredQuote } from "@/lib/scoring";

interface Props {
  quote: ScoredQuote;
  best?: boolean;
  groupDemand?: number;
}

export function QuoteComparisonCard({ quote, best, groupDemand = 30 }: Props) {
  const stockInsufficient = quote.stock < groupDemand;

  return (
    <Card
      className={cn(
        "relative space-y-4 p-5",
        best && "border-2 border-brand-green shadow-sm",
      )}
    >
      {best && (
        <div className="absolute -top-3 left-4">
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-green px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
            <CheckCircle2 className="h-3 w-3" /> Mejor oferta
          </span>
        </div>
      )}

      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-bold text-foreground">{quote.pharmacyName}</div>
            <div className="flex items-center gap-1 mt-0.5">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <span className="text-xs text-muted-foreground">{quote.pharmacyReputation}/100</span>
              {quote.verified && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-brand-blue-soft px-1.5 py-0.5 text-[10px] font-medium text-brand-blue">
                  <ShieldCheck className="h-2.5 w-2.5" /> Autorizada
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xl font-bold text-brand-teal">
              S/ {quote.groupPrice.toFixed(2)}
            </div>
            <div className="text-xs text-muted-foreground line-through">
              S/ {quote.individualPrice.toFixed(2)}
            </div>
          </div>
        </div>
        <SavingsBadge percent={quote.savingsPercent} size="sm" />
      </div>

      {/* Score bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground font-medium">Score total</span>
          <span className={cn("font-bold", best ? "text-brand-green" : "text-brand-teal")}>
            {quote.score}/100
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn("h-full rounded-full", best ? "bg-brand-green" : "bg-brand-teal")}
            style={{ width: `${quote.score}%` }}
          />
        </div>
        <div className="text-[10px] text-muted-foreground">
          Precio 50% · Stock 20% · Entrega 20% · Reputación 10%
        </div>
      </div>

      {/* Details */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Package className="h-3.5 w-3.5" />
          <span>
            Stock: <strong className="text-foreground">{quote.stock} u.</strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          <span>
            Entrega: <strong className="text-foreground">{quote.deliveryHours}h</strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Truck className="h-3.5 w-3.5" />
          <span>{quote.delivery ? "Delivery disponible" : "Solo recojo"}</span>
        </div>
        {quote.pharmacistValidation && (
          <div className="flex items-center gap-1.5 text-brand-teal">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Químico farmacéutico</span>
          </div>
        )}
      </div>

      {/* Stock coverage */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Cobertura de stock</span>
          <span
            className={cn(
              "font-semibold",
              stockInsufficient ? "text-destructive" : "text-brand-green",
            )}
          >
            {quote.stockCoveragePct}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full",
              stockInsufficient ? "bg-destructive/70" : "bg-brand-green",
            )}
            style={{ width: `${quote.stockCoveragePct}%` }}
          />
        </div>
      </div>

      {/* Alerts */}
      {stockInsufficient && (
        <div className="flex items-start gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{quote.stockAlert}</span>
        </div>
      )}
      {!stockInsufficient && quote.stockAlert && (
        <div className="flex items-start gap-1.5 rounded-lg bg-brand-green-soft px-3 py-2 text-xs text-brand-green">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{quote.stockAlert}</span>
        </div>
      )}
      {quote.deliveryAlert && (
        <div className="flex items-start gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{quote.deliveryAlert}</span>
        </div>
      )}

      {quote.comment && (
        <p className="text-xs text-muted-foreground italic border-t border-border pt-2">
          &ldquo;{quote.comment}&rdquo;
        </p>
      )}
    </Card>
  );
}
