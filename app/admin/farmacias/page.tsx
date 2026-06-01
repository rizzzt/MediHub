"use client";

import { toast } from "sonner";
import { BadgeCheck, Ban, Building2, MapPin, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PHARMACIES } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function AdminFarmaciasPage() {
  const { pharmacyVerifications, updatePharmacyVerification } = useStore();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Farmacias demo</h1>
        <p className="mt-2 text-muted-foreground">
          Gestión de estado de verificación para farmacias autorizadas demo.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        {PHARMACIES.map((pharmacy) => {
          const status = pharmacyVerifications[pharmacy.id] ?? pharmacy.verificationStatus;
          return (
            <Card key={pharmacy.id} className="space-y-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-brand-blue" />
                    <h2 className="font-bold">{pharmacy.name}</h2>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">RUC demo: {pharmacy.ruc}</p>
                </div>
                <Badge
                  className={cn(
                    status === "verificada"
                      ? "bg-brand-green-soft text-brand-green"
                      : status === "suspendida"
                        ? "bg-red-50 text-destructive"
                        : "bg-amber-50 text-amber-700",
                  )}
                >
                  {status}
                </Badge>
              </div>

              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {pharmacy.address}</div>
                <div className="flex items-center gap-2"><Star className="h-4 w-4 text-amber-500" /> Reputación {pharmacy.reputation}/100</div>
                <div>Emite boleta/factura: {pharmacy.emitsInvoice ? "Sí" : "No"}</div>
                <div>Validación por químico farmacéutico: {pharmacy.pharmacistValidation ? "Sí" : "No"}</div>
              </div>

              <div className="flex gap-2">
                <Button
                  className="flex-1 gap-2 bg-brand-green text-white hover:bg-brand-green/90"
                  onClick={() => {
                    updatePharmacyVerification(pharmacy.id, "verificada");
                    toast.success("Farmacia verificada");
                  }}
                >
                  <BadgeCheck className="h-4 w-4" />
                  Verificar farmacia
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2 border-red-200 text-destructive hover:bg-red-50"
                  onClick={() => {
                    updatePharmacyVerification(pharmacy.id, "suspendida");
                    toast.success("Farmacia suspendida");
                  }}
                >
                  <Ban className="h-4 w-4" />
                  Suspender
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
