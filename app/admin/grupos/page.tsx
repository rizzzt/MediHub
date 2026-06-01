"use client";

import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GroupProgressBar } from "@/components/medgroup/GroupProgressBar";
import { useStore } from "@/lib/store";
import type { GroupStatus } from "@/lib/types";

const NEXT_STATUS: GroupStatus[] = [
  "abierto",
  "meta_alcanzada",
  "cotizando",
  "oferta_encontrada",
  "compra_confirmada",
  "cerrado",
];

export default function AdminGruposPage() {
  const { groups, updateGroupStatus, simulateGoalReached, simulatePharmacyQuote } = useStore();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Grupos activos</h1>
        <p className="mt-2 text-muted-foreground">
          Supervisión operativa de metas, estados y solicitudes de cotización.
        </p>
      </header>

      <div className="space-y-4">
        {groups.map((group) => (
          <Card key={group.id} className="space-y-4 p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 className="text-lg font-bold">{group.productName}</h2>
                <p className="text-sm text-muted-foreground">
                  {group.presentation} · {group.city} · {group.timeRemaining}
                </p>
              </div>
              <Badge className="bg-brand-teal-soft text-brand-teal">{group.status}</Badge>
            </div>

            <GroupProgressBar current={group.currentQuantity} target={group.targetQuantity} />

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <Small label="Personas interesadas" value={group.currentQuantity.toString()} />
              <Small label="Unidades comprometidas" value={group.currentQuantity.toString()} />
              <Small label="Meta" value={group.targetQuantity.toString()} />
              <Small label="Recetas pendientes" value={group.requiresPrescription ? String(group.prescriptionsPending ?? 0) : "No aplica"} />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  simulateGoalReached(group.id);
                  toast.success("Meta alcanzada simulada");
                }}
              >
                Simular meta alcanzada
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  updateGroupStatus(group.id, "cotizando");
                  toast.success("Grupo cambiado a cotizando");
                }}
              >
                Cambiar a cotizando
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  simulatePharmacyQuote(group.id);
                  toast.success("Cotización demo generada");
                }}
              >
                Simular cotización
              </Button>
              {NEXT_STATUS.map((status) => (
                <Button key={status} size="sm" variant="ghost" onClick={() => updateGroupStatus(group.id, status)}>
                  {status}
                </Button>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Small({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted/60 p-3">
      <div className="text-[11px] font-medium uppercase text-muted-foreground">{label}</div>
      <div className="mt-1 font-bold">{value}</div>
    </div>
  );
}
