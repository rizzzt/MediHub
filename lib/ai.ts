import type { NormalizedProduct, ProductCategory } from "./types";

interface Rule {
  match: RegExp;
  build: (query: string) => Omit<NormalizedProduct, "originalQuery">;
}

// Words that signal ambiguous / risky queries
const AMBIGUOUS_PATTERNS = [
  /\b(presion|presión|hipertension|hipertensión)\b/i,
  /\b(diabetes|glucosa|azucar|azúcar)\s*$/i,
  /\b(dolor\s+de\s+cabeza|migraña|migrana)\b/i,
  /\b(pastilla|tableta|capsula|medicamento|medicina)\s+(para|de)\b/i,
  /^(son|para|algo|medicina|medicamento|pastilla)\b/i,
];

// Patterns that need concentration clarification
const CONCENTRATION_REQUIRED: { match: RegExp; options: string[] }[] = [
  { match: /metformin/i, options: ["500mg", "850mg", "1000mg"] },
  { match: /losart/i, options: ["25mg", "50mg", "100mg"] },
  { match: /omepraz/i, options: ["10mg", "20mg", "40mg"] },
  { match: /amoxicil/i, options: ["250mg", "500mg", "875mg"] },
];

const RULES: Rule[] = [
  {
    match: /metformin/i,
    build: (q) => {
      const conc = extractConcentration(q, null);
      return {
        product: "Metformina",
        concentration: conc ?? "850mg",
        presentation: "Tabletas",
        category: "Medicamento",
        requiresPrescription: true,
        confidence: conc ? 94 : 72,
        missingConcentration: !conc,
        concentrationOptions: !conc ? ["500mg", "850mg", "1000mg"] : undefined,
      };
    },
  },
  {
    match: /losart/i,
    build: (q) => {
      const conc = extractConcentration(q, null);
      return {
        product: "Losartán",
        concentration: conc ?? "50mg",
        presentation: "Tabletas",
        category: "Medicamento",
        requiresPrescription: true,
        confidence: conc ? 91 : 70,
        missingConcentration: !conc,
        concentrationOptions: !conc ? ["25mg", "50mg", "100mg"] : undefined,
      };
    },
  },
  {
    match: /pa[ñn]al/i,
    build: (q) => ({
      product: "Pañales para adulto",
      concentration: "No aplica",
      presentation: /\b(xl|extra)\b/i.test(q)
        ? "Talla XL"
        : /\b(m\b|mediana?)\b/i.test(q)
          ? "Talla M"
          : "Talla L",
      category: "Producto de cuidado",
      requiresPrescription: false,
      confidence: 95,
    }),
  },
  {
    match: /tira|glucos.*tira|tira.*glucos/i,
    build: () => ({
      product: "Tiras reactivas de glucosa",
      concentration: "No aplica",
      presentation: "Caja x50",
      category: "Suministro médico",
      requiresPrescription: false,
      confidence: 93,
    }),
  },
  {
    match: /omepraz/i,
    build: (q) => {
      const conc = extractConcentration(q, null);
      return {
        product: "Omeprazol",
        concentration: conc ?? "20mg",
        presentation: "Cápsulas",
        category: "Medicamento",
        requiresPrescription: true,
        confidence: conc ? 89 : 68,
        missingConcentration: !conc,
        concentrationOptions: !conc ? ["10mg", "20mg", "40mg"] : undefined,
      };
    },
  },
  {
    match: /atorvastat/i,
    build: (q) => {
      const conc = extractConcentration(q, null);
      return {
        product: "Atorvastatina",
        concentration: conc ?? "20mg",
        presentation: "Tabletas",
        category: "Medicamento",
        requiresPrescription: true,
        confidence: conc ? 88 : 66,
        missingConcentration: !conc,
        concentrationOptions: !conc ? ["10mg", "20mg", "40mg", "80mg"] : undefined,
      };
    },
  },
  {
    match: /ibupro/i,
    build: (q) => {
      const conc = extractConcentration(q, null);
      return {
        product: "Ibuprofeno",
        concentration: conc ?? "400mg",
        presentation: "Tabletas",
        category: "Medicamento",
        requiresPrescription: false,
        confidence: conc ? 90 : 73,
        missingConcentration: !conc,
        concentrationOptions: !conc ? ["200mg", "400mg", "600mg"] : undefined,
      };
    },
  },
];

function extractConcentration(query: string, fallback: string | null): string | null {
  const m = query.match(/(\d{1,4})\s*(mg|mcg|g|ml|ui)\b/i);
  if (m) {
    const unit = (m[2] ?? "mg").toLowerCase();
    return `${m[1]}${unit}`;
  }
  const bare = query.match(/\b(\d{2,4})\b/);
  if (bare) return `${bare[1]}mg`;
  return fallback;
}

export async function normalizeProduct(query: string): Promise<NormalizedProduct> {
  // Simulated lookup latency
  await new Promise((r) => setTimeout(r, 900));

  const trimmed = query.trim();

  // Check for ambiguous / risky queries
  const isAmbiguous = AMBIGUOUS_PATTERNS.some((p) => p.test(trimmed));
  if (isAmbiguous) {
    return {
      product: "",
      concentration: "",
      presentation: "",
      category: "Medicamento",
      requiresPrescription: false,
      confidence: 0,
      originalQuery: trimmed,
      ambiguous: true,
      ambiguousMessage:
        "MediHub no recomienda tratamientos. Ingresa el nombre exacto del producto indicado por tu profesional de salud.",
    };
  }

  // Very short queries (single word generic terms)
  if (trimmed.length < 4) {
    return {
      product: "",
      concentration: "",
      presentation: "",
      category: "Medicamento",
      requiresPrescription: false,
      confidence: 0,
      originalQuery: trimmed,
      ambiguous: true,
      ambiguousMessage:
        "La búsqueda es muy corta o ambigua. Ingresa el nombre completo del producto.",
    };
  }

  const rule = RULES.find((r) => r.match.test(trimmed));

  if (rule) {
    const base = rule.build(trimmed);
    return { ...base, originalQuery: trimmed };
  }

  // Fallback: best-effort matching
  const looksLikeMed = /\d+\s*(mg|mcg|ml|g|ui)/i.test(trimmed);
  const category: ProductCategory = looksLikeMed ? "Medicamento" : "Producto de cuidado";
  const confidence = looksLikeMed ? 61 : 58;

  return {
    product: trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase(),
    concentration: extractConcentration(trimmed, "No detectada") ?? "No detectada",
    presentation: looksLikeMed ? "Tabletas" : "Unidad",
    category,
    requiresPrescription: looksLikeMed,
    confidence,
    originalQuery: trimmed,
  };
}

export function generateOfferExplanation(best: {
  pharmacy: string;
  price: number;
  stock: number;
  deliveryHours: number;
  groupSize: number;
  score: number;
}): string {
  const stockCoverage = best.stock >= best.groupSize ? "cubre toda la demanda" : "cubre parcialmente";
  const deliveryNote =
    best.deliveryHours <= 24
      ? `entrega en ${best.deliveryHours}h`
      : `entrega en ${best.deliveryHours}h (lenta)`;
  return `Esta oferta fue priorizada porque combina precio competitivo (S/ ${best.price.toFixed(2)}), stock ${stockCoverage} del grupo (${best.stock} u. disponibles para ${best.groupSize} solicitadas), ${deliveryNote} y buena reputación.`;
}
