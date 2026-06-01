import { ShieldCheck } from "lucide-react";

export function TrustBanner() {
  return (
    <div className="rounded-xl border border-border bg-muted/40 px-5 py-4 text-sm text-muted-foreground">
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" />
        <p className="leading-relaxed">
          <strong className="font-semibold text-foreground">MediHub</strong> agrupa demanda y
          conecta con farmacias autorizadas. La venta, dispensación y validación final la realiza
          la farmacia autorizada.{" "}
          <strong className="font-semibold text-foreground">
            MediHub no vende ni dispensa medicamentos directamente.
          </strong>
        </p>
      </div>
    </div>
  );
}
