"use client";

import { useState } from "react";
import { Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PurchaseGroupCard } from "@/components/medgroup/PurchaseGroupCard";
import { TrustBanner } from "@/components/medgroup/TrustBanner";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { GroupStatus } from "@/lib/types";

const STATUS_FILTERS: { value: GroupStatus | "todos"; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "abierto", label: "Abiertos" },
  { value: "meta_alcanzada", label: "Meta alcanzada" },
  { value: "cotizando", label: "Cotizando" },
  { value: "oferta_encontrada", label: "Con oferta" },
  { value: "compra_confirmada", label: "Confirmados" },
];

export default function GruposPage() {
  const { groups } = useStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<GroupStatus | "todos">("todos");

  const filtered = groups.filter((g) => {
    const matchSearch =
      !search ||
      g.productName.toLowerCase().includes(search.toLowerCase()) ||
      g.city.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "todos" || g.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Grupos activos</h1>
        <p className="text-muted-foreground">
          Únete a un grupo y compra junto a otras personas para obtener un mejor precio.
        </p>
      </header>

      {/* Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar producto o ciudad..."
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Filter className="h-4 w-4 shrink-0 text-muted-foreground" />
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value as GroupStatus | "todos")}
              className={cn(
                "shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                statusFilter === f.value
                  ? "bg-brand-teal text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/80",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No se encontraron grupos con ese filtro.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((g) => (
            <PurchaseGroupCard key={g.id} group={g} />
          ))}
        </div>
      )}

      <TrustBanner />
    </div>
  );
}
