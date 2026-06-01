"use client";

import Link from "next/link";
import type { ComponentType } from "react";
import {
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  FileCheck2,
  Package,
  Send,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GroupProgressBar } from "@/components/medgroup/GroupProgressBar";
import { useStore } from "@/lib/store";

export default function FarmaciaPage() {
  const { groups, quotes, prescriptions, currentUser } = useStore();
  const pharmacyQuotes = quotes.filter((q) => q.pharmacyId === currentUser?.pharmacyId);
  const requests = groups.filter((g) =>
    ["meta_alcanzada", "cotizando", "oferta_encontrada"].includes(g.status),
  );
  const demand = requests.reduce((sum, g) => sum + g.currentQuantity, 0);
  const pendingRx = prescriptions.filter((p) => p.status === "pendiente_revision");
  const potentialSales = requests.reduce((sum, g) => sum + g.currentQuantity * g.groupPrice, 0);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-brand-blue/20 bg-brand-blue-soft/30 p-5 md:p-6">
        <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-brand-blue ring-1 ring-brand-blue/20">
              <ShieldCheck className="h-3.5 w-3.5" />
              Farmacia autorizada
            </div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Panel farmacia</h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Prioriza solicitudes listas para cotizar, revisa recetas y monitorea ofertas enviadas.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 lg:justify-end">
            <Button asChild className="bg-brand-blue text-white hover:bg-brand-blue/90">
              <Link href="/farmacia/solicitudes">
                Cotizar grupos <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="bg-white/80">
              <Link href="/farmacia/recetas">Revisar recetas</Link>
            </Button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Metric icon={ClipboardList} label="Solicitudes" value={requests.length.toString()} />
          <Metric icon={Package} label="Demanda" value={`${demand} u.`} />
          <Metric icon={Send} label="Ofertas" value={pharmacyQuotes.length.toString()} />
          <Metric icon={FileCheck2} label="Recetas" value={pendingRx.length.toString()} tone="amber" />
          <Metric icon={TrendingUp} label="Venta potencial" value={`S/ ${potentialSales.toFixed(0)}`} tone="green" />
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <Card className="p-0">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-lg font-bold">Solicitudes listas para cotizar</h2>
              <p className="text-sm text-muted-foreground">Grupos con meta alcanzada o en proceso de cotización.</p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/farmacia/solicitudes">Ver todas</Link>
            </Button>
          </div>
          <div className="divide-y divide-border">
            {requests.slice(0, 5).map((group) => (
              <div key={group.id} className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_auto] md:items-center">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{group.productName}</h3>
                    <Badge className="bg-brand-teal-soft text-brand-teal">{statusLabel(group.status)}</Badge>
                    {group.requiresPrescription && (
                      <Badge className="bg-amber-50 text-amber-700">Recetas: {group.prescriptionsPending ?? 0}</Badge>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {group.presentation} · {group.city} · {group.currentQuantity}/{group.targetQuantity} unidades
                  </div>
                  <GroupProgressBar current={group.currentQuantity} target={group.targetQuantity} showLabel={false} size="sm" />
                </div>
                <Button asChild className="bg-brand-blue text-white hover:bg-brand-blue/90">
                  <Link href="/farmacia/solicitudes">Cotizar</Link>
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <aside className="space-y-4">
          <Card className="space-y-4 p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-green-soft text-brand-green">
                <BadgeCheck className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-bold">Operación segura</h2>
                <p className="text-xs text-muted-foreground">Validación manual antes de dispensar.</p>
              </div>
            </div>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>La farmacia revisa manualmente recetas asociadas a productos sujetos a validación.</p>
              <p>MediHub conserva trazabilidad del archivo para revisión de farmacia y administración.</p>
            </div>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link href="/farmacia/recetas">
                Ver recetas pendientes <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </Card>

          <Card className="space-y-3 p-5">
            <h2 className="font-bold">Próximas acciones</h2>
            <ActionRow label="Cotizar grupos listos" value={requests.length.toString()} />
            <ActionRow label="Revisar recetas" value={pendingRx.length.toString()} />
            <ActionRow label="Ofertas enviadas" value={pharmacyQuotes.length.toString()} />
          </Card>
        </aside>
      </section>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  tone = "teal",
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone?: "teal" | "amber" | "green";
}) {
  const color =
    tone === "green"
      ? "text-brand-green bg-brand-green-soft"
      : tone === "amber"
        ? "text-amber-700 bg-amber-50"
        : "text-brand-teal bg-brand-teal-soft";
  return (
    <Card className="bg-white/80 p-4 shadow-sm">
      <div className={`mb-3 inline-flex rounded-lg p-2 ${color}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </Card>
  );
}

function ActionRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-muted/60 px-3 py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    meta_alcanzada: "Meta alcanzada",
    cotizando: "Cotizando",
    oferta_encontrada: "Con oferta",
  };
  return labels[status] ?? status;
}
