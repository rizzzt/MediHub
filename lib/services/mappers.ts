import type {
  ConfirmedOrder,
  GroupStatus,
  OrderStatus,
  Prescription,
  PrescriptionStatus,
  Product,
  ProductCategory,
  PurchaseGroup,
  Quote,
} from "@/lib/types";

export const dbGroupStatusToApp: Record<string, GroupStatus> = {
  open: "abierto",
  abierto: "abierto",
  goal_reached: "meta_alcanzada",
  meta_alcanzada: "meta_alcanzada",
  quoting: "cotizando",
  cotizando: "cotizando",
  offer_found: "oferta_encontrada",
  oferta_encontrada: "oferta_encontrada",
  purchase_confirmed: "compra_confirmada",
  compra_confirmada: "compra_confirmada",
  closed: "cerrado",
  cerrado: "cerrado",
};

export const appGroupStatusToDb: Record<GroupStatus, string> = {
  abierto: "open",
  meta_alcanzada: "goal_reached",
  cotizando: "quoting",
  oferta_encontrada: "offer_found",
  compra_confirmada: "purchase_confirmed",
  cerrado: "closed",
};

export const dbPrescriptionStatusToApp: Record<string, PrescriptionStatus> = {
  not_uploaded: "no_subida",
  no_subida: "no_subida",
  uploaded: "subida",
  subida: "subida",
  pending: "pendiente_revision",
  pending_review: "pendiente_revision",
  pendiente_revision: "pendiente_revision",
  approved: "aprobada",
  aprobada: "aprobada",
  observed: "observada",
  observada: "observada",
  rejected: "rechazada",
  rechazada: "rechazada",
};

export const appPrescriptionStatusToDb: Record<PrescriptionStatus, string> = {
  no_subida: "not_uploaded",
  subida: "uploaded",
  pendiente_revision: "pending",
  aprobada: "approved",
  observada: "observed",
  rechazada: "rejected",
};

export const dbOrderStatusToApp: Record<string, OrderStatus> = {
  interest_confirmed: "interes_confirmado",
  interes_confirmado: "interes_confirmado",
  prescription_uploaded: "receta_subida",
  receta_subida: "receta_subida",
  offer_accepted: "oferta_aceptada",
  oferta_aceptada: "oferta_aceptada",
  prescription_review: "validacion_farmacia",
  pharmacy_validation: "validacion_farmacia",
  validacion_farmacia: "validacion_farmacia",
  confirmed: "preparacion",
  preparation: "preparacion",
  preparacion: "preparacion",
  delivery_pickup: "entrega_recojo",
  entrega_recojo: "entrega_recojo",
};

export function mapProductRow(row: Record<string, any>): Product {
  return {
    id: String(row.id),
    name: row.name ?? row.product_name ?? row.productName ?? "Producto",
    presentation: row.presentation ?? "Unidad",
    category: (row.category ?? "Medicamento") as ProductCategory,
    requiresPrescription: Boolean(row.requires_prescription ?? row.requiresPrescription),
    concentration: row.concentration ?? undefined,
    estimatedIndividualPrice: numberOrUndefined(row.estimated_individual_price ?? row.individual_price),
    estimatedGroupPrice: numberOrUndefined(row.estimated_group_price ?? row.group_price),
  };
}

export function mapGroupRow(row: Record<string, any>): PurchaseGroup {
  const product = row.products ?? row.product ?? {};
  const productName = row.product_name ?? product.name ?? row.name ?? "Producto";
  const presentation = row.presentation ?? product.presentation ?? "Unidad";

  return {
    id: String(row.id),
    productName,
    presentation,
    city: row.city ?? "Lima",
    currentQuantity: Number(row.current_quantity ?? row.currentQuantity ?? 0),
    targetQuantity: Number(row.target_quantity ?? row.targetQuantity ?? 1),
    individualPrice: Number(
      row.estimated_normal_price ??
        row.individual_price ??
        row.individualPrice ??
        product.estimated_normal_price ??
        product.estimated_individual_price ??
        0,
    ),
    groupPrice: Number(
      row.estimated_group_price ??
        row.group_price ??
        row.groupPrice ??
        product.estimated_group_price ??
        0,
    ),
    usersCount: Number(row.users_count ?? row.usersCount ?? 0),
    unitLabel: row.unit_label ?? row.unitLabel ?? product.unit_label ?? "unidad",
    hasEstimatedPrice: Boolean(
      Number(row.estimated_normal_price ?? row.individual_price ?? row.individualPrice ?? 0) > 0 &&
        Number(row.estimated_group_price ?? row.group_price ?? row.groupPrice ?? 0) > 0,
    ),
    status: dbGroupStatusToApp[row.status] ?? "abierto",
    timeRemaining: row.time_remaining ?? row.timeRemaining ?? "Por confirmar",
    requiresPrescription: Boolean(
      row.requires_prescription ?? row.requiresPrescription ?? product.requires_prescription,
    ),
    prescriptionsPending: Number(row.prescriptions_pending ?? row.prescriptionsPending ?? 0),
  };
}

