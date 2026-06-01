"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  Minus,
  Plus,
  Sparkles,
  Users,
  Clock,
  MapPin,
  ShieldAlert,
  CheckCircle2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { GroupProgressBar } from "@/components/medgroup/GroupProgressBar";
import { SavingsBadge } from "@/components/medgroup/SavingsBadge";
import { StepperTimeline } from "@/components/medgroup/StepperTimeline";
import { QuoteComparisonCard } from "@/components/medgroup/QuoteComparisonCard";
import { TrustBanner } from "@/components/medgroup/TrustBanner";
import { PrescriptionUpload } from "@/components/medgroup/PrescriptionUpload";
import { PharmacyTrustCard } from "@/components/medgroup/PharmacyTrustCard";
import { useStore } from "@/lib/store";
import { scoreQuotes } from "@/lib/scoring";
import { generateOfferExplanation } from "@/lib/ai";
import type { PrescriptionStatus } from "@/lib/types";

const STEPS = [
  { label: "Producto detectado", description: "La búsqueda inteligente identificó el producto." },
  { label: "Usuario sube receta", description: "Aplica para productos con prescripción." },
  { label: "Meta alcanzada", description: "El grupo tiene suficientes unidades comprometidas." },
  { label: "Farmacia cotiza", description: "Las farmacias autorizadas envían ofertas." },
  { label: "Usuario confirma compra", description: "Acepta la mejor oferta para su pedido." },
  { label: "Farmacia valida y entrega", description: "La farmacia revisa, prepara y entrega." },
];

function statusToStep(status: string, reached: boolean, hasPrescription: boolean): number {
  if (status === "compra_confirmada") return 7;
  if (status === "oferta_encontrada") return 4;
  if (status === "cotizando") return 3;
  if (status === "meta_alcanzada") return 2;
  if (reached) return 2;
  if (hasPrescription) return 1;
  return 0;
}

const STATUS_LABELS: Record<string, string> = {
  abierto: "Abierto",
  meta_alcanzada: "Meta alcanzada",
  cotizando: "Cotizando",
  oferta_encontrada: "Oferta encontrada",
  compra_confirmada: "Compra confirmada",
  cerrado: "Cerrado",
};

