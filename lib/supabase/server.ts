import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function isValidHttpUrl(value?: string) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isBrowserUnsafeKey(value?: string) {
  if (!value) return false;
  return value.startsWith("sb_secret_") || value.includes("service_role");
}

export const isSupabaseConfigured = Boolean(
  isValidHttpUrl(supabaseUrl) && supabaseAnonKey && !isBrowserUnsafeKey(supabaseAnonKey),
);

if (typeof window !== "undefined" && isBrowserUnsafeKey(supabaseAnonKey)) {
  console.warn(
    "Supabase anon key invalida: usa la anon public key, no una secret/service_role key.",
  );
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;
