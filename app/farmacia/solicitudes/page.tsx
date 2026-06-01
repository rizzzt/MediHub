"use client";

import { useState } from "react";
import type { ComponentType, ReactNode } from "react";
import { toast } from "sonner";
import { Clock, MapPin, Package, Send, ShieldAlert, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { GroupProgressBar } from "@/components/medgroup/GroupProgressBar";
import { useStore } from "@/lib/store";
import { PHARMACY_DEMO_ID } from "@/lib/mock-data";

export default function SolicitudesFarmaciaPage() {
  const { groups, addQuote, updateGroupStatus, currentUser } = useStore();
  const requests = groups.filter((g) =>
    ["meta_alcanzada", "cotizando", "oferta_encontrada"].includes(g.status),
  );
  const demand = requests.reduce((sum, group) => sum + group.currentQuantity, 0);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-muted/30 p-5 md:p-6">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Solicitudes de cotización</h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Envía ofertas para grupos que alcanzaron meta o ya están comparando precios.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Summary label="Solicitudes" value={requests.length.toString()} />
            <Summary label="Demanda total" value={`${demand} u.`} />
          </div>
        </div>
      </section>

      <div className="space-y-4">
        {requests.map((group) => (
          <RequestCard
            key={group.id}
            group={group}
            onSubmit={async (values) => {
              try {
                await addQuote({
                  groupId: group.id,
                  pharmacyId: currentUser?.pharmacyId ?? PHARMACY_DEMO_ID,
                  individualPrice: values.individualPrice,
                  groupPrice: values.groupPrice,
                  stock: values.stock,
                  deliveryHours: values.deliveryHours,
                  delivery: values.delivery,
                  comment: values.comment,
                });
                updateGroupStatus(group.id, "oferta_encontrada");
                toast.success("Cotización enviada", {
                  description: "La oferta ya aparece en el comparador del grupo.",
                });
              } catch {
                toast.error("No se pudo enviar la cotización");
              }
            }}
          />
        ))}
      </div>
    </div>
  );
}

function RequestCard({
  group,
  onSubmit,
}: {
  group: {
    id: string;
    productName: string;
    presentation: string;
    city: string;
    currentQuantity: number;
    targetQuantity: number;
    timeRemaining: string;
    requiresPrescription: boolean;
    prescriptionsPending?: number;
    status: string;
    individualPrice: number;
    groupPrice: number;
  };
  onSubmit: (values: {
    individualPrice: number;
    groupPrice: number;
    stock: number;
    deliveryHours: number;
    delivery: boolean;
    comment: string;
  }) => void | Promise<void>;
}) {
  const [individualPrice, setIndividualPrice] = useState(group.individualPrice.toString());
  const [groupPrice, setGroupPrice] = useState(group.groupPrice.toString());
  const [stock, setStock] = useState(Math.max(group.currentQuantity, group.targetQuantity).toString());
  const [deliveryHours, setDeliveryHours] = useState("24");
  const [delivery, setDelivery] = useState(true);
  const [comment, setComment] = useState("Stock disponible para entrega por farmacia autorizada.");

  const progress = Math.min(100, Math.round((group.currentQuantity / group.targetQuantity) * 100));

  return (
    <Card className="overflow-hidden p-0">
      <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_480px]">
        <div className="space-y-5 p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold">{group.productName}</h2>
                <Badge className="bg-brand-teal-soft text-brand-teal">{statusLabel(group.status)}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{group.presentation}</p>
            </div>
            <Badge className={progress >= 100 ? "bg-brand-green-soft text-brand-green" : "bg-amber-50 text-amber-700"}>
              {progress}% de meta
            </Badge>
          </div>

          <div className="space-y-2">
            <GroupProgressBar current={group.currentQuantity} target={group.targetQuantity} showLabel={false} size="sm" />
            <div className="text-xs text-muted-foreground">
              {group.currentQuantity}/{group.targetQuantity} unidades comprometidas
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Info icon={MapPin} label="Ciudad" value={group.city} />
            <Info icon={Package} label="Cantidad acumulada" value={`${group.currentQuantity}/${group.targetQuantity} u.`} />
            <Info icon={Clock} label="Tiempo restante" value={group.timeRemaining} />
            <Info
              icon={ShieldAlert}
              label="Requiere receta"
              value={group.requiresPrescription ? `Sí · ${group.prescriptionsPending ?? 0} pendientes` : "No"}
            />
          </div>
        </div>

        <form
          className="border-t border-border bg-muted/20 p-5 md:p-6 lg:border-l lg:border-t-0"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit({
              individualPrice: Number(individualPrice),
              groupPrice: Number(groupPrice),
              stock: Number(stock),
              deliveryHours: Number(deliveryHours),
              delivery,
              comment,
            });
          }}
        >
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-brand-blue" />
            <h3 className="font-semibold">Oferta de la farmacia</h3>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Precio individual normal">
              <Input value={individualPrice} onChange={(e) => setIndividualPrice(e.target.value)} type="number" step="0.01" min="0" />
            </Field>
            <Field label="Precio grupal ofrecido">
              <Input value={groupPrice} onChange={(e) => setGroupPrice(e.target.value)} type="number" step="0.01" min="0" />
            </Field>
            <Field label="Stock disponible">
              <Input value={stock} onChange={(e) => setStock(e.target.value)} type="number" min="0" />
            </Field>
            <Field label="Tiempo de entrega (horas)">
              <Input value={deliveryHours} onChange={(e) => setDeliveryHours(e.target.value)} type="number" min="1" />
            </Field>
          </div>

          <label className="mt-3 flex items-center gap-2 text-sm font-medium">
            <Checkbox checked={delivery} onCheckedChange={(checked) => setDelivery(Boolean(checked))} />
            Delivery disponible
          </label>

          <Field label="Comentario" className="mt-3">
            <Textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} />
          </Field>

          <Button className="mt-4 w-full gap-2 bg-brand-blue text-white hover:bg-brand-blue/90">
            <Send className="h-4 w-4" />
            Enviar cotización
          </Button>
        </form>
      </div>
    </Card>
  );
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-muted/60 p-3">
      <div className="flex items-center gap-1.5 text-xs font-medium uppercase text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <div className="mt-1 font-semibold">{value}</div>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`space-y-1.5 text-sm font-medium ${className ?? ""}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white px-4 py-3 shadow-sm">
      <div className="text-lg font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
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
