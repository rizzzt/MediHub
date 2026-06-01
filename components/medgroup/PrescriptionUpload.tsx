"use client";

import { useState } from "react";
import { Upload, FileText, CheckCircle2, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PrescriptionStatus } from "@/lib/types";

interface Props {
  status: PrescriptionStatus;
  fileName?: string;
  pharmacyComment?: string;
  onUpload: (file: File) => void | Promise<void>;
  onRemove?: () => void;
}

const STATUS_CONFIG: Record<
  PrescriptionStatus,
  { label: string; color: string; icon: React.ComponentType<{ className?: string }> }
> = {
  no_subida: { label: "No subida", color: "text-muted-foreground", icon: Upload },
  subida: { label: "Subida", color: "text-brand-teal", icon: FileText },
  pendiente_revision: { label: "Pendiente de revisión por farmacia", color: "text-amber-700", icon: FileText },
  aprobada: { label: "Aprobada por farmacia", color: "text-brand-green", icon: CheckCircle2 },
  observada: { label: "Observada por farmacia — corrige y reenvía", color: "text-amber-700", icon: AlertTriangle },
  rechazada: { label: "Rechazada por farmacia", color: "text-destructive", icon: AlertTriangle },
};

export function PrescriptionUpload({ status, fileName, pharmacyComment, onUpload, onRemove }: Props) {
  const [dragging, setDragging] = useState(false);

  const handleFile = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      alert("El archivo no puede superar los 5MB.");
      return;
    }
    const allowed = ["image/jpeg", "image/png", "application/pdf"];
    if (!allowed.includes(file.type)) {
      alert("Solo se aceptan archivos JPG, PNG o PDF.");
      return;
    }
    void onUpload(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const StatusIcon = STATUS_CONFIG[status].icon;

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-2">
        <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          Receta requerida
        </div>
        <p className="text-sm text-amber-700 leading-relaxed">
          Este producto requiere receta. Para unirte al grupo y poder confirmar la compra, debes
          subir una receta válida. La farmacia autorizada la revisará antes de la entrega.
        </p>
        <p className="text-xs text-amber-600">
          MediHub no valida recetas. La revisión corresponde a la farmacia autorizada. No se realiza lectura automática ni análisis del archivo.
        </p>
      </div>

      {/* Current status */}
      {status !== "no_subida" && (
        <div
          className={cn(
            "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium",
            status === "aprobada"
              ? "bg-brand-green-soft text-brand-green"
              : status === "rechazada"
                ? "bg-red-50 text-destructive"
                : "bg-amber-50 text-amber-700",
          )}
        >
          <StatusIcon className="h-4 w-4 shrink-0" />
          <div>
            <div className="font-semibold">{STATUS_CONFIG[status].label}</div>
            {fileName && <div className="text-xs opacity-80 mt-0.5">{fileName}</div>}
            {pharmacyComment && (
              <div className="mt-1 text-xs border-t border-current/20 pt-1">{pharmacyComment}</div>
            )}
          </div>
          {onRemove && status !== "aprobada" && (
            <button onClick={onRemove} className="ml-auto text-current/60 hover:text-current">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Upload area */}
      {(status === "no_subida" || status === "observada" || status === "rechazada") && (
        <label
          className={cn(
            "flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors",
            dragging
              ? "border-brand-teal bg-brand-teal-soft"
              : "border-border hover:border-brand-teal/50 hover:bg-brand-teal-soft/30",
          )}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <Upload className="h-8 w-8 text-muted-foreground" />
          <div>
            <div className="text-sm font-semibold text-foreground">
              {status === "observada" ? "Subir nueva receta corregida" : "Subir receta"}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">JPG, PNG o PDF · Máx. 5MB</div>
          </div>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
        </label>
      )}
    </div>
  );
}
