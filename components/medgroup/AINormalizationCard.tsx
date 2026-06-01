"use client";

import { Sparkles, ShieldAlert, ShieldCheck, Users, Plus, AlertTriangle, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { NormalizedProduct } from "@/lib/types";

interface Props {
  product: NormalizedProduct;
  onFindGroup: () => void;
  onCreateGroup: () => void;
  onSelectConcentration?: (c: string) => void;
}

export function AINormalizationCard({ product, onFindGroup, onCreateGroup, onSelectConcentration }: Props) {
  const confidenceColor =
    product.confidence >= 75
      ? "text-brand-green"
      : product.confidence >= 50
        ? "text-amber-600"
        : "text-destructive";

  const confidenceBg =
    product.confidence >= 75
      ? "bg-brand-green-soft border-brand-green/20"
      : product.confidence >= 50
        ? "bg-amber-50 border-amber-200"
        : "bg-red-50 border-red-200";

  // Blocked flow
  if (product.ambiguous) {
    return (
      <Card className="fade-in-up border-amber-200 bg-amber-50 p-5 space-y-3">
        <div className="flex items-center gap-2 text-amber-700">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span className="font-semibold">Búsqueda ambigua o riesgosa</span>
        </div>
        <p className="text-sm text-amber-800 leading-relaxed">{product.ambiguousMessage}</p>
        <div className="rounded-lg bg-white/80 px-3 py-2 text-xs text-amber-700">
          <strong>Ejemplos válidos:</strong> &quot;metformina 850mg&quot;, &quot;losartán 50mg tabletas&quot;, &quot;pañales adulto talla L&quot;, &quot;tiras reactivas glucosa&quot;
        </div>
      </Card>
    );
  }

  const canSearch = product.confidence >= 75 && !product.missingConcentration;

  return (
    <Card className="fade-in-up overflow-hidden border-brand-teal/20 p-0 shadow-sm">
      <div className="flex items-center gap-2 border-b border-border bg-brand-teal-soft px-5 py-3">
        <Sparkles className="h-4 w-4 text-brand-teal" />
        <span className="text-sm font-semibold text-brand-teal">Producto detectado</span>
        <Badge
          variant="secondary"
          className={cn("ml-auto text-[11px]", confidenceBg, confidenceColor, "border font-semibold")}
        >
          Confianza {product.confidence}%
        </Badge>
      </div>

      <div className="space-y-5 p-5 md:p-6">
        <div>
          <div className="text-2xl font-bold tracking-tight text-foreground">
            {product.product}
          </div>
          <div className="mt-1 text-sm text-muted-foreground">
            Búsqueda original: &ldquo;{product.originalQuery}&rdquo;
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Field label="Concentración" value={product.concentration} />
          <Field label="Presentación" value={product.presentation} />
          <Field label="Categoría" value={product.category} />
          <div>
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Receta
            </div>
            <div className="mt-1">
              {product.requiresPrescription ? (
                <Badge className="gap-1 bg-amber-100 text-amber-800 hover:bg-amber-100">
                  <ShieldAlert className="h-3 w-3" />
                  Requiere receta
                </Badge>
              ) : (
                <Badge className="gap-1 bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                  <ShieldCheck className="h-3 w-3" />
                  No requiere receta
                </Badge>
              )}
            </div>
          </div>
        </dl>

        {/* Missing concentration warning */}
        {product.missingConcentration && product.concentrationOptions && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-3">
            <div className="flex items-center gap-2 text-amber-700">
              <Info className="h-4 w-4 shrink-0" />
              <span className="text-sm font-semibold">Selecciona la concentración</span>
            </div>
            <p className="text-xs text-amber-700">
              Para buscar el grupo correcto, indica la concentración exacta indicada por tu profesional de salud.
            </p>
            <div className="flex flex-wrap gap-2">
              {product.concentrationOptions.map((c) => (
                <button
                  key={c}
                  onClick={() => onSelectConcentration?.(c)}
                  className="rounded-full border border-amber-300 bg-white px-3 py-1 text-sm font-semibold text-amber-800 hover:bg-amber-100 transition-colors"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Low confidence warning */}
        {product.confidence < 75 && !product.missingConcentration && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Confianza baja ({product.confidence}%). Verifica que el nombre sea exacto antes de buscar un grupo.
            </span>
          </div>
        )}

        <div className="flex flex-col gap-2 md:flex-row">
          <Button
            onClick={onFindGroup}
            className="flex-1 gap-2 bg-brand-teal text-white hover:bg-brand-teal/90"
            size="lg"
            disabled={!canSearch}
          >
            <Users className="h-4 w-4" />
            {canSearch ? "Buscar grupo compatible" : "Ingresa la concentración"}
          </Button>
          <Button
            onClick={onCreateGroup}
            variant="outline"
            size="lg"
            className="flex-1 gap-2"
            disabled={!canSearch}
          >
            <Plus className="h-4 w-4" />
            Crear nuevo grupo
          </Button>
        </div>
      </div>
    </Card>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 text-sm font-semibold text-foreground">{value}</div>
    </div>
  );
}
