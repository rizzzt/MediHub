"use client";

import Link from "next/link";
import type { ComponentType } from "react";
import { toast } from "sonner";
import { Activity, Building2, FileCheck2, Package, Percent, Quote, RotateCcw, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DEMO_USERS, PHARMACIES } from "@/lib/mock-data";
import { useStore } from "@/lib/store";

export default function AdminPage() {
  const {
    groups,
    quotes,
    orders,
    prescriptions,
    simulateUsers,
    simulateGoalReached,
    simulatePharmacyQuote,
    simulatePrescriptionApproval,
    simulateConfirmedPurchase,
    resetDemo,
  } = useStore();

  const avgSavings =
    groups.length === 0
      ? 0
      : groups.reduce((sum, g) => sum + ((g.individualPrice - g.groupPrice) / g.individualPrice) * 100, 0) /
        groups.length;
  const pendingRx = prescriptions.filter((p) => p.status === "pendiente_revision").length;
  const topDemand = [...groups].sort((a, b) => b.currentQuantity - a.currentQuantity)[0];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Admin MediHub</h1>
        <p className="mt-2 text-muted-foreground">
          Supervisión demo de usuarios, farmacias, grupos, cotizaciones, recetas y órdenes.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric icon={Users} label="Usuarios demo" value={DEMO_USERS.length.toString()} />
        <Metric icon={Building2} label="Farmacias demo" value={PHARMACIES.length.toString()} />
        <Metric icon={Package} label="Grupos activos" value={groups.length.toString()} />
        <Metric icon={Quote} label="Cotizaciones" value={quotes.length.toString()} />
        <Metric icon={FileCheck2} label="Recetas pendientes" value={pendingRx.toString()} tone="amber" />
        <Metric icon={Activity} label="Órdenes" value={orders.length.toString()} />
        <Metric icon={Percent} label="Ahorro promedio" value={`${avgSavings.toFixed(0)}%`} tone="green" />
        <Metric icon={Package} label="Mayor demanda" value={topDemand?.productName ?? "Sin datos"} compact />
      </div>

      <Card className="space-y-4 p-5">
        <h2 className="text-lg font-bold">Acciones Admin demo</h2>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => { simulateUsers(); toast.success("Llegaron usuarios demo"); }}>
            Simular llegada de usuarios
          </Button>
          <Button variant="outline" onClick={() => { const g = groups[0]; if (g) simulateGoalReached(g.id); toast.success("Meta alcanzada simulada"); }}>
            Simular meta alcanzada
          </Button>
          <Button variant="outline" onClick={() => { simulatePharmacyQuote(); toast.success("Cotización demo generada"); }}>
            Simular cotización de farmacia
          </Button>
          <Button variant="outline" onClick={() => { simulatePrescriptionApproval(); toast.success("Aprobación de receta simulada"); }}>
            Simular aprobación de receta
          </Button>
          <Button variant="outline" onClick={() => { simulateConfirmedPurchase(); toast.success("Compra confirmada simulada"); }}>
            Simular compra confirmada
          </Button>
          <Button asChild className="bg-brand-green text-white hover:bg-brand-green/90">
            <Link href="/admin/demo">Ejecutar demo completa</Link>
          </Button>
          <Button variant="outline" className="gap-2 border-red-200 text-destructive hover:bg-red-50" onClick={() => { resetDemo(); toast.success("Datos demo reiniciados"); }}>
            <RotateCcw className="h-4 w-4" />
            Reiniciar demo
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 text-lg font-bold">Demanda por producto</h2>
          <div className="space-y-3">
            {[...groups].sort((a, b) => b.currentQuantity - a.currentQuantity).map((g) => (
              <div key={g.id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{g.productName}</span>
                  <span className="text-muted-foreground">{g.currentQuantity}/{g.targetQuantity}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-brand-teal" style={{ width: `${Math.min(100, (g.currentQuantity / g.targetQuantity) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 text-lg font-bold">Secciones</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button asChild variant="outline"><Link href="/admin/usuarios">Usuarios</Link></Button>
            <Button asChild variant="outline"><Link href="/admin/farmacias">Farmacias</Link></Button>
            <Button asChild variant="outline"><Link href="/admin/grupos">Grupos</Link></Button>
            <Button asChild variant="outline"><Link href="/admin/demo">Modo demo</Link></Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  tone = "teal",
  compact,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone?: "teal" | "amber" | "green";
  compact?: boolean;
}) {
  const color =
    tone === "green" ? "text-brand-green bg-brand-green-soft" : tone === "amber" ? "text-amber-700 bg-amber-50" : "text-brand-teal bg-brand-teal-soft";
  return (
    <Card className="p-4">
      <div className={`mb-3 inline-flex rounded-xl p-2 ${color}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className={compact ? "truncate text-base font-bold" : "text-2xl font-bold"}>{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </Card>
  );
}
