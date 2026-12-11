"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function value(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}
function safeReturnPath(input: string) {
  return input.startsWith("/") && !input.startsWith("//") ? input : "/account";
}

export async function signIn(formData: FormData) {
  const email = value(formData, "email").toLowerCase();
  const password = value(formData, "password");
  if (!email || !password) redirect("/login?error=Enter%20your%20email%20and%20password");
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/login?error=Authentication%20is%20not%20configured");
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/login?error=We%20could%20not%20sign%20you%20in.%20Check%20your%20details%20or%20confirm%20your%20email.");
  redirect(safeReturnPath(value(formData, "next")));
}

export async function signUp(formData: FormData) {
  const fullName = value(formData, "full_name");
  const email = value(formData, "email").toLowerCase();
  const password = value(formData, "password");
  const next = safeReturnPath(value(formData, "next"));
  if (!fullName || !email || password.length < 8) {
    redirect("/register?error=Enter%20your%20name%2C%20a%20valid%20email%2C%20and%20a%20password%20of%20at%20least%208%20characters");
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/register?error=Authentication%20is%20not%20configured");
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName }, emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/callback?next=${encodeURIComponent(next)}` }
  });
  if (error) redirect("/register?error=We%20could%20not%20create%20your%20account.%20The%20email%20may%20already%20be%20registered.");
  if (data.session) redirect(next);
  redirect(`/login?notice=${encodeURIComponent("Check your email for a confirmation link to finish creating your account.")}`);
}

export async function updateProfile(formData: FormData) {\n  const fullName = value(formData, "full_name");\n  const phone = value(formData, "phone");\n  const countryCode = value(formData, "country_code").toUpperCase();\n  if (fullName.length < 2 || fullName.length > 120 || phone.length > 40 || (countryCode && !/^[A-Z]{2}$/.test(countryCode))) {\n    redirect("/account?profile=invalid");\n  }\n  const supabase = await createSupabaseServerClient();\n  if (!supabase) redirect("/login");\n  const { data: { user } } = await supabase.auth.getUser();\n  if (!user) redirect("/login");\n  const { error } = await supabase.from("profiles").update({ full_name: fullName, phone: phone || null, country_code: countryCode || null }).eq("id", user.id);\n  if (error) redirect("/account?profile=failed");\n  redirect("/account?profile=saved");\n}\n\nexport async function signOut() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}

export async function toggleFavorite(formData: FormData) {
  const propertyId = value(formData, "property_id");
  const returnTo = safeReturnPath(value(formData, "return_to"));
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/login");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  const { data: existing } = await supabase.from("favorites").select("property_id").eq("user_id", user.id).eq("property_id", propertyId).maybeSingle();
  if (existing) {
    await supabase.from("favorites").delete().eq("user_id", user.id).eq("property_id", propertyId);
  } else {
    await supabase.from("favorites").insert({ user_id: user.id, property_id: propertyId });
  }
  redirect(returnTo);
}

export async function submitInquiry(formData: FormData) {
  const propertyId = value(formData, "property_id");
  const name = value(formData, "name");
  const email = value(formData, "email").toLowerCase();
  const phone = value(formData, "phone");
  const message = value(formData, "message");
  if (!propertyId || name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10 || message.length > 5000) {
    redirect(`/properties/${encodeURIComponent(value(formData, "slug"))}?inquiry=invalid`);
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/?inquiry=unavailable");
  const { data: { user } } = await supabase.auth.getUser();
  const { data: property } = await supabase.from("properties").select("id").eq("id", propertyId).eq("status", "published").maybeSingle();
  if (!property) redirect(`/properties/${encodeURIComponent(value(formData, "slug"))}?inquiry=unavailable`);
  const { error } = await supabase.from("inquiries").insert({
    property_id: propertyId,
    customer_id: user?.id || null,
    name, email, phone: phone || null, message
  });
  if (error) redirect(`/properties/${encodeURIComponent(value(formData, "slug"))}?inquiry=failed`);
  redirect(`/properties/${encodeURIComponent(value(formData, "slug"))}?inquiry=sent`);
}
