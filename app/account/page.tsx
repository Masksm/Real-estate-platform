import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Heart, MessageCircle, UserRound } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { signOut, toggleFavorite, updateProfile } from "@/app/auth-actions";

type Favorite = { property_id: string; properties: { id: string; title: string; slug: string; price: number; currency_code: string; city: string; country_code: string } | null };
type Inquiry = { id: string; status: string; created_at: string; message: string; properties: { title: string; slug: string } | null };
function money(price: number, currency: string) { try { return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 0 }).format(price); } catch { return `${currency} ${Number(price).toLocaleString("en")}`; } }

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ profile?: string }> }) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/login");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("full_name,phone,country_code,role,is_active").eq("id", user.id).maybeSingle();
  if (profile?.is_active && profile.role === "super_admin") redirect("/super-admin");
  if (profile?.is_active && (profile.role === "admin" || profile.role === "agent")) redirect("/admin");
  const [{ data: favoriteRows }, { data: inquiryRows }] = await Promise.all([
    supabase.from("favorites").select("property_id,properties(id,title,slug,price,currency_code,city,country_code)").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("inquiries").select("id,status,created_at,message,properties(title,slug)").eq("customer_id", user.id).order("created_at", { ascending: false }).limit(10)
  ]);
  const favorites = (favoriteRows || []) as unknown as Favorite[];
  const inquiries = (inquiryRows || []) as unknown as Inquiry[];
  const name = profile?.full_name || user.email?.split("@")[0] || "there";
  return <main className="account-shell">
    <header className="masthead"><Link href="/" className="wordmark"><span className="wordmark-symbol">A</span><span className="wordmark-type">AURELIA <i>ESTATES</i></span></Link><div className="account-nav"><Link href="/#collection">Explore properties</Link><form action={signOut}><button type="submit">Sign out</button></form></div></header>
    <section className="account-welcome"><div><div className="overline"><span/> YOUR PRIVATE SPACE</div><h1>Good to see you,<br/><em>{name}.</em></h1><p>Keep your saved properties and conversations together.</p></div><div className="account-mark"><UserRound size={25}/><span>{profile?.role === "customer" ? "CUSTOMER ACCOUNT" : "ACCOUNT"}</span></div></section>
    {params.profile === "saved" && <p className="form-alert form-success account-alert">Your profile has been updated.</p>}{params.profile === "failed" && <p className="form-alert form-error account-alert">We could not update your profile. Please try again.</p>}{params.profile === "invalid" && <p className="form-alert form-error account-alert">Please check your name, phone number and two-letter country code.</p>}
    <section className="account-stats"><div><Heart/><strong>{favorites.length}</strong><span>Saved properties</span></div><div><MessageCircle/><strong>{inquiries.length}</strong><span>Recent enquiries</span></div><div><UserRound/><strong>{profile?.role === "customer" ? "Customer" : "Member"}</strong><span>Account type</span></div></section>
    <section className="account-section"><div className="account-section-head"><div><div className="overline"><span/> YOUR SHORTLIST</div><h2>Saved properties</h2></div><Link href="/#collection">Discover more <ArrowUpRight size={14}/></Link></div>
      {favorites.length ? <div className="account-favorites">{favorites.map((item)=>item.properties && <article key={item.property_id}><div><span>{[item.properties.city,item.properties.country_code].filter(Boolean).join(", ")}</span><h3><Link href={`/properties/${item.properties.slug}`}>{item.properties.title}</Link></h3><strong>{money(Number(item.properties.price),item.properties.currency_code)}</strong></div><form action={toggleFavorite}><input type="hidden" name="property_id" value={item.property_id}/><input type="hidden" name="return_to" value="/account"/><button aria-label="Remove saved property" type="submit">Remove</button></form></article>)}</div> : <div className="account-empty"><Heart/><h3>Your shortlist starts here.</h3><p>Save a property when something catches your eye. It will be waiting for you here.</p><Link href="/#collection">Browse properties <ArrowUpRight size={14}/></Link></div>}
    </section>
    <section className="account-section account-profile"><div className="account-section-head"><div><div className="overline"><span/> YOUR DETAILS</div><h2>Profile information</h2></div></div><form action={updateProfile} className="profile-form"><label htmlFor="profile-name">Full name</label><input id="profile-name" name="full_name" defaultValue={profile?.full_name || ""} minLength={2} maxLength={120} required/><label htmlFor="profile-phone">Phone number</label><input id="profile-phone" name="phone" type="tel" defaultValue={profile?.phone || ""} maxLength={40}/><label htmlFor="profile-country">Country code (2 letters)</label><input id="profile-country" name="country_code" defaultValue={profile?.country_code || ""} maxLength={2} placeholder="NG"/><label>Email address</label><input value={user.email || ""} disabled readOnly/><button type="submit">Save profile <span>↗</span></button></form></section>
    <section className="account-section account-inquiries"><div className="account-section-head"><div><div className="overline"><span/> YOUR CONVERSATIONS</div><h2>Property enquiries</h2></div></div>
      {inquiries.length ? <div className="inquiry-list">{inquiries.map((item)=><article key={item.id}><div><span>{new Date(item.created_at).toLocaleDateString("en",{day:"numeric",month:"long",year:"numeric"})} · {item.status.replaceAll("_"," ")}</span><h3>{item.properties?.title || "Property enquiry"}</h3><p>{item.message}</p></div>{item.properties?.slug && <Link href={`/properties/${item.properties.slug}`} aria-label="View property"><ArrowUpRight size={17}/></Link>}</article>)}</div> : <div className="account-empty"><MessageCircle/><h3>No enquiries yet.</h3><p>When you contact us about a property, your conversation will appear here.</p></div>}
    </section>
    <footer className="auth-footer">© {new Date().getFullYear()} Aurelia Estates · <Link href="/">Return to website</Link></footer>
  </main>;
}
