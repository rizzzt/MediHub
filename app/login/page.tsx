"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Building2, HeartPulse, Search, ShieldCheck, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ADMIN_DEMO_ID, PATIENT_DEMO_ID, PHARMACY_DEMO_ID } from "@/lib/mock-data";

const ROLE_CARDS = [
  {
    userId: PATIENT_DEMO_ID,
    icon: User,
    label: "Paciente",
    name: "Ana Rodríguez",
    email: "paciente@medihub.demo",
    description: "Busca productos, únete a grupos de compra y gestiona tus pedidos y recetas.",
    features: ["Buscar productos", "Unirse a grupos", "Subir receta", "Ver mi compra"],
    accentText: "text-brand-teal",
    accentBg: "bg-brand-teal",
    softBg: "bg-brand-teal-soft",
    border: "border-brand-teal/30",
    cta: "Entrar como paciente",
  },
  {
    userId: PHARMACY_DEMO_ID,
    icon: Building2,
    label: "Farmacia",
    name: "Farmacia SaludPlus",
    email: "farmacia@medihub.demo",
    description: "Gestiona solicitudes de cotización, revisa recetas y envía tus mejores ofertas.",
    features: ["Ver solicitudes", "Enviar cotización", "Revisar recetas", "Ver ventas potenciales"],
    accentText: "text-brand-blue",
    accentBg: "bg-brand-blue",
    softBg: "bg-brand-blue-soft",
    border: "border-brand-blue/30",
    cta: "Entrar como farmacia",
  },
  {
    userId: ADMIN_DEMO_ID,
    icon: ShieldCheck,
    label: "Admin",
    name: "Admin MediHub",
    email: "admin@medihub.demo",
    description: "Supervisa usuarios, farmacias, grupos y ejecuta el flujo demo completo.",
    features: ["Panel completo", "Gestión farmacias", "Demo end-to-end", "Estadísticas"],
    accentText: "text-brand-green",
    accentBg: "bg-brand-green",
    softBg: "bg-brand-green-soft",
    border: "border-brand-green/30",
    cta: "Entrar como admin",
  },
];

export default function LoginPage() {
  const { login } = useStore();
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleLogin = (userId: string) => {
    login(userId);
    if (userId === PHARMACY_DEMO_ID) router.push("/farmacia");
    else if (userId === ADMIN_DEMO_ID) router.push("/admin");
    else router.push("/");
  };

  const submit = () => {
    if (!query.trim()) return;
    router.push(`/buscar?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:py-3.5">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-teal text-white shadow-sm">
              <HeartPulse className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <div className="text-base font-bold tracking-tight text-foreground">MediHub</div>
              <div className="hidden text-[11px] text-muted-foreground md:block">Compra grupal de salud</div>
            </div>
          </Link>
          <Button asChild variant="outline" className="rounded-full">
            <a href="#demo">Explorar demo</a>
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl space-y-14 px-4 py-6 md:py-10">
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
                <a href="#demo">Entrar a demo</a>
              </Button>
            </div>
          </div>
        </section>

        <section id="demo" className="scroll-mt-24 space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight">Explorar como usuario demo</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Selecciona un perfil para entrar al flujo de paciente, farmacia o administración.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {ROLE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <Card key={card.userId} className={cn("flex flex-col gap-5 border-2 p-6", card.border)}>
                  <div className="flex items-start justify-between">
                    <div className={cn("rounded-xl p-3", card.softBg)}>
                      <Icon className={cn("h-6 w-6", card.accentText)} />
                    </div>
                    <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold text-white", card.accentBg)}>
                      {card.label}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-foreground">{card.name}</h3>
                    <p className="text-xs text-muted-foreground">{card.email}</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{card.description}</p>
                  </div>

                  <ul className="space-y-1.5">
                    {card.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm text-foreground/80">
                        <span className={cn("h-1.5 w-1.5 rounded-full", card.accentBg)} />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handleLogin(card.userId)}
                    className={cn(
                      "mt-auto flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95",
                      card.accentBg,
                    )}
                  >
                    {card.cta}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </Card>
              );
            })}
          </div>

          <p className="text-center text-xs text-muted-foreground">
            Plataforma demo para hackathon. No se recopilan datos reales ni se realizan transacciones reales.
          </p>
        </section>
      </main>
    </div>
  );
}