export default function GroupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { groups, quotes, members, joinGroup, leaveGroup, confirmOrder, uploadPrescription, prescriptions, currentUser } =
    useStore();
  const [qty, setQty] = useState(1);
  const [savingJoin, setSavingJoin] = useState(false);
  const [savingLeave, setSavingLeave] = useState(false);
  const [localPrescription, setLocalPrescription] = useState<{
    id: string;
    fileName: string;
    status: PrescriptionStatus;
  } | null>(null);

  const group = groups.find((g) => g.id === id);
  const existingMember = useMemo(() => {
    if (!currentUser) return null;
    return members.find((member) => member.userId === currentUser.id && member.groupId === id) ?? null;
  }, [members, currentUser, id]);
  const groupQuotes = useMemo(
    () => scoreQuotes(quotes.filter((q) => q.groupId === id), group?.currentQuantity),
    [quotes, id, group?.currentQuantity],
  );

  // Find existing prescription for this user+group
  const existingPrescription = useMemo(() => {
    if (!currentUser) return null;
    return prescriptions.find(
      (p) => p.userId === currentUser.id && p.groupId === id,
    );
  }, [prescriptions, currentUser, id]);

  const activePrescription = localPrescription ?? (existingPrescription
    ? { id: existingPrescription.id, fileName: existingPrescription.fileName, status: existingPrescription.status }
    : null);

  useEffect(() => {
    if (existingMember) setQty(Math.max(1, existingMember.quantity));
  }, [existingMember]);

  if (!group) {
    return (
      <Card className="space-y-3 p-8 text-center">
        <h2 className="text-xl font-semibold">Grupo no encontrado</h2>
        <Button asChild>
          <Link href="/grupos">Volver a grupos</Link>
        </Button>
      </Card>
    );
  }

  const reached = group.currentQuantity >= group.targetQuantity;
  const hasPrice = group.individualPrice > 0 && group.groupPrice > 0;
  const savingsPerUnit = hasPrice ? group.individualPrice - group.groupPrice : 0;
  const savingsPct = hasPrice ? Math.round((savingsPerUnit / group.individualPrice) * 100) : null;
  const totalGroupSavings = hasPrice ? savingsPerUnit * group.currentQuantity : 0;
  const myTotalSavings = hasPrice ? savingsPerUnit * qty : 0;

  const hasPrescription =
    !group.requiresPrescription ||
    (activePrescription !== null &&
      activePrescription.status !== "no_subida" &&
      activePrescription.status !== "rechazada");

  const stepIdx = statusToStep(group.status, reached, hasPrescription);

  const handleUploadPrescription = async (file: File) => {
    if (!currentUser) {
      toast.error("Debes ingresar para subir una receta");
      router.push("/login");
      return;
    }
    const rx = await uploadPrescription(file, currentUser.id, id, group.productName);
    setLocalPrescription({ id: rx.id, fileName: file.name, status: "pendiente_revision" });
    toast.success("Receta subida correctamente", {
      description: "La farmacia la revisará antes de la entrega.",
    });
  };

  const handleJoin = async () => {
    if (!currentUser) {
      toast.error("Debes ingresar para unirte a un grupo");
      router.push("/login");
      return;
    }
    if (group.requiresPrescription && !hasPrescription) {
      toast.error("Debes subir tu receta antes de unirte");
      return;
    }
    setSavingJoin(true);
    try {
      await joinGroup(group.id, qty, activePrescription?.id);
      toast.success(existingMember ? "Cantidad actualizada" : "Te uniste al grupo", {
        description: "Te notificaremos cuando haya una oferta.",
      });
    } catch {
      toast.error("No se pudo actualizar el grupo");
    } finally {
      setSavingJoin(false);
    }
  };

  const handleLeave = async () => {
    if (!currentUser || !existingMember) return;
    setSavingLeave(true);
    try {
      await leaveGroup(group.id);
      setLocalPrescription(null);
      toast.success("Saliste del grupo", {
        description: "Tu cantidad ya no cuenta dentro de la compra grupal.",
      });
    } catch {
      toast.error("No se pudo salir del grupo");
    } finally {
      setSavingLeave(false);
    }
  };

  const best = groupQuotes[0];
  const explanation = best
    ? generateOfferExplanation({
        pharmacy: best.pharmacyName,
        price: best.groupPrice,
        stock: best.stock,
        deliveryHours: best.deliveryHours,
        groupSize: group.currentQuantity,
        score: best.score,
      })
    : null;

  const handleConfirm = async () => {
    if (!best || !currentUser) return;
    try {
    await confirmOrder({
      groupId: group.id,
      userId: currentUser.id,
      productName: group.productName,
      pharmacyName: best.pharmacyName,
      quantity: qty,
      finalUnitPrice: best.groupPrice,
      individualPrice: best.individualPrice,
      status: "oferta_aceptada",
      prescriptionId: activePrescription?.id,
      requiresPrescription: group.requiresPrescription,
      estimatedDelivery: `${Math.ceil(best.deliveryHours / 24)}-${Math.ceil(best.deliveryHours / 24) + 2} días hábiles`,
    });
    toast.success("Compra grupal confirmada", { description: "Revisa el estado en Mi compra." });
    router.push("/mi-compra");
    } catch {
      toast.error("No se pudo confirmar la compra");
    }
  };

  const joinDisabled =
    group.status === "compra_confirmada" ||
    (group.requiresPrescription && !hasPrescription) ||
    savingJoin;

  const ctaLabel = group.requiresPrescription
    ? hasPrescription
      ? existingMember
        ? "Actualizar cantidad"
        : "Unirme al grupo"
      : "Subir receta y unirme"
    : existingMember
      ? "Actualizar cantidad"
      : "Unirme al grupo";

  return (
    <div className="space-y-6 pb-24 md:pb-0">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1">
          <Link href="/grupos">
            <ArrowLeft className="h-4 w-4" /> Volver
          </Link>
        </Button>
      </div>

      {/* Header card */}
      <Card className="space-y-5 p-5 md:p-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{group.productName}</h1>
            <p className="mt-1 text-muted-foreground">{group.presentation}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4" /> {group.city}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-4 w-4" /> Tiempo restante: {group.timeRemaining}
              </span>
              {group.requiresPrescription && (
                <span className="inline-flex items-center gap-1 text-amber-700">
                  <ShieldAlert className="h-4 w-4" /> Requiere receta
                </span>
              )}
            </div>
          </div>
          <Badge
            className={
              group.status === "compra_confirmada"
                ? "self-start bg-brand-green text-white hover:bg-brand-green"
                : reached
                  ? "self-start bg-brand-green-soft text-brand-green"
                  : "self-start bg-brand-teal-soft text-brand-teal"
            }
          >
            {STATUS_LABELS[group.status] ?? group.status}
          </Badge>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Users className="h-4 w-4 text-brand-teal" />
              {group.currentQuantity} de {group.targetQuantity} unidades comprometidas
            </span>
            <span className="font-semibold text-brand-teal">
              {Math.min(100, Math.round((group.currentQuantity / group.targetQuantity) * 100))}%
            </span>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span>{group.usersCount ?? 0} usuarios unidos</span>
            <span>Unidad de compra: {group.unitLabel ?? "unidad"}</span>
          </div>
          <GroupProgressBar
            current={group.currentQuantity}
            target={group.targetQuantity}
            showLabel={false}
            size="lg"
          />
          {reached && (
            <div className="flex items-center gap-1.5 text-xs text-brand-green font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Meta alcanzada — listo para cotizar
            </div>
          )}
        </div>

        {/* Savings stats */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Precio individual" value={hasPrice ? `S/ ${group.individualPrice.toFixed(2)}` : "Pendiente de cotización"} tone="muted" />
          <Stat label="Precio grupal estimado" value={hasPrice ? `S/ ${group.groupPrice.toFixed(2)}` : "Pendiente de cotización"} tone="teal" />
          <Stat label="Ahorro por unidad" value={hasPrice ? `S/ ${savingsPerUnit.toFixed(2)}` : "Ahorro pendiente"} tone="green" />
          <Stat
            label="Ahorro total del grupo"
            value={hasPrice ? `S/ ${totalGroupSavings.toFixed(2)}` : "Ahorro pendiente"}
            tone="green"
            badge={savingsPct !== null ? <SavingsBadge percent={savingsPct} size="sm" /> : undefined}
          />
        </div>

        {/* My savings */}
        <div className="rounded-xl bg-brand-green-soft border border-brand-green/20 px-5 py-4">
          <div className="text-xs font-medium uppercase tracking-wide text-brand-green/70 mb-1">
            Tu ahorro estimado
          </div>
          <div className="text-2xl font-bold text-brand-green">
            {hasPrice ? `S/ ${myTotalSavings.toFixed(2)}` : "Ahorro pendiente"}
          </div>
          <div className="text-xs text-brand-green/80 mt-0.5">
            Cantidad seleccionada: {qty} · vs. precio individual {hasPrice ? `S/ ${(group.individualPrice * qty).toFixed(2)}` : "pendiente"}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Join panel */}
        <Card className="space-y-4 p-5 lg:sticky lg:top-24 lg:col-span-1 lg:self-start">
          <h3 className="text-base font-semibold">Únete al grupo</h3>

          {existingMember && (
            <div className="rounded-xl bg-brand-teal-soft px-3 py-2 text-sm text-brand-teal">
              <div className="font-semibold">Ya estás en este grupo</div>
              <div className="text-xs">Cantidad actual: {existingMember.quantity}</div>
            </div>
          )}

          {/* Prescription upload */}
          {group.requiresPrescription && (
            <PrescriptionUpload
              status={activePrescription?.status ?? "no_subida"}
              fileName={activePrescription?.fileName}
              pharmacyComment={
                existingPrescription?.pharmacyComment
              }
              onUpload={handleUploadPrescription}
              onRemove={() => setLocalPrescription(null)}
            />
          )}

          {/* Quantity selector */}
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Cantidad</div>
            <div className="mt-2 flex items-center gap-3">
              <Button
                size="icon"
                variant="outline"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-10 text-center text-2xl font-bold">{qty}</span>
              <Button
                size="icon"
                variant="outline"
                onClick={() => setQty((q) => Math.min(20, q + 1))}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="hidden md:block">
            <Button
              size="lg"
              className="w-full bg-brand-teal text-white hover:bg-brand-teal/90"
              onClick={group.requiresPrescription && !hasPrescription ? undefined : handleJoin}
              disabled={joinDisabled || savingLeave}
            >
              {ctaLabel}
            </Button>
            {existingMember && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    size="lg"
                    variant="outline"
                    className="mt-2 w-full border-red-200 text-destructive hover:bg-red-50 hover:text-destructive"
                    disabled={savingLeave}
                  >
                    Salir del grupo
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Realmente quieres salir del grupo?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Si confirmas, se quitarán tus {existingMember.quantity} unidades de este grupo y dejarás de participar en esta compra grupal.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>No, quedarme</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive text-white hover:bg-destructive/90"
                      onClick={handleLeave}
                    >
                      Sí, salir del grupo
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
            {group.requiresPrescription && !hasPrescription && (
              <p className="mt-2 text-xs text-center text-muted-foreground">
                Sube tu receta para poder unirte
              </p>
            )}
          </div>
        </Card>

        {/* Timeline */}
        <Card className="space-y-4 p-5 lg:col-span-2">
          <h3 className="text-base font-semibold">Estado del proceso</h3>
          <StepperTimeline steps={STEPS} currentIndex={stepIdx} />
        </Card>
      </div>

      {/* Quote comparator */}
      {groupQuotes.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold">Comparador de ofertas</h2>
            <p className="text-sm text-muted-foreground">
              {groupQuotes.length} cotización{groupQuotes.length > 1 ? "es" : ""} de farmacias autorizadas.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {groupQuotes.map((q, i) => (
              <QuoteComparisonCard
                key={q.id}
                quote={q}
                best={i === 0}
                groupDemand={group.currentQuantity}
              />
            ))}
          </div>

          {explanation && best && (
            <>
              <Card className="space-y-2 border-brand-teal/30 bg-brand-teal-soft/40 p-5">
                <div className="flex items-center gap-2 text-brand-teal">
                  <Sparkles className="h-4 w-4" />
                  <span className="text-sm font-semibold uppercase tracking-wide">
                    Criterio de comparación
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-foreground">{explanation}</p>
                <p className="text-xs text-muted-foreground">
                  La comparación combina precio, stock, tiempo de entrega y reputación de la farmacia.
                </p>
              </Card>

              {/* Pharmacy trust card */}
              <PharmacyTrustCard pharmacyId={best.pharmacyId} />
            </>
          )}

          <Button
            size="lg"
            className="gap-2 bg-brand-green text-white hover:bg-brand-green/90 md:w-auto w-full"
            onClick={handleConfirm}
            disabled={group.status === "compra_confirmada"}
          >
            Confirmar compra grupal
          </Button>
        </section>
      )}

      <TrustBanner />

      {/* Sticky mobile CTA */}
      <div className="fixed inset-x-0 bottom-14 z-30 border-t border-border bg-background/95 p-3 backdrop-blur md:hidden">
        <Button
          size="lg"
          className="w-full bg-brand-teal text-white hover:bg-brand-teal/90"
          onClick={handleJoin}
          disabled={joinDisabled || savingLeave}
        >
          {ctaLabel}
        </Button>
        {existingMember && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                type="button"
                size="lg"
                variant="outline"
                className="mt-2 w-full border-red-200 text-destructive hover:bg-red-50 hover:text-destructive"
                disabled={savingLeave}
              >
                Salir del grupo
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Realmente quieres salir del grupo?</AlertDialogTitle>
                <AlertDialogDescription>
                  Si confirmas, se quitarán tus {existingMember.quantity} unidades de este grupo y dejarás de participar en esta compra grupal.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>No, quedarme</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-white hover:bg-destructive/90"
                  onClick={handleLeave}
                >
                  Sí, salir del grupo
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone = "muted",
  badge,
}: {
  label: string;
  value: string;
  tone?: "muted" | "teal" | "green";
  badge?: React.ReactNode;
}) {
  const toneCls =
    tone === "teal"
      ? "bg-brand-teal-soft"
      : tone === "green"
        ? "bg-brand-green-soft"
        : "bg-muted/60";
  return (
    <div className={`rounded-xl ${toneCls} p-3`}>
      <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 flex items-center justify-between gap-2">
        <div className="text-lg font-bold text-foreground">{value}</div>
        {badge}
      </div>
    </div>
  );
}
