"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Search, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AINormalizationCard } from "@/components/medgroup/AINormalizationCard";
import { PurchaseGroupCard } from "@/components/medgroup/PurchaseGroupCard";
import { TrustBanner } from "@/components/medgroup/TrustBanner";
import { normalizeProduct } from "@/lib/ai";
import { useStore } from "@/lib/store";
import type { NormalizedProduct } from "@/lib/types";

function BuscarContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const router = useRouter();
  const { groups, createGroupFromProduct } = useStore();
  const [query, setQuery] = useState(initialQ);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NormalizedProduct | null>(null);
  const [selectedConcentration, setSelectedConcentration] = useState<string | null>(null);

  const run = async (raw?: string) => {
    const text = (raw ?? query).trim();
    if (!text) return;
    setLoading(true);
    setResult(null);
    setSelectedConcentration(null);
    const r = await normalizeProduct(text);
    setResult(r);
    setLoading(false);
  };

  useEffect(() => {
    if (initialQ && !result) run(initialQ);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectConcentration = async (c: string) => {
    if (!result) return;
    setSelectedConcentration(c);
    setLoading(true);
    const newQuery = `${result.originalQuery} ${c}`;
    const r = await normalizeProduct(newQuery);
    setResult(r);
    setLoading(false);
  };

  const matches = result && !result.ambiguous
    ? groups.filter((g) =>
        g.productName
          .toLowerCase()
          .includes(result.product.toLowerCase().split(" ")[0]),
      )
    : [];

  const handleCreate = () => {
    if (!result || result.ambiguous) return;
    const name = `${result.product}${
      result.concentration !== "No aplica" && result.concentration !== "No detectada"
        ? " " + result.concentration
        : ""
    }`;
    const id = createGroupFromProduct(name, result.presentation, result.requiresPrescription);
    toast.success("Grupo creado", { description: "Otras personas podrán unirse a tu grupo." });
    router.push(`/grupos/${id}`);
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Buscar producto</h1>
        <p className="text-muted-foreground text-pretty">
          Escribe el nombre exacto del producto indicado por tu profesional de salud para encontrar grupos compatibles.
        </p>
      </header>

      {/* Search bar */}
      <div className="flex gap-2">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ej: metformina 850mg, pañales adulto talla L..."
          className="h-12 text-base"
          onKeyDown={(e) => e.key === "Enter" && run()}
          disabled={loading}
        />
        <Button
          onClick={() => run()}
          disabled={loading || !query.trim()}
          className="h-12 gap-2 bg-brand-teal px-5 text-white hover:bg-brand-teal/90 shrink-0"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span className="hidden sm:inline">Buscar</span>
        </Button>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <Card className="space-y-4 p-6">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-40" />
          </div>
          <Skeleton className="h-8 w-2/3" />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-5 w-24" />
              </div>
            ))}
          </div>
          <Skeleton className="h-12 w-full" />
          <div className="text-center text-xs text-muted-foreground">
            Buscando coincidencias...
          </div>
        </Card>
      )}

      {/* Result */}
      {!loading && result && (
        <>
          <AINormalizationCard
            product={result}
            onFindGroup={() => {
              const el = document.getElementById("matches");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            onCreateGroup={handleCreate}
            onSelectConcentration={handleSelectConcentration}
          />

          {!result.ambiguous && result.confidence >= 75 && (
            <section id="matches" className="space-y-4">
              <h2 className="text-xl font-bold">Grupos compatibles</h2>
              {matches.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {matches.map((g) => (
                    <PurchaseGroupCard key={g.id} group={g} />
                  ))}
                </div>
              ) : (
                <Card className="space-y-4 p-8 text-center">
                  <p className="text-muted-foreground">
                    No hay grupos activos para este producto en tu ciudad.
                  </p>
                  <Button
                    onClick={handleCreate}
                    className="gap-2 bg-brand-teal text-white hover:bg-brand-teal/90"
                  >
                    Crear el primer grupo
                  </Button>
                </Card>
              )}
            </section>
          )}
        </>
      )}

      {/* Suggestions */}
      {!result && !loading && (
        <div className="space-y-3">
          <div className="text-sm font-medium text-muted-foreground">Búsquedas de ejemplo:</div>
          <div className="flex flex-wrap gap-2">
            {[
              "metformina 850mg",
              "losartán 50mg",
              "pañales adulto talla L",
              "tiras reactivas glucosa",
              "omeprazol 20mg",
            ].map((s) => (
              <button
                key={s}
                onClick={() => {
                  setQuery(s);
                  run(s);
                }}
                className="rounded-full border border-border bg-muted/60 px-3 py-1.5 text-sm text-foreground hover:bg-brand-teal-soft hover:border-brand-teal/30 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <TrustBanner />
    </div>
  );
}

export default function BuscarPage() {
  return (
    <Suspense>
      <BuscarContent />
    </Suspense>
  );
}
