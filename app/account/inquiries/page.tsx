import Link from "next/link";
import {redirect} from "next/navigation";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import CustomerBottomNav from "@/app/components/customer-bottom-nav";
import SupportChat from "./support-chat";
export default async function SupportPage({searchParams}:{searchParams:Promise<{sent?:string;error?:string}>}){
 const q=await searchParams;const s=await createSupabaseServerClient();if(!s)redirect("/login");
 const {data:{user}}=await s.auth.getUser();if(!user)redirect("/login");
 const {data:rows}=await s.from("support_messages").select("id,customer_id,sender_id,sender_role,message,created_at").eq("customer_id",user.id).order("created_at",{ascending:true});
 const {data:p}=await s.from("profiles").select("full_name").eq("id",user.id).maybeSingle();
 return <main className="customer-dashboard"><header className="customer-topbar"><Link href="/account" className="customer-brand"><span>A</span><b>AURELIA <i>ESTATES</i></b></Link><span className="customer-settings-label">CUSTOMER SUPPORT</span></header><section className="customer-intro compact"><div className="customer-kicker">HERE TO HELP</div><h1>Talk to our team.</h1><p>Ask about a property, request more information or discuss payment and next steps. Our team will reply in this conversation.</p></section><SupportChat messages={rows||[]} customerId={user.id} name={p?.full_name||"You"} sent={q.sent==="1"} error={q.error}/><CustomerBottomNav/></main>;
}