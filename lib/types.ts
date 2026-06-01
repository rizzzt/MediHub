export type UserRole = "user" | "pharmacy" | "admin";

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  pharmacyId?: string;
}

export type ProductCategory = "Medicamento" | "Producto de cuidado" | "Suministro médico";

export interface Product {
  id: string;
  name: string;
  presentation: string;
  category: ProductCategory;
  requiresPrescription: boolean;
  concentration?: string;
  estimatedIndividualPrice?: number;
  estimatedGroupPrice?: number;
}

export interface NormalizedProduct {
  product: string;
  concentration: string;
  presentation: string;
  category: ProductCategory;
  requiresPrescription: boolean;
  confidence: number;
  originalQuery: string;
  ambiguous?: boolean;
  ambiguousMessage?: string;
  missingConcentration?: boolean;
  concentrationOptions?: string[];
}

export type GroupStatus =
  | "abierto"
  | "meta_alcanzada"
  | "cotizando"
  | "oferta_encontrada"
  | "compra_confirmada"
  | "cerrado";

export interface PurchaseGroup {
  id: string;
  productName: string;
  presentation: string;
  city: string;
  currentQuantity: number;
  targetQuantity: number;
  individualPrice: number;
  groupPrice: number;
  usersCount: number;
  unitLabel: string;
  hasEstimatedPrice?: boolean;
  status: GroupStatus;
  timeRemaining: string;
  requiresPrescription: boolean;
  prescriptionsPending?: number;
}

export interface Pharmacy {
  id: string;
  profileId?: string;
  name: string;
  reputation: number;
  city: string;
  ruc: string;
  address: string;
  verified: boolean;
  pharmacistValidation: boolean;
  emitsInvoice: boolean;
  hasDelivery: boolean;
  verificationStatus: "pendiente" | "verificada" | "suspendida";
}

export interface Quote {
  id: string;
  groupId: string;
  pharmacyId: string;
  individualPrice: number;
  groupPrice: number;
  stock: number;
  deliveryHours: number;
  delivery: boolean;
  comment: string;
  score?: number;
}

export type PrescriptionStatus =
  | "no_subida"
  | "subida"
  | "pendiente_revision"
  | "aprobada"
  | "observada"
  | "rechazada";

export interface Prescription {
  id: string;
  userId: string;
  groupId: string;
  productName: string;
  fileName: string;
  fileSize: number;
  uploadedAt: number;
  status: PrescriptionStatus;
  pharmacyComment?: string;
  reviewedAt?: number;
}

export type OrderStatus =
  | "interes_confirmado"
  | "receta_subida"
  | "oferta_aceptada"
  | "validacion_farmacia"
  | "preparacion"
  | "entrega_recojo";

export interface ConfirmedOrder {
  id: string;
  groupId: string;
  userId: string;
  productName: string;
  pharmacyName: string;
  quantity: number;
  finalUnitPrice: number;
  individualPrice: number;
  status: OrderStatus;
  prescriptionId?: string;
  requiresPrescription: boolean;
  estimatedDelivery?: string;
  createdAt: number;
}

export interface GroupMember {
  userId: string;
  groupId: string;
  quantity: number;
  prescriptionId?: string;
  validatedQuantity: boolean;
  status?: "interested" | "confirmed";
}

