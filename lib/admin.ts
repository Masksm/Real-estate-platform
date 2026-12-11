import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function requireStaff(allowed: ("admin" | "super_admin" | "agent")[] = ["admin", "super_admin"]) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/login");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");
  const { data: profile } = await supabase.from("profiles").select("id,full_name,role,is_active").eq("id", user.id).maybeSingle();
  if (!profile || !profile.is_active || !allowed.includes(profile.role as "admin" | "super_admin" | "agent")) redirect("/account");
  return { supabase, user, profile };
}
