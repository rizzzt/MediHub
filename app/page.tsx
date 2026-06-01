"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  FileText,
  Handshake,
  HeartPulse,
  LayoutDashboard,
  Package,
  Repeat,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  TrendingDown,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PurchaseGroupCard } from "@/components/medgroup/PurchaseGroupCard";
import { TrustBanner } from "@/components/medgroup/TrustBanner";
import { useStore } from "@/lib/store";

const BENEFITS = [
  {
    icon: TrendingDown,
    title: "Ahorro por volumen",
    text: "Cuando muchas personas piden lo mismo, las farmacias ofrecen mejores precios.",
    tone: "bg-brand-green-soft text-brand-green",
  },
  {
    icon: ShieldCheck,
    title: "Farmacias autorizadas",
    text: "Solo trabajamos con boticas y farmacias autorizadas para tu seguridad.",
    tone: "bg-brand-blue-soft text-brand-blue",
  },
  {
    icon: Repeat,
    title: "Compra recurrente",
    text: "Ideal para tratamientos crónicos y productos de cuidado de cada mes.",
    tone: "bg-brand-teal-soft text-brand-teal",
  },
  {
    icon: Sparkles,
    title: "Búsqueda ordenada",
    text: "Detectamos producto, concentración y presentación a partir de tu texto.",
    tone: "bg-amber-100 text-amber-700",
  },
] as const;

const STEPS = [
  { icon: Search, title: "Busca tu producto", text: "Escribe el medicamento o producto que necesitas." },
  { icon: Users, title: "Únete a un grupo", text: "Súmate con otras personas que buscan lo mismo." },
  { icon: Handshake, title: "Recibe una oferta", text: "Las farmacias autorizadas envían su mejor precio negociado." },
  { icon: Package, title: "Compra y recibe", text: "Confirma con la farmacia y recibe a domicilio o en tienda." },
] as const;

const TESTIMONIALS = [
  {
    quote: "Encontré otras personas comprando el mismo medicamento y pude comparar ofertas sin perder tiempo.",
    name: "María Fernanda",
    role: "Paciente recurrente",
  },
  {
    quote: "La explicación del ahorro y el estado del grupo hacen que el proceso se sienta claro y seguro.",
    name: "Carlos M.",
    role: "Cuidador familiar",
  },
  {
    quote: "Para productos de uso mensual, agrupar la demanda nos ayudó a planificar mejor la compra.",
    name: "Lucía P.",
    role: "Usuaria MediHub",
  },
] as const;

