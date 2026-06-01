import { supabase } from "@/lib/supabase/client";
import type { GroupMember, GroupStatus, PurchaseGroup } from "@/lib/types";
import { appGroupStatusToDb, mapGroupMemberRow, mapGroupRow } from "./mappers";

export async function getPurchaseGroups(): Promise<PurchaseGroup[]> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { data, error } = await supabase
    .from("purchase_groups")
    .select("*, products(*)")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapGroupRow);
}

export async function createPurchaseGroup(input: {
  productName: string;
  presentation: string;
  requiresPrescription: boolean;
  city?: string;
  currentQuantity?: number;
  targetQuantity?: number;
  individualPrice?: number;
  groupPrice?: number;
}): Promise<PurchaseGroup> {
  if (!supabase) throw new Error("Supabase is not configured");

  const payload = {
    product_name: input.productName,
    presentation: input.presentation,
    city: input.city ?? "Lima",
    current_quantity: input.currentQuantity ?? 1,
    target_quantity: input.targetQuantity ?? 25,
    individual_price: input.individualPrice ?? 0,
    group_price: input.groupPrice ?? 0,
    status: appGroupStatusToDb.abierto,
    requires_prescription: input.requiresPrescription,
    prescriptions_pending: 0,
  };

  const { data, error } = await supabase
    .from("purchase_groups")
    .insert(payload)
    .select("*, products(*)")
    .single();

  if (error) throw error;
  return mapGroupRow(data);
}

export async function updateGroupStatus(id: string, status: GroupStatus): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { error } = await supabase
    .from("purchase_groups")
    .update({ status: appGroupStatusToDb[status] ?? status })
    .eq("id", id);

  if (error) throw error;
}

export async function getGroupMembers(): Promise<GroupMember[]> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { data, error } = await supabase.from("group_members").select("*");

  if (error) throw error;
  return (data ?? []).map(mapGroupMemberRow);
}

export async function joinGroup(input: {
  userId: string;
  groupId: string;
  quantity: number;
  prescriptionId?: string;
}): Promise<{ group: PurchaseGroup; member: GroupMember }> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { data: existingRows, error: existingError } = await supabase
    .from("group_members")
    .select("*")
    .eq("group_id", input.groupId)
    .eq("user_id", input.userId);

  if (existingError) throw existingError;

  const memberPayload = {
    user_id: input.userId,
    group_id: input.groupId,
    quantity: input.quantity,
    status: input.prescriptionId ? "interested" : "confirmed",
  };

  let savedMemberRow: Record<string, any>;

  if ((existingRows ?? []).length > 0) {
    const { error } = await supabase
      .from("group_members")
      .update(memberPayload)
      .eq("group_id", input.groupId)
      .eq("user_id", input.userId);

    if (error) throw error;
    savedMemberRow = memberPayload;
  } else {
    const { data, error } = await supabase
      .from("group_members")
      .insert(memberPayload)
      .select("*")
      .single();

    if (error) throw error;
    savedMemberRow = data;
  }

  const { data: memberRows, error: membersError } = await supabase
    .from("group_members")
    .select("user_id, quantity")
    .eq("group_id", input.groupId);

  if (membersError) throw membersError;

  const currentQuantity = (memberRows ?? []).reduce(
    (sum, member) => sum + Number(member.quantity ?? 0),
    0,
  );
  const usersCount = new Set((memberRows ?? []).map((member) => String(member.user_id))).size;

  const { data: groupRow, error: groupError } = await supabase
    .from("purchase_groups")
    .select("*, products(*)")
    .eq("id", input.groupId)
    .single();

  if (groupError) throw groupError;

  const group = mapGroupRow(groupRow);
  const nextStatus =
    currentQuantity >= group.targetQuantity ? "goal_reached" : appGroupStatusToDb[group.status];

  const { data: updatedGroupRow, error: updateError } = await supabase
    .from("purchase_groups")
    .update({
      current_quantity: currentQuantity,
      users_count: usersCount,
      status: nextStatus,
    })
    .eq("id", input.groupId)
    .select("*, products(*)")
    .single();

  if (updateError) {
    console.error("updateGroupQuantity failed", updateError);
    throw updateError;
  }

  return {
    group: mapGroupRow(updatedGroupRow),
    member: mapGroupMemberRow(savedMemberRow),
  };
}

export async function leaveGroup(input: {
  userId: string;
  groupId: string;
}): Promise<PurchaseGroup> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { error: deleteError } = await supabase
    .from("group_members")
    .delete()
    .eq("group_id", input.groupId)
    .eq("user_id", input.userId);

  if (deleteError) throw deleteError;

  const { data: memberRows, error: membersError } = await supabase
    .from("group_members")
    .select("user_id, quantity")
    .eq("group_id", input.groupId);

  if (membersError) throw membersError;

  const currentQuantity = (memberRows ?? []).reduce(
    (sum, member) => sum + Number(member.quantity ?? 0),
    0,
  );
  const usersCount = new Set((memberRows ?? []).map((member) => String(member.user_id))).size;

  const { data: groupRow, error: groupError } = await supabase
    .from("purchase_groups")
    .select("*, products(*)")
    .eq("id", input.groupId)
    .single();

  if (groupError) throw groupError;

  const group = mapGroupRow(groupRow);
  const nextStatus =
    currentQuantity >= group.targetQuantity
      ? "goal_reached"
      : group.status === "meta_alcanzada"
        ? appGroupStatusToDb.abierto
        : appGroupStatusToDb[group.status];

  const { data: updatedGroupRow, error: updateError } = await supabase
    .from("purchase_groups")
    .update({
      current_quantity: currentQuantity,
      users_count: usersCount,
      status: nextStatus,
    })
    .eq("id", input.groupId)
    .select("*, products(*)")
    .single();

  if (updateError) throw updateError;
  return mapGroupRow(updatedGroupRow);
}
