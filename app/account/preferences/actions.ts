"use server";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function savePreferences(formData: FormData) {
  let answers: Record<string, unknown>;
  try { answers = JSON.parse(String(formData.get("preferences") || "{}")); }
  catch { redirect("/account/preferences?error=invalid"); }
  const allowed = ["intent","country","region","city","property_types","property_use","budget_min","budget_max","currency","bedrooms","bathrooms","features","timeline","notes"];
  const preferences = Object.fromEntries(allowed.map(k => [k, answers[k] ?? null]));
  if (!["buy","rent","short_let","lease"].includes(String(preferences.intent)) || !String(preferences.country || "").trim() || !String(preferences.city || "").trim()) redirect("/account/preferences?error=required");
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/login");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account/preferences");
  const { error } = await supabase.from("customer_preferences").upsert({ user_id:user.id, preferences, completed_at:new Date().toISOString(), updated_at:new Date().toISOString() }, { onConflict:"user_id" });
  if (error) redirect("/account/preferences?error=save");
  redirect("/account?preferences=saved");
}
