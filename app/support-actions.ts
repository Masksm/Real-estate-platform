"use server";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {createSupabaseServerClient} from "@/lib/supabase/server";
export async function sendSupportMessage(formData:FormData){
 const message=String(formData.get("message")||"").trim();
 if(!message||message.length>5000)redirect("/account/inquiries?error=message");
 const s=await createSupabaseServerClient();if(!s)redirect("/login");
 const {data:{user}}=await s.auth.getUser();if(!user)redirect("/login");
 const {data:p}=await s.from("profiles").select("role").eq("id",user.id).maybeSingle();
 const role=p?.role||"customer";
 if(!["customer","agent","admin","super_admin"].includes(role))redirect("/account/inquiries?error=role");
 const customerId=role==="customer"?user.id:String(formData.get("customer_id")||"");
 if(!customerId)redirect("/admin?support=missing_customer");
 if(role==="agent"||role==="admin"){const {data:customer}=await s.from("profiles").select("assigned_admin_id").eq("id",customerId).maybeSingle();if(customer?.assigned_admin_id!==user.id)redirect("/admin?support=not_assigned");}
 const {error}=await s.from("support_messages").insert({customer_id:customerId,sender_id:user.id,sender_role:role,message});
 if(error)redirect(role==="customer"?"/account/inquiries?error=send":"/admin?support=send_failed");
 revalidatePath("/account/inquiries");revalidatePath("/admin");revalidatePath("/super-admin");
 redirect(role==="customer"?"/account/inquiries?sent=1":"/admin?support=sent");
}
