import { PHARMACIES } from "./mock-data";
import type { Quote } from "./types";

export interface ScoredQuote extends Quote {
  score: number;
  pharmacyName: string;
  pharmacyReputation: number;
  savingsPerUnit: number;
  savingsPercent: number;
  stockAlert: string | null;
  deliveryAlert: string | null;
  stockCoveragePct: number;
  verified: boolean;
  pharmacistValidation: boolean;
  emitsInvoice: boolean;
  hasDelivery: boolean;
}

export function scoreQuotes(quotes: Quote[], groupDemand?: number): ScoredQuote[] {
  if (quotes.length === 0) return [];

  const prices = quotes.map((q) => q.groupPrice);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  const demand = groupDemand ?? 30;

  return quotes
    .map((q) => {
      const pharmacy = PHARMACIES.find((p) => p.id === q.pharmacyId || p.profileId === q.pharmacyId);
      const rep = pharmacy?.reputation ?? 50;

      const priceScore =
        maxPrice === minPrice
          ? 1
          : (maxPrice - q.groupPrice) / (maxPrice - minPrice);

      const stockScore = Math.min(1, q.stock / demand);
      const deliveryScore = q.delivery ? (q.deliveryHours <= 48 ? 1 : 0.45) : 0.35;
      const reputationScore = rep / 100;

      const score =
        priceScore * 0.5 +
        stockScore * 0.2 +
        deliveryScore * 0.2 +
        reputationScore * 0.1;

      const savingsPerUnit = q.individualPrice - q.groupPrice;
      const savingsPercent = Math.round((savingsPerUnit / q.individualPrice) * 100);

      const stockCoveragePct = Math.min(100, Math.round((q.stock / demand) * 100));

      const stockAlert =
        q.stock >= demand
          ? "Stock suficiente para cubrir al grupo"
          : `Stock insuficiente (${q.stock}/${demand} u.)`;

      const deliveryAlert = q.deliveryHours > 48 ? "Entrega lenta" : null;

      return {
        ...q,
        score: Math.round(score * 100),
        pharmacyName: pharmacy?.name ?? "Farmacia desconocida",
        pharmacyReputation: rep,
        savingsPerUnit,
        savingsPercent,
        stockAlert,
        deliveryAlert,
        stockCoveragePct,
        verified: pharmacy?.verified ?? false,
        pharmacistValidation: pharmacy?.pharmacistValidation ?? false,
        emitsInvoice: pharmacy?.emitsInvoice ?? false,
        hasDelivery: pharmacy?.hasDelivery ?? false,
      };
    })
    .sort((a, b) => b.score - a.score);
}
