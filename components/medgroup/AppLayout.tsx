"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Users,
  ShoppingBag,
  Building2,
  ShieldCheck,
  HeartPulse,
  ChevronDown,
  LogOut,
  UserCircle,
  RefreshCw,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DEMO_USERS } from "@/lib/mock-data";

const USER_NAV = [
  { to: "/buscar", label: "Buscar", icon: Search },
  { to: "/grupos", label: "Grupos", icon: Users },
  { to: "/mi-compra", label: "Mi compra", icon: ShoppingBag },
] as const;

const PHARMACY_NAV = [
  { to: "/farmacia", label: "Panel farmacia", icon: Building2 },
  { to: "/farmacia/solicitudes", label: "Solicitudes", icon: ShoppingBag },
  { to: "/farmacia/recetas", label: "Recetas pendientes", icon: ShieldCheck },
  { to: "/farmacia/cotizaciones", label: "Cotizaciones", icon: Users },
] as const;

const ADMIN_NAV = [
  { to: "/admin", label: "Admin", icon: ShieldCheck },
  { to: "/admin/usuarios", label: "Usuarios", icon: Users },
  { to: "/admin/farmacias", label: "Farmacias", icon: Building2 },
  { to: "/admin/grupos", label: "Grupos", icon: Users },
  { to: "/admin/demo", label: "Modo demo", icon: HeartPulse },
] as const;

const ROLE_LABELS: Record<string, string> = {
  user: "Paciente",
  pharmacy: "Farmacia",
  admin: "Admin",
};

const ROLE_COLORS: Record<string, string> = {
  user: "bg-brand-teal text-white",
  pharmacy: "bg-brand-blue text-white",
  admin: "bg-brand-green text-white",
};

const ROLE_HOME: Record<string, string> = {
  user: "/",
  pharmacy: "/farmacia",
  admin: "/admin",
};

const PUBLIC_PATHS = ["/login"];

function hasAccess(pathname: string, role: string) {
  if (role === "user") {
    return (
      pathname === "/" ||
      pathname.startsWith("/buscar") ||
      pathname.startsWith("/grupos") ||
      pathname.startsWith("/mi-compra")
    );
  }
  if (role === "pharmacy") {
    return pathname.startsWith("/farmacia");
  }
  if (role === "admin") {
    return pathname.startsWith("/admin");
  }
  return false;
}

export function AppLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, logout, login } = useStore();
  const isPublic = PUBLIC_PATHS.includes(pathname);
  const isLanding = pathname === "/";

  const isActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(to + "/");

  const nav =
    currentUser?.role === "pharmacy"
      ? PHARMACY_NAV
      : currentUser?.role === "admin"
        ? ADMIN_NAV
        : USER_NAV;

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  if (isPublic) {
    return <>{children}</>;
  }

  if (!currentUser && !isLanding) {
    return (
      <div className="min-h-screen bg-background px-4 py-10">
        <div className="mx-auto flex min-h-[70vh] max-w-lg items-center justify-center">
          <Card className="space-y-4 p-6 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-teal text-white">
              <HeartPulse className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Ingresar a MediHub</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Selecciona una cuenta demo para acceder al flujo correspondiente.
              </p>
            </div>
            <Button
              onClick={() => router.push("/")}
              className="w-full bg-brand-teal text-white hover:bg-brand-teal/90"
            >
              Volver al inicio
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  const allowed = !currentUser && isLanding ? true : currentUser ? hasAccess(pathname, currentUser.role) : false;

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:py-3.5">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-teal text-white shadow-sm">
              <HeartPulse className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <div className="text-base font-bold tracking-tight text-foreground">MediHub</div>
              <div className="hidden text-[11px] text-muted-foreground md:block">
                Compra grupal de salud
              </div>
            </div>
          </Link>

          {currentUser && (
            <nav className="hidden items-center gap-0.5 md:flex">
              {nav.map((n) => {
                const Icon = n.icon;
                const active = isActive(n.to);
                return (
                  <Link
                    key={n.to}
                    href={n.to}
                    className={cn(
                      "flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-brand-teal-soft text-brand-teal"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {n.label}
                  </Link>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-2">
            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors">
                    <UserCircle className="h-4 w-4 text-muted-foreground" />
                    <span className="hidden sm:block max-w-28 truncate">{currentUser.name}</span>
                    <span
                      className={cn(
                        "hidden sm:inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                        ROLE_COLORS[currentUser.role],
                      )}
                    >
                      {ROLE_LABELS[currentUser.role]}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-semibold">{currentUser.name}</p>
                    <p className="text-xs text-muted-foreground">{currentUser.email}</p>
                    <span
                      className={cn(
                        "mt-1 inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                        ROLE_COLORS[currentUser.role],
                      )}
                    >
                      {ROLE_LABELS[currentUser.role]}
                    </span>
                  </div>
                  <DropdownMenuSeparator />
                  <div className="px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    Cambiar cuenta
                  </div>
                  {DEMO_USERS.filter((u) => u.id !== currentUser.id).map((u) => (
                    <DropdownMenuItem
                      key={u.id}
                      onClick={() => {
                        login(u.id);
                        router.push(ROLE_HOME[u.role]);
                      }}
                      className="gap-2"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span className="text-sm">{u.name}</span>
                      <span
                        className={cn(
                          "ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                          ROLE_COLORS[u.role],
                        )}
                      >
                        {ROLE_LABELS[u.role]}
                      </span>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="gap-2 text-destructive focus:text-destructive">
                    <LogOut className="h-3.5 w-3.5" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                href="/login"
                className="rounded-full bg-brand-teal px-4 py-2 text-sm font-semibold text-white hover:bg-brand-teal/90 transition-colors"
              >
                Iniciar sesión / Regístrate
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 md:py-10">
        {allowed ? (
          children
        ) : (
          <Card className="mx-auto max-w-xl space-y-3 p-8 text-center">
            <ShieldCheck className="mx-auto h-10 w-10 text-muted-foreground" />
            <h1 className="text-xl font-bold">No tienes acceso a esta sección con tu cuenta actual.</h1>
            <p className="text-sm text-muted-foreground">
              Cambia de cuenta desde el header para entrar al flujo de paciente, farmacia o admin.
            </p>
          </Card>
        )}
      </main>

      {/* Mobile bottom nav */}
      {currentUser && (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur md:hidden">
          <div className="mx-auto grid max-w-6xl" style={{ gridTemplateColumns: `repeat(${nav.length}, 1fr)` }}>
            {nav.map((n) => {
              const Icon = n.icon;
              const active = isActive(n.to);
              return (
                <Link
                  key={n.to}
                  href={n.to}
                  className={cn(
                    "flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors",
                    active ? "text-brand-teal" : "text-muted-foreground",
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span className="truncate max-w-12 text-center">{n.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
