"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin";

const text = (form: FormData, key: string) => String(form.get(key) || "").trim();
const slugify = (value: string) => value.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90);

export async function createProperty(form: FormData) {
  const { supabase, user } = await requireStaff(["admin", "super_admin", "agent"]);
  const title = text(form, "title");
  const description = text(form, "description");
  const country = text(form, "country_code").toUpperCase();
  const currency = text(form, "currency_code").toUpperCase();
  const city = text(form, "city");
  const region = text(form, "state_region");
  const price = Number(text(form, "price"));
  const type = text(form, "property_type");
  const transaction = text(form, "transaction_type");
  if (title.length < 5 || description.length < 20 || !city || !region || !/^[A-Z]{2}$/.test(country) || !/^[A-Z]{3}$/.test(currency) || !Number.isFinite(price) || price <= 0 || !["house","apartment","land","commercial","industrial","mixed_use","other"].includes(type) || !["sale","rent","short_let","lease"].includes(transaction)) {
    redirect("/admin?property=invalid");
  }
  const baseSlug = slugify(title) || "property";
  const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;
  const { data: property, error } = await supabase.from("properties").insert({
    owner_id: user.id, title, slug, description,
    property_type: type, transaction_type: transaction, status: "draft",
    price, currency_code: currency, country_code: country, city, state_region: region,
    address_line: text(form, "address_line") || null,
    bedrooms: text(form, "bedrooms") ? Number(text(form, "bedrooms")) : null,
    bathrooms: text(form, "bathrooms") ? Number(text(form, "bathrooms")) : null,
    parking_spaces: text(form, "parking_spaces") ? Number(text(form, "parking_spaces")) : null,
    area_value: text(form, "area_value") ? Number(text(form, "area_value")) : null,
    area_unit: text(form, "area_unit") || null
  }).select("id").single();
  if (error || !property) redirect("/admin?property=failed");

  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin/properties/" + property.id + "?created=1");
}


export async function updateProperty(form: FormData) {
  const { supabase } = await requireStaff(["agent", "admin", "super_admin"]);
  const id = text(form, "property_id");
  const title = text(form, "title");
  const description = text(form, "description");
  const country = text(form, "country_code").toUpperCase();
  const currency = text(form, "currency_code").toUpperCase();
  const city = text(form, "city");
  const region = text(form, "state_region");
  const price = Number(text(form, "price"));
  const type = text(form, "property_type");
  const transaction = text(form, "transaction_type");
  const optionalNumber = (key: string) => text(form, key) ? Number(text(form, key)) : null;
  const bedrooms = optionalNumber("bedrooms");
  const bathrooms = optionalNumber("bathrooms");
  const parking = optionalNumber("parking_spaces");
  const area = optionalNumber("area_value");
  if (!id || title.length < 5 || description.length < 20 || !city || !region || !/^[A-Z]{2}$/.test(country) || !/^[A-Z]{3}$/.test(currency) || !Number.isFinite(price) || price <= 0 || !["house","apartment","land","commercial","industrial","mixed_use","other"].includes(type) || !["sale","rent","short_let","lease"].includes(transaction) || [bedrooms, bathrooms, parking, area].some(v => v !== null && (!Number.isFinite(v) || v < 0))) {
    redirect("/admin?property=invalid");
  }
  const { error } = await supabase.from("properties").update({
    title, description, country_code: country, currency_code: currency,
    city, state_region: region, price, property_type: type, transaction_type: transaction,
    address_line: text(form, "address_line") || null,
    bedrooms, bathrooms, parking_spaces: parking, area_value: area,
    area_unit: text(form, "area_unit") || null
  }).eq("id", id);
  if (error) redirect("/admin?property=update_failed");
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/properties/" + id);
  redirect("/admin/properties/" + id + "?saved=1");
}

export async function updatePropertyStatus(form: FormData) {
  const { supabase } = await requireStaff(["agent", "admin", "super_admin"]);
  const id = text(form, "property_id");
  const status = text(form, "status");
  if (!id || !["draft", "pending_review", "published", "rejected", "archived"].includes(status)) redirect("/admin?property=invalid");
  const update: Record<string, unknown> = { status };
  if (status === "published") update.published_at = new Date().toISOString();
  if (status !== "published") update.published_at = null;
  const { error } = await supabase.from("properties").update(update).eq("id", id);
  if (error) redirect("/admin?property=update_failed");
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/properties", "layout");
  redirect("/admin?property=updated");
}

export async function updateInquiry(form: FormData) {
  const { supabase } = await requireStaff(["admin", "super_admin"]);
  const id = text(form, "inquiry_id");
  const status = text(form, "status");
  if (!id || !["new", "contacted", "in_progress", "closed"].includes(status)) redirect("/admin?inquiry=invalid");
  const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
  if (error) redirect("/admin?inquiry=failed");
  revalidatePath("/admin");
  redirect("/admin?inquiry=updated");
}

export async function manageMember(form: FormData) {
  const { supabase } = await requireStaff(["super_admin"]);
  const id = text(form, "user_id");
  const role = text(form, "role");
  const adminId = text(form, "assigned_admin_id") || null;
  if (!id || id === (await supabase.auth.getUser()).data.user?.id || !["customer", "agent"].includes(role)) redirect("/super-admin?member=invalid");
  const { error } = await supabase.rpc("super_admin_manage_member", {
    target_user_id: id, new_role: role, new_admin_id: role === "customer" ? adminId : null
  });
  if (error) redirect("/super-admin?member=failed");
  revalidatePath("/super-admin");
  revalidatePath("/admin");
  redirect("/super-admin?member=updated");
}
