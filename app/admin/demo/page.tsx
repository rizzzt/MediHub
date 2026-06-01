"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Play, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StepperTimeline } from "@/components/medgroup/StepperTimeline";
import { useStore } from "@/lib/store";
import { PATIENT_DEMO_ID } from "@/lib/mock-data";

const DEMO_STEPS = [
  "Búsqueda de producto",
  "Receta subida",
  "Match de grupo",
  "Meta alcanzada",
  "Cotización recibida",
  "Score calculado",
  "Oferta seleccionada",
  "Compra confirmada",
  "Receta aprobada",
  "Pedido en preparación",
];

const VISUAL_STEPS = DEMO_STEPS.map((label) => ({ label }));

export default function AdminDemoPage() {
  const router = useRouter();
  const { runFullDemo, resetDemo, login } = useStore();
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [currentVisualStep, setCurrentVisualStep] = useState(0);
  const [done, setDone] = useState(false);

  const run = async () => {
    setRunning(true);
    setDone(false);
    setLog([]);
    setCurrentVisualStep(0);
    await runFullDemo((step, label) => {
      setLog((prev) => [`${step}. ${label}`, ...prev].slice(0, 12));
      setCurrentVisualStep(Math.min(VISUAL_STEPS.length - 1, Math.max(0, step - 4)));
    });
    setRunning(false);
    setDone(true);
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Modo demo end-to-end</h1>
        <p className="mt-2 text-muted-foreground">
          Ejecuta el flujo completo: búsqueda de producto, receta subida, grupo, cotización, score, compra y aprobación por farmacia.
        </p>
      </header>

      <Card className="space-y-5 border-brand-green/30 bg-brand-green-soft/20 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Demo completa de MediHub</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Simula metformina 850mg con receta demo y oferta de Farmacia SaludPlus.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="gap-2"
              disabled={running}
              onClick={() => {
                resetDemo();
                setLog([]);
                setDone(false);
                setCurrentVisualStep(0);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Reiniciar demo
            </Button>
            <Button onClick={run} disabled={running} className="gap-2 bg-brand-green text-white hover:bg-brand-green/90">
              <Play className="h-4 w-4" />
              {running ? "Ejecutando..." : "Ejecutar demo completa"}
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="space-y-4 p-5">
          <h2 className="text-lg font-bold">Timeline visual</h2>
          <StepperTimeline steps={VISUAL_STEPS} currentIndex={done ? VISUAL_STEPS.length : currentVisualStep} />
        </Card>

        <Card className="space-y-4 p-5">
          <h2 className="text-lg font-bold">Eventos de simulación</h2>
          {log.length === 0 ? (
            <p className="text-sm text-muted-foreground">Presiona “Ejecutar demo completa” para iniciar.</p>
          ) : (
            <div className="space-y-2">
              {log.map((item, index) => (
                <div key={`${item}-${index}`} className="rounded-xl bg-muted/50 px-3 py-2 text-sm">
                  {item}
                </div>
              ))}
            </div>
          )}
          {done && (
            <div className="space-y-3 rounded-xl border border-brand-green/30 bg-brand-green-soft p-4">
              <div className="flex items-center gap-2 font-semibold text-brand-green">
                <CheckCircle2 className="h-5 w-5" />
                Demo completada exitosamente
              </div>
              <p className="text-sm text-muted-foreground">
                La orden de Ana, la receta aprobada y el pedido en preparación quedaron guardados en localStorage.
              </p>
              <Button
                className="bg-brand-teal text-white hover:bg-brand-teal/90"
                onClick={() => {
                  login(PATIENT_DEMO_ID);
                  router.push("/mi-compra");
                }}
              >
                Ver Mi compra como paciente
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
