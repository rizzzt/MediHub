import { ShieldCheck, MapPin, Star, FileText, Truck, BadgeCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PHARMACIES } from "@/lib/mock-data";

interface Props {
  pharmacyId: string;
}

export function PharmacyTrustCard({ pharmacyId }: Props) {
  const pharmacy = PHARMACIES.find((p) => p.id === pharmacyId || p.profileId === pharmacyId);
  if (!pharmacy) return null;

  return (
    <Card className="space-y-4 border-brand-teal/20 bg-brand-teal-soft/20 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-bold text-foreground text-lg">{pharmacy.name}</div>
          {pharmacy.ruc && (
            <div className="text-xs text-muted-foreground mt-0.5">RUC: {pharmacy.ruc}</div>
          )}
        </div>
        <Badge className="gap-1 bg-brand-blue-soft text-brand-blue hover:bg-brand-blue-soft shrink-0">
          <BadgeCheck className="h-3 w-3" /> Farmacia autorizada
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span>Reputación: <strong className="text-foreground">{pharmacy.reputation}/100</strong></span>
        </div>
        {pharmacy.address && (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            <span className="truncate">{pharmacy.city}</span>
          </div>
        )}
        {pharmacy.emitsInvoice && (
          <div className="flex items-center gap-1.5 text-brand-teal">
            <FileText className="h-3.5 w-3.5" />
            <span>Emite boleta/factura</span>
          </div>
        )}
        {pharmacy.pharmacistValidation && (
          <div className="flex items-center gap-1.5 text-brand-teal">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Químico farmacéutico</span>
          </div>
        )}
        {pharmacy.hasDelivery && (
          <div className="flex items-center gap-1.5 text-brand-teal">
            <Truck className="h-3.5 w-3.5" />
            <span>Delivery disponible</span>
          </div>
        )}
        <div className="flex items-center gap-1.5 text-brand-green">
          <BadgeCheck className="h-3.5 w-3.5" />
          <span>{pharmacy.verificationStatus === "verificada" ? "Verificada" : "Pendiente"}</span>
        </div>
      </div>

      <p className="text-xs text-muted-foreground border-t border-border/60 pt-3 leading-relaxed">
        La venta, dispensación y validación final la realiza la farmacia autorizada. MediHub agrupa
        demanda y facilita la negociación.
      </p>
    </Card>
  );
}