export default function Home() {
  const router = useRouter();
  const { groups, members, orders, prescriptions, currentUser } = useStore();
  const [query, setQuery] = useState("");
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  const featured = groups.slice(0, 3);
  const testimonial = TESTIMONIALS[testimonialIndex];
  const myGroups = useMemo(() => {
    if (!currentUser) return [];
    const ids = new Set(members.filter((m) => m.userId === currentUser.id).map((m) => m.groupId));
    return groups.filter((g) => ids.has(g.id));
  }, [groups, members, currentUser]);
  const myOrders = useMemo(() => {
    if (!currentUser) return [];
    return orders.filter((order) => order.userId === currentUser.id);
  }, [orders, currentUser]);
  const myPrescriptions = useMemo(() => {
    if (!currentUser) return [];
    return prescriptions.filter((rx) => rx.userId === currentUser.id);
  }, [prescriptions, currentUser]);
  const pendingPrescriptions = myPrescriptions.filter((rx) => rx.status === "pendiente_revision").length;
  const estimatedSavings = myOrders.reduce(
    (sum, order) => sum + Math.max(0, order.individualPrice - order.finalUnitPrice) * order.quantity,
    0,
  );

  useEffect(() => {
    if (currentUser) return;
    const timer = window.setInterval(() => {
      setTestimonialIndex((index) => (index + 1) % TESTIMONIALS.length);
    }, 4200);

    return () => window.clearInterval(timer);
  }, [currentUser]);

  const submit = () => {
    if (!query.trim()) return;
    router.push(`/buscar?q=${encodeURIComponent(query)}`);
  };

  if (currentUser) {
    const activeGroups = myGroups.length > 0 ? myGroups : featured;

    return (
      <div className="space-y-6">
        <section className="rounded-3xl border border-border bg-gradient-to-br from-brand-teal-soft via-background to-brand-blue-soft p-5 md:p-7">
          <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/75 px-3 py-1 text-xs font-semibold text-brand-teal ring-1 ring-brand-teal/20">
                <LayoutDashboard className="h-3.5 w-3.5" />
                Panel de paciente
              </div>
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                Hola, {currentUser.name.split(" ")[0]}
              </h1>
              <p className="mt-2 text-muted-foreground">
                Gestiona tus grupos, recetas y compras desde un solo lugar.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 lg:justify-end">
              <Button asChild variant="outline" className="bg-white/75">
                <Link href="/grupos">
                  Ver grupos <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="bg-white/75">
                <Link href="/mi-compra">Mi compra</Link>
              </Button>
            </div>
          </div>

          <div className="mt-5 grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="flex gap-2">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ej: metformina 850mg, pañales adulto talla L..."
                className="h-12 bg-white/80 text-base"
                onKeyDown={(e) => e.key === "Enter" && submit()}
              />
              <Button onClick={submit} className="h-12 gap-2 bg-brand-teal px-5 text-white hover:bg-brand-teal/90">
                <Search className="h-4 w-4" />
                Buscar
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:w-[520px]">
              <DashboardMetric icon={Users} label="Grupos activos" value={myGroups.length.toString()} />
              <DashboardMetric icon={FileText} label="Recetas pendientes" value={pendingPrescriptions.toString()} />
              <DashboardMetric icon={ShoppingBag} label="Compras" value={myOrders.length.toString()} />
              <DashboardMetric icon={TrendingDown} label="Ahorro estimado" value={`S/ ${estimatedSavings.toFixed(2)}`} />
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Tus grupos activos</h2>
                <p className="text-sm text-muted-foreground">
                  {myGroups.length > 0
                    ? "Estos son los grupos donde ya participas."
                    : "Aún no te has unido a un grupo; te mostramos grupos destacados para empezar."}
                </p>
              </div>
              <Button asChild variant="ghost" size="sm" className="text-brand-teal">
                <Link href="/grupos">Ver todos</Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {activeGroups.slice(0, 4).map((g) => (
                <PurchaseGroupCard key={g.id} group={g} />
              ))}
            </div>
          </div>

          <aside className="space-y-4">
            <Card className="space-y-3 p-5">
              <h2 className="font-bold">Resumen de tu cuenta</h2>
              <StatusRow icon={CheckCircle2} label="Farmacias autorizadas" value="Activas" />
              <StatusRow icon={CalendarClock} label="Próxima revisión" value="Por confirmar" />
              <StatusRow icon={ShieldCheck} label="Validación de recetas" value="Manual" />
            </Card>

            <Card className="space-y-3 p-5">
              <h2 className="font-bold">Accesos del paciente</h2>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link href="/grupos">
                  Explorar grupos <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link href="/mi-compra">
                  Revisar compra <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </Card>
          </aside>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-14">
      <LandingHero query={query} setQuery={setQuery} submit={submit} />

      <section className="mx-auto max-w-3xl text-center">
        <Card className="border-brand-teal/20 bg-card p-6 shadow-sm">
          <div className="mx-auto mb-3 flex w-fit items-center gap-1 rounded-full bg-brand-teal-soft px-3 py-1 text-xs font-semibold text-brand-teal">
            <Star className="h-3.5 w-3.5 fill-current" />
            Reseñas de usuarios
          </div>
          <blockquote className="text-balance text-lg font-semibold leading-relaxed text-foreground">
            &ldquo;{testimonial.quote}&rdquo;
          </blockquote>
          <div className="mt-4 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{testimonial.name}</span> · {testimonial.role}
          </div>
          <div className="mt-4 flex justify-center gap-1.5">
            {TESTIMONIALS.map((item, index) => (
              <button
                key={item.name}
                aria-label={`Ver reseña ${index + 1}`}
                onClick={() => setTestimonialIndex(index)}
                className={`h-2 rounded-full transition-all ${
                  index === testimonialIndex ? "w-6 bg-brand-teal" : "w-2 bg-muted"
                }`}
              />
            ))}
          </div>
        </Card>
      </section>

      <section className="space-y-6">
        <h2 className="text-center text-2xl font-bold tracking-tight">¿Cómo funciona?</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="space-y-3 text-center">
                <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-teal-soft text-brand-teal">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm font-semibold">{step.title}</div>
                  <div className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{step.text}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight">Beneficios</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <Card key={benefit.title} className="space-y-3 p-5">
                <div className={`inline-flex rounded-xl p-2.5 ${benefit.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold">{benefit.title}</div>
                  <div className="mt-1 text-xs leading-relaxed text-muted-foreground">{benefit.text}</div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Grupos activos</h2>
          <Button asChild variant="ghost" size="sm" className="text-brand-teal">
            <Link href="/grupos">
              Ver todos <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((g) => (
            <PurchaseGroupCard key={g.id} group={g} />
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-brand-blue/20 bg-brand-blue-soft/40 p-6 md:p-8">
        <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-blue text-white">
              <Building2 className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Farmacias autorizadas pueden sumarse</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Participa en solicitudes de compra grupal, envía cotizaciones y atiende demanda consolidada con trazabilidad de recetas cuando corresponda.
              </p>
            </div>
          </div>
          <Button asChild size="lg" className="bg-brand-blue text-white hover:bg-brand-blue/90">
            <Link href="/login#demo">
              Entrar como farmacia <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      <TrustBanner />
    </div>
  );
}

function LandingHero({
  query,
  setQuery,
  submit,
}: {
  query: string;
  setQuery: (value: string) => void;
  submit: () => void;
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-brand-teal-soft via-background to-brand-blue-soft px-5 py-10 md:px-10 md:py-16">
      <div className="relative mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-brand-teal ring-1 ring-brand-teal/20">
          <HeartPulse className="h-3.5 w-3.5" /> HealthTech · Perú
        </span>
        <h1 className="text-balance mt-4 text-3xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
          Compra medicamentos y productos de salud <span className="text-brand-teal">en grupo</span> para pagar menos.
        </h1>
        <p className="text-balance mx-auto mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">
          Agrupamos personas con la misma necesidad, negociamos con farmacias autorizadas y te mostramos el ahorro antes de confirmar.
        </p>

        <div className="mx-auto mt-7 max-w-2xl">
          <div className="flex gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ej: metformina 850mg, pañales adulto talla L..."
              className="h-12 text-base"
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
            <Button onClick={submit} className="h-12 gap-2 bg-brand-teal px-5 text-white hover:bg-brand-teal/90">
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Buscar</span>
            </Button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <Button asChild size="lg" className="bg-brand-teal text-white hover:bg-brand-teal/90">
            <Link href="/grupos">
              Ver grupos activos <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/login#demo">Iniciar sesión / Regístrate</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function DashboardMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: string;
}) {
  return (
    <Card className="bg-white/75 p-4 shadow-sm">
      <Icon className="mb-3 h-4 w-4 text-brand-teal" />
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </Card>
  );
}

function StatusRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/60 px-3 py-2 text-sm">
      <span className="inline-flex items-center gap-2 text-muted-foreground">
        <Icon className="h-4 w-4" />
        {label}
      </span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
