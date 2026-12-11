import { Heart } from "lucide-react";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { toggleFavorite } from "@/app/auth-actions";

export default async function FavoriteButton({ propertyId, returnTo }: { propertyId: string; returnTo: string }) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  if (!user) return <Link className="favorite-action" href={`/login?next=${encodeURIComponent(returnTo)}`}><Heart size={16}/> Sign in to save</Link>;
  const { data } = await supabase!.from("favorites").select("property_id").eq("user_id", user.id).eq("property_id", propertyId).maybeSingle();
  return <form action={toggleFavorite}><input type="hidden" name="property_id" value={propertyId}/><input type="hidden" name="return_to" value={returnTo}/><button className="favorite-action" type="submit"><Heart size={16} fill={data ? "currentColor" : "none"}/>{data ? "Saved to shortlist" : "Save this property"}</button></form>;
}
