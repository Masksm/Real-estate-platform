"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/admin";

const text = (form: FormData, key: string) => String(form.get(key) || "").trim();
const slugify = (value: string) => value.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90);

export async function createProperty(form: FormData) {
  const { supabase, user, profile } = await requireStaff(["admin", "super_admin", "agent"]);
  const title = text(form, "title");
  const description = text(form, "description");
  const country = text(form, "country_code").toUpperCase();
  const currency = text(form, "currency_code").toUpperCase();
  const city = text(form, "city");
  const region = text(form, "state_region");
  const price = Number(text(form, "price"));
  const type = text(form, "property_type");
  const transaction = text(form, "transaction_type");
  const files = form.getAll("images").filter((file): file is File => file instanceof File && file.size > 0);
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
  if (title.length < 5 || description.length < 20 || !city || !region || !/^[A-Z]{2}$/.test(country) || !/^[A-Z]{3}$/.test(currency) || !Number.isFinite(price) || price <= 0 || files.length > 12 || files.some(file => file.size > 10 * 1024 * 1024 || !allowedTypes.includes(file.type))) {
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

  let uploadFailed = false;
  for (let index = 0; index < files.length; index++) {
    const file = files[index];
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${user.id}/${property.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from("property-media").upload(path, file, { contentType: file.type, upsert: false });
    if (uploadError) { uploadFailed = true; break; }
    const { error: mediaError } = await supabase.from("property_media").insert({
      property_id: property.id, storage_path: path,
      alt_text: `${title} — photograph ${index + 1}`,
      sort_order: index, is_cover: index === 0
    });
    if (mediaError) { await supabase.storage.from("property-media").remove([path]); uploadFailed = true; break; }
  }
  revalidatePath("/");
  revalidatePath("/admin");
  redirect(uploadFailed ? "/admin?property=images_failed" : "/admin?property=created");
}

export async function updatePropertyStatus(form: FormData) {
  const { supabase, user, profile } = await requireStaff(["admin", "super_admin"]);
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
  if (!id || !["customer", "agent", "admin"].includes(role)) redirect("/super-admin?member=invalid");
  const { error } = await supabase.rpc("super_admin_manage_member", {
    target_user_id: id, new_role: role, new_admin_id: role === "customer" ? adminId : null
  });
  if (error) redirect("/super-admin?member=failed");
  revalidatePath("/super-admin");
  revalidatePath("/admin");
  redirect("/super-admin?member=updated");
}
