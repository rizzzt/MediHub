import Link from "next/link";
import { MapPin, Clock, ShieldAlert, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GroupProgressBar } from "./GroupProgressBar";
import { SavingsBadge } from "./SavingsBadge";
import { cn } from "@/lib/utils";
import type { PurchaseGroup } from "@/lib/types";

const STATUS_LABELS: Record<string, string> = {
  abierto: "Abierto",
  meta_alcanzada: "Meta alcanzada",
  cotizando: "Cotizando",
  oferta_encontrada: "Oferta encontrada",
  compra_confirmada: "Confirmado",
  cerrado: "Cerrado",
};

const STATUS_COLORS: Record<string, string> = {
  abierto: "bg-brand-teal-soft text-brand-teal",
  meta_alcanzada: "bg-brand-green-soft text-brand-green",
  cotizando: "bg-amber-100 text-amber-800",
  oferta_encontrada: "bg-brand-green-soft text-brand-green",
  compra_confirmada: "bg-muted text-muted-foreground",
  cerrado: "bg-muted text-muted-foreground",
};

interface Props {
  group: PurchaseGroup;
}

export function PurchaseGroupCard({ group }: Props) {
  const hasPrice = group.individualPrice > 0 && group.groupPrice > 0;
  const savingsPct = hasPrice
    ? Math.round(((group.individualPrice - group.groupPrice) / group.individualPrice) * 100)
    : null;

  return (
    <Link href={`/grupos/${group.id}`} className="block group">
      <Card className="space-y-4 p-5 transition-all hover:shadow-md hover:border-brand-teal/30 group-hover:-translate-y-0.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-bold text-foreground truncate">{group.productName}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{group.presentation}</p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <Badge className={cn("text-[11px]", STATUS_COLORS[group.status])}>
              {STATUS_LABELS[group.status]}
            </Badge>
            {group.requiresPrescription && (
              <span className="inline-flex items-center gap-0.5 text-[10px] text-amber-700">
                <ShieldAlert className="h-3 w-3" />
                Receta
              </span>
            )}
          </div>
        </div>

        <GroupProgressBar
          current={group.currentQuantity}
          target={group.targetQuantity}
          showLabel={false}
          size="sm"
        />

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {group.currentQuantity}/{group.targetQuantity} unidades
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> {group.city}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {group.timeRemaining}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Precio grupal
            </div>
            <div className="text-lg font-bold text-brand-teal">
              {hasPrice ? `S/ ${group.groupPrice.toFixed(2)}` : "Pendiente de cotizaci?n"}
            </div>
            <div className="text-xs text-muted-foreground">
              {group.usersCount ?? 0} usuarios · {group.unitLabel ?? "unidad"}
            </div>
          </div>
          {savingsPct !== null ? (
            <SavingsBadge percent={savingsPct} size="sm" />
          ) : (
            <span className="text-xs font-semibold text-muted-foreground">Ahorro pendiente</span>
          )}
        </div>
      </Card>
    </Link>
  );
}
