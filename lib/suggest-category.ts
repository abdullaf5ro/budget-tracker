import { supabase } from "@/lib/supabase";
import { CATEGORIES } from "@/lib/transactions";

const TIMEOUT_MS = 10_000;

// Asks the suggest-category Edge Function for a category.
// Returns null if it fails or takes more than 10 seconds.
export async function suggestCategory(title: string, note: string) {
  const { data, error } = await supabase.functions.invoke("suggest-category", {
    body: { title, note },
    timeout: TIMEOUT_MS,
  });
  if (error) return null;
  return CATEGORIES.find((c) => c === data?.category) ?? null;
}
