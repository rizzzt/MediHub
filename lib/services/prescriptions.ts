import { supabase } from "@/lib/supabase/client";
import type { Prescription, PrescriptionStatus } from "@/lib/types";
import { appPrescriptionStatusToDb, mapPrescriptionRow } from "./mappers";

const BUCKET = "prescriptions";

export async function getPrescriptions(): Promise<Prescription[]> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { data, error } = await supabase
    .from("prescriptions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapPrescriptionRow);
}

export async function uploadPrescription(
  file: File,
  userId: string,
  groupId: string,
  productName = "Producto",
): Promise<Prescription> {
  if (!supabase) throw new Error("Supabase is not configured");

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `${userId}/${groupId}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file, { upsert: false });

  if (uploadError) throw uploadError;

  const payload = {
    user_id: userId,
    group_id: groupId,
    file_url: filePath,
    status: "pending",
    ai_ocr_status: "not_used",
  };

  const { data, error } = await supabase
    .from("prescriptions")
    .insert(payload)
    .select("*")
    .single();

  if (error) throw error;
  return mapPrescriptionRow(data);
}

export async function createPrescriptionRecord(input: {
  userId: string;
  groupId: string;
  productName: string;
  fileName: string;
  fileSize: number;
}): Promise<Prescription> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { data, error } = await supabase
    .from("prescriptions")
    .insert({
      user_id: input.userId,
      group_id: input.groupId,
      file_url: input.fileName,
      status: "pending",
      ai_ocr_status: "not_used",
    })
    .select("*")
    .single();

  if (error) throw error;
  return mapPrescriptionRow(data);
}

export async function updatePrescriptionStatus(
  id: string,
  status: PrescriptionStatus,
  comment?: string,
): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { error } = await supabase
    .from("prescriptions")
    .update({
      status: appPrescriptionStatusToDb[status] ?? status,
      pharmacy_comment: comment,
    })
    .eq("id", id);

  if (error) throw error;
}

export async function deletePrescriptionsForMember(userId: string, groupId: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { data: rows, error: selectError } = await supabase
    .from("prescriptions")
    .select("file_url")
    .eq("user_id", userId)
    .eq("group_id", groupId);

  if (selectError) throw selectError;

  const filePaths = (rows ?? [])
    .map((row) => row.file_url)
    .filter((path): path is string => typeof path === "string" && path.length > 0);

  const { error: deleteError } = await supabase
    .from("prescriptions")
    .delete()
    .eq("user_id", userId)
    .eq("group_id", groupId);

  if (deleteError) throw deleteError;

  if (filePaths.length > 0) {
    const { error: storageError } = await supabase.storage.from(BUCKET).remove(filePaths);
    if (storageError) {
      console.warn("delete prescription files failed", storageError);
    }
  }
}
