"use client";

import Link from "next/link";
import { CalendarClock, PackageCheck, ShieldAlert, ShoppingBag } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StepperTimeline } from "@/components/medgroup/StepperTimeline";
import { PrescriptionUpload } from "@/components/medgroup/PrescriptionUpload";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

const ORDER_STEPS = [
  { label: "Interés confirmado" },
  { label: "Receta subida", description: "Aplica solo si el producto la requiere." },
  { label: "Oferta aceptada" },
  { label: "Validación de farmacia" },
  { label: "Preparación" },
  { label: "Entrega o recojo" },
];

const STATUS_INDEX: Record<OrderStatus, number> = {
  interes_confirmado: 0,
  receta_subida: 1,
  oferta_aceptada: 2,
  validacion_farmacia: 3,
  preparacion: 4,
  entrega_recojo: 5,
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  interes_confirmado: "Interés confirmado",
  receta_subida: "Receta subida",
  oferta_aceptada: "Oferta aceptada",
  validacion_farmacia: "Validación de farmacia",
  preparacion: "Preparación",
  entrega_recojo: "Entrega o recojo",
};

export default function MiCompraPage() {
  const { currentUser, orders, prescriptions, uploadPrescription } = useStore();
  const myOrders = orders.filter((o) => o.userId === currentUser?.id);

  if (myOrders.length === 0) {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Mi compra</h1>
          <p className="mt-2 text-muted-foreground">
            Aquí verás tus compras grupales confirmadas y el estado de receta cuando aplique.
          </p>
        </header>
        <Card className="space-y-4 p-8 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-muted-foreground" />
          <div>
            <h2 className="font-semibold">Todavía no tienes compras confirmadas</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Busca un producto o entra a un grupo activo para iniciar el flujo.
            </p>
          </div>
          <Button asChild className="bg-brand-teal text-white hover:bg-brand-teal/90">
            <Link href="/buscar">Buscar producto</Link>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Mi compra</h1>
        <p className="mt-2 text-muted-foreground">
          Seguimiento de tus pedidos, ahorros y validación por farmacia autorizada.
        </p>
      </header>

      <div className="space-y-4">
        {myOrders.map((order) => {
          const rx = prescriptions.find((p) => p.id === order.prescriptionId);
          const savings = (order.individualPrice - order.finalUnitPrice) * order.quantity;
          const blocked = rx?.status === "rechazada";

          return (
            <Card key={order.id} className="overflow-hidden p-0">
              <div className="grid gap-5 p-5 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="space-y-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <h2 className="text-xl font-bold">{order.productName}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {order.quantity} unidad{order.quantity > 1 ? "es" : ""} · {order.pharmacyName}
                      </p>
                    </div>
                    <Badge
                      className={cn(
                        blocked
                          ? "bg-red-50 text-destructive"
                          : "bg-brand-teal-soft text-brand-teal",
                      )}
                    >
                      {blocked ? "Compra detenida" : STATUS_LABEL[order.status]}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    <Metric label="Precio final unitario" value={`S/ ${order.finalUnitPrice.toFixed(2)}`} />
                    <Metric label="Precio normal" value={`S/ ${order.individualPrice.toFixed(2)}`} />
                    <Metric label="Ahorro total" value={`S/ ${savings.toFixed(2)}`} tone="green" />
                    <Metric label="Entrega estimada" value={order.estimatedDelivery ?? "Por confirmar"} />
                  </div>

                  <div className="rounded-xl border border-border bg-muted/30 p-4">
                    <StepperTimeline steps={ORDER_STEPS} currentIndex={STATUS_INDEX[order.status]} />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="rounded-xl border border-border p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
                      <ShieldAlert className="h-4 w-4 text-amber-700" />
                      Estado de receta
                    </div>
                    {order.requiresPrescription ? (
                      <>
                        <p className="mb-3 text-sm text-muted-foreground">
                          {rx?.status === "aprobada" && "Receta aprobada por farmacia."}
                          {rx?.status === "rechazada" && "Receta rechazada por farmacia. No se puede confirmar esta compra."}
                          {rx?.status === "observada" && "La farmacia solicitó corregir o reenviar la receta."}
                          {(!rx || rx.status === "pendiente_revision") &&
                            "Pendiente de validación de receta por farmacia."}
                        </p>
                        <PrescriptionUpload
                          status={rx?.status ?? "no_subida"}
                          fileName={rx?.fileName}
                          pharmacyComment={rx?.pharmacyComment}
                          onUpload={(file) => {
                            if (!currentUser) return;
                            void uploadPrescription(file, currentUser.id, order.groupId, order.productName);
                          }}
                        />
                      </>
                    ) : (
                      <p className="text-sm text-muted-foreground">No requiere receta.</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 rounded-xl bg-brand-green-soft p-4 text-sm text-brand-green">
                    <PackageCheck className="h-4 w-4 shrink-0" />
                    <span>La venta y dispensación corresponde a la farmacia autorizada.</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-brand-blue-soft p-4 text-sm text-brand-blue">
                    <CalendarClock className="h-4 w-4 shrink-0" />
                    <span>MediHub agrupa demanda y facilita la negociación.</span>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: "green" }) {
  return (
    <div className={cn("rounded-xl bg-muted/60 p-3", tone === "green" && "bg-brand-green-soft")}>
      <div className="text-[11px] font-medium uppercase text-muted-foreground">{label}</div>
      <div className={cn("mt-1 text-base font-bold", tone === "green" && "text-brand-green")}>
        {value}
      </div>
    </div>
  );
}
