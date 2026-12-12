import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import CustomerBottomNav from "@/app/components/customer-bottom-nav";
import PreferencesWizard from "./preference-wizard";

export default async function PreferencesPage({searchParams}:{searchParams:Promise<{error?:string;welcome?:string}>}) {
 const q=await searchParams; const s=await createSupabaseServerClient(); if(!s) redirect("/login");
 const {data:{user}}=await s.auth.getUser(); if(!user) redirect("/login?next=/account/preferences");
 const [{data:p},{data:saved}]=await Promise.all([s.from("profiles").select("role").eq("id",user.id).maybeSingle(),s.from("customer_preferences").select("preferences").eq("user_id",user.id).maybeSingle()]);
 if(p?.role==="admin"||p?.role==="agent") redirect("/admin"); if(p?.role==="super_admin") redirect("/super-admin");
 return <main className="customer-dashboard">
 <header className="customer-topbar"><Link href="/account" className="customer-brand"><span>A</span><b>AURELIA <i>ESTATES</i></b></Link><Link href="/account" className="customer-settings-label"><ArrowLeft size={14}/> Back to dashboard</Link></header>
 <section className="customer-intro compact"><div className="customer-kicker">{q.welcome==="1"?"WELCOME TO AURELIA ESTATES":"YOUR PROPERTY PROFILE"}</div><h1>{q.welcome==="1"?"Let’s find your place.":"Your preferences."}</h1><p>Tell us what you are looking for. We’ll remember your answers and use them to make property discovery more relevant. You can update them anytime.</p></section>
 {q.error&&<p className="form-alert form-error" style={{maxWidth:900,margin:"0 auto 18px"}}>{q.error==="save"?"We could not save your preferences. Please try again.":"Please complete the required answers before saving."}</p>}
 <PreferencesWizard initial={saved?.preferences||{}}/><CustomerBottomNav/></main>;
}
