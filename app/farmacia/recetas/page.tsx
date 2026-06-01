"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Eye, FileText, MessageSquareWarning, ShieldCheck, XCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DEMO_USERS } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { PrescriptionStatus } from "@/lib/types";

const STATUS_LABEL: Record<PrescriptionStatus, string> = {
  no_subida: "No subida",
  subida: "Subida",
  pendiente_revision: "Pendiente de revisión",
  aprobada: "Aprobada",
  observada: "Observada",
  rechazada: "Rechazada",
};

export default function RecetasFarmaciaPage() {
  const { prescriptions, groups, updatePrescriptionStatus } = useStore();
  const [comments, setComments] = useState<Record<string, string>>({});
  const visible = prescriptions.filter((p) => p.status !== "no_subida");
  const pending = visible.filter((p) => p.status === "pendiente_revision").length;
  const reviewed = visible.filter((p) => p.status === "aprobada" || p.status === "rechazada").length;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-muted/30 p-5 md:p-6">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-blue ring-1 ring-brand-blue/20">
              <ShieldCheck className="h-3.5 w-3.5" />
              Revisión manual
            </div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Recetas pendientes</h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Valida archivos asociados a grupos con receta. La revisión se realiza manualmente por farmacia autorizada.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Summary label="Pendientes" value={pending.toString()} tone="amber" />
            <Summary label="Revisadas" value={reviewed.toString()} tone="green" />
          </div>
        </div>
      </section>

      {visible.length === 0 ? (
        <Card className="p-10 text-center">
          <FileText className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="mt-3 font-semibold">No hay recetas subidas todavía</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Cuando un paciente suba una receta, aparecerá aquí para revisión manual.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {visible.map((rx) => {
            const user = DEMO_USERS.find((u) => u.id === rx.userId);
            const group = groups.find((g) => g.id === rx.groupId);
            const comment = comments[rx.id] ?? rx.pharmacyComment ?? "";

            return (
              <Card key={rx.id} className="overflow-hidden p-0">
                <div className="grid gap-0 lg:grid-cols-[1fr_420px]">
                  <div className="space-y-4 p-5 md:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <FileText className="h-5 w-5 text-brand-blue" />
                          <h2 className="text-lg font-bold">{rx.productName}</h2>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {group?.productName ?? rx.groupId}
                        </p>
                      </div>
                      <Badge className={statusClass(rx.status)}>{STATUS_LABEL[rx.status]}</Badge>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <Info label="Paciente" value={user?.name ?? "Usuario demo"} />
                      <Info label="Archivo" value={rx.fileName} />
                      <Info label="Fecha de subida" value={new Date(rx.uploadedAt).toLocaleString("es-PE")} />
                      <Info label="Estado" value={STATUS_LABEL[rx.status]} />
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-border bg-muted/20 p-5 md:p-6 lg:border-l lg:border-t-0">
                    <label className="space-y-1.5 text-sm font-medium">
                      <span>Comentario para el paciente</span>
                      <Textarea
                        value={comment}
                        onChange={(e) => setComments((prev) => ({ ...prev, [rx.id]: e.target.value }))}
                        placeholder="Ej: receta legible, requiere reenviar foto, falta sello..."
                        rows={4}
                      />
                    </label>

                    <div className="grid gap-2 sm:grid-cols-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="gap-2"
                        onClick={() => toast.info("Archivo disponible para revisión manual", { description: rx.fileName })}
                      >
                        <Eye className="h-4 w-4" />
                        Ver archivo
                      </Button>
                      <Button
                        type="button"
                        className="gap-2 bg-brand-green text-white hover:bg-brand-green/90"
                        onClick={() => updatePrescriptionStatus(rx.id, "aprobada", comment || "Receta aprobada por farmacia.")}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Aprobar
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="gap-2 border-amber-300 text-amber-700 hover:bg-amber-50"
                        onClick={() => updatePrescriptionStatus(rx.id, "observada", comment || "La farmacia solicitó corregir o reenviar la receta.")}
                      >
                        <MessageSquareWarning className="h-4 w-4" />
                        Observar
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="gap-2 border-red-200 text-destructive hover:bg-red-50"
                        onClick={() => updatePrescriptionStatus(rx.id, "rechazada", comment || "Receta rechazada por farmacia. No se puede confirmar esta compra.")}
                      >
                        <XCircle className="h-4 w-4" />
                        Rechazar
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted/60 px-3 py-2">
      <div className="text-[11px] font-medium uppercase text-muted-foreground">{label}</div>
      <div className="mt-1 truncate text-sm font-semibold">{value}</div>
    </div>
  );
}

function Summary({ label, value, tone }: { label: string; value: string; tone: "amber" | "green" }) {
  return (
    <div className={cn("rounded-xl bg-white px-4 py-3 shadow-sm", tone === "amber" && "text-amber-700", tone === "green" && "text-brand-green")}>
      <div className="text-lg font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function statusClass(status: PrescriptionStatus) {
  if (status === "aprobada") return "bg-brand-green-soft text-brand-green";
  if (status === "rechazada") return "bg-red-50 text-destructive";
  if (status === "observada") return "bg-amber-50 text-amber-700";
  return "bg-amber-50 text-amber-700";
}
