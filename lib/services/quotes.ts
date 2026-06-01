import { scoreQuotes } from "@/lib/scoring";
import { supabase } from "@/lib/supabase/client";
import type { Quote } from "@/lib/types";
import { mapGroupRow, mapQuoteRow } from "./mappers";

export async function getQuotes(): Promise<Quote[]> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { data, error } = await supabase
    .from("quotes")
    .select("*, pharmacies(profile_id)")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapQuoteRow);
}

export async function createQuote(input: Omit<Quote, "id">, profileId?: string): Promise<Quote> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { data: groupRow, error: groupError } = await supabase
    .from("purchase_groups")
    .select("*, products(*)")
    .eq("id", input.groupId)
    .single();

  if (groupError) throw groupError;

  const group = mapGroupRow(groupRow);
  const pharmacyId = await resolvePharmacyId(profileId ?? input.pharmacyId);
  const candidate: Quote = { ...input, pharmacyId, id: crypto.randomUUID() };
  const [scoredCandidate] = scoreQuotes([candidate], group.currentQuantity);
  const score = scoredCandidate?.score ?? 0;

  const { data, error } = await supabase
    .from("quotes")
    .insert({
      group_id: input.groupId,
      pharmacy_id: pharmacyId,
      individual_price: input.individualPrice,
      group_price: input.groupPrice,
      stock: input.stock,
      delivery_hours: input.deliveryHours,
      delivery: input.delivery,
      comment: input.comment,
      score,
    })
    .select("*, pharmacies(profile_id)")
    .single();

  if (error) throw error;

  const { data: existingRows, error: existingError } = await supabase
    .from("quotes")
    .select("*, pharmacies(profile_id)")
    .eq("group_id", input.groupId);

  if (existingError) throw existingError;

  const quotes = (existingRows ?? []).map(mapQuoteRow);
  const best = scoreQuotes(quotes, group.currentQuantity)[0];

  if (best?.id === String(data.id)) {
    const { error: updateError } = await supabase
      .from("purchase_groups")
      .update({
        status: "offer_found",
        group_price: input.groupPrice,
      })
      .eq("id", input.groupId);

    if (updateError) throw updateError;
  }

  return mapQuoteRow(data);
}

async function resolvePharmacyId(profileIdOrPharmacyId: string) {
  if (!supabase) throw new Error("Supabase is not configured");

  const { data, error } = await supabase
    .from("pharmacies")
    .select("id")
    .eq("profile_id", profileIdOrPharmacyId)
    .maybeSingle();

  if (error) throw error;
  return data?.id ? String(data.id) : profileIdOrPharmacyId;
}
