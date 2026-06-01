import { supabase } from "@/lib/supabase/client";
import type { ConfirmedOrder } from "@/lib/types";
import { mapOrderRow } from "./mappers";

export async function getOrders(): Promise<ConfirmedOrder[]> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapOrderRow);
}

export async function createOrder(
  order: Omit<ConfirmedOrder, "id" | "createdAt" | "status"> & { status?: ConfirmedOrder["status"] },
): Promise<ConfirmedOrder> {
  if (!supabase) throw new Error("Supabase is not configured");

  const dbStatus = order.requiresPrescription ? "prescription_review" : "confirmed";

  const { data, error } = await supabase
    .from("orders")
    .insert({
      group_id: order.groupId,
      user_id: order.userId,
      product_name: order.productName,
      pharmacy_name: order.pharmacyName,
      quantity: order.quantity,
      final_unit_price: order.finalUnitPrice,
      individual_price: order.individualPrice,
      status: dbStatus,
      prescription_id: order.prescriptionId,
      requires_prescription: order.requiresPrescription,
      estimated_delivery: order.estimatedDelivery,
      created_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (error) throw error;

  const { error: groupUpdateError } = await supabase
    .from("purchase_groups")
    .update({ status: "purchase_confirmed" })
    .eq("id", order.groupId);

  if (groupUpdateError) {
    console.error("createOrder failed", groupUpdateError);
    throw groupUpdateError;
  }

  return mapOrderRow(data);
}
