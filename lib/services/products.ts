import { supabase } from "@/lib/supabase/client";
import type { Product } from "@/lib/types";
import { mapProductRow } from "./mappers";

export async function getProducts(): Promise<Product[]> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(mapProductRow);
}

export async function searchProducts(query: string): Promise<Product[]> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .ilike("name", `%${query}%`)
    .order("name", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(mapProductRow);
}
