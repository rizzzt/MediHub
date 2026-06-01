"use client";

import { Award, Send, TrendingDown } from "lucide-react";
import { QuoteComparisonCard } from "@/components/medgroup/QuoteComparisonCard";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { scoreQuotes } from "@/lib/scoring";

export default function CotizacionesFarmaciaPage() {
  const { quotes, groups, currentUser } = useStore();
  const mine = quotes.filter((q) => q.pharmacyId === currentUser?.pharmacyId);
  const bestCount = mine.filter((quote) => {
    const group = groups.find((g) => g.id === quote.groupId);
    const ranked = scoreQuotes(quotes.filter((q) => q.groupId === quote.groupId), group?.currentQuantity);
    return ranked[0]?.id === quote.id;
  }).length;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-muted/30 p-5 md:p-6">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Cotizaciones enviadas</h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Revisa tus ofertas y su posición dentro del comparador de cada grupo.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Summary icon={Send} label="Enviadas" value={mine.length.toString()} />
            <Summary icon={Award} label="Mejor oferta" value={bestCount.toString()} />
          </div>
        </div>
      </section>

      {mine.length === 0 ? (
        <Card className="p-10 text-center">
          <TrendingDown className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="mt-3 font-semibold">Aún no enviaste cotizaciones</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Cuando envíes una oferta, aparecerá aquí con su puntaje comparativo.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {mine.map((quote) => {
            const group = groups.find((g) => g.id === quote.groupId);
            const ranked = scoreQuotes(
              quotes.filter((q) => q.groupId === quote.groupId),
              group?.currentQuantity,
            );
            const scored = ranked.find((q) => q.id === quote.id) ?? ranked[0];
            const isBest = ranked[0]?.id === quote.id;
            return (
              <div key={quote.id} className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold">{group?.productName ?? "Grupo demo"}</div>
                    <div className="text-xs text-muted-foreground">
                      Demanda: {group?.currentQuantity ?? 0}/{group?.targetQuantity ?? 0} unidades
                    </div>
                  </div>
                  {isBest && <Badge className="bg-brand-green-soft text-brand-green">Mejor oferta</Badge>}
                </div>
                {scored && (
                  <QuoteComparisonCard quote={scored} best={isBest} groupDemand={group?.currentQuantity} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Summary({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Send;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-white px-4 py-3 shadow-sm">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-brand-blue" />
        <div className="text-lg font-bold">{value}</div>
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