export function mapQuoteRow(row: Record<string, any>): Quote {
  const pharmacy = row.pharmacies ?? row.pharmacy ?? {};
  return {
    id: String(row.id),
    groupId: String(row.group_id ?? row.groupId),
    pharmacyId: String(pharmacy.profile_id ?? row.pharmacy_id ?? row.pharmacyId),
    individualPrice: Number(row.individual_price ?? row.individualPrice ?? 0),
    groupPrice: Number(row.group_price ?? row.groupPrice ?? 0),
    stock: Number(row.stock ?? 0),
    deliveryHours: Number(row.delivery_hours ?? row.deliveryHours ?? 24),
    delivery: Boolean(row.delivery),
    comment: row.comment ?? undefined,
    score: numberOrUndefined(row.score),
  };
}

export function mapGroupMemberRow(row: Record<string, any>) {
  return {
    userId: String(row.user_id ?? row.userId),
    groupId: String(row.group_id ?? row.groupId),
    quantity: Number(row.quantity ?? 0),
    prescriptionId: row.prescription_id ?? row.prescriptionId ?? undefined,
    validatedQuantity: Boolean(row.validated_quantity ?? row.validatedQuantity),
    status: row.status ?? undefined,
  };
}

export function mapPrescriptionRow(row: Record<string, any>): Prescription {
  const filePath = row.file_url ?? row.file_path ?? row.filePath ?? "";
  const fileName = row.file_name ?? row.fileName ?? String(filePath).split("/").pop() ?? "receta";
  return {
    id: String(row.id),
    userId: String(row.user_id ?? row.userId),
    groupId: String(row.group_id ?? row.groupId),
    productName: row.product_name ?? row.productName ?? "Producto",
    fileName,
    fileSize: Number(row.file_size ?? row.fileSize ?? 0),
    uploadedAt: dateToMs(row.created_at ?? row.uploaded_at) ?? Date.now(),
    status: dbPrescriptionStatusToApp[row.status] ?? "pendiente_revision",
    pharmacyComment: row.pharmacy_comment ?? row.pharmacyComment ?? undefined,
    reviewedAt: dateToMs(row.reviewed_at ?? row.reviewedAt),
  };
}

export function mapOrderRow(row: Record<string, any>): ConfirmedOrder {
  return {
    id: String(row.id),
    groupId: String(row.group_id ?? row.groupId),
    userId: String(row.user_id ?? row.userId),
    productName: row.product_name ?? row.productName ?? "Producto",
    pharmacyName: row.pharmacy_name ?? row.pharmacyName ?? "Farmacia",
    quantity: Number(row.quantity ?? 1),
    finalUnitPrice: Number(row.final_unit_price ?? row.finalUnitPrice ?? 0),
    individualPrice: Number(row.individual_price ?? row.individualPrice ?? 0),
    status: dbOrderStatusToApp[row.status] ?? "interes_confirmado",
    prescriptionId: row.prescription_id ?? row.prescriptionId ?? undefined,
    requiresPrescription: Boolean(row.requires_prescription ?? row.requiresPrescription),
    estimatedDelivery: row.estimated_delivery ?? row.estimatedDelivery ?? undefined,
    createdAt: dateToMs(row.created_at ?? row.createdAt) ?? Date.now(),
  };
}

function numberOrUndefined(value: unknown) {
  if (value === null || value === undefined || value === "") return undefined;
  return Number(value);
}

function dateToMs(value: unknown) {
  if (!value) return undefined;
  const ms = new Date(String(value)).getTime();
  return Number.isNaN(ms) ? undefined : ms;
}
