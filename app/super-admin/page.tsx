import Link from "next/link";
import { Activity, Building2, ClipboardList, ShieldCheck, Users } from "lucide-react";
import { requireStaff } from "@/lib/admin";
import { manageMember } from "@/app/admin/actions";
import AdminSupportInbox from "@/app/admin/support-inbox";

type Member={id:string;full_name:string|null;role:string;is_active:boolean;assigned_admin_id:string|null;created_at:string};
type Log={id:number;actor_id:string|null;action:string;entity_type:string;entity_id:string|null;metadata:Record<string,unknown>;created_at:string};
export default async function SuperAdminPage({searchParams}:{searchParams:Promise<{member?:string}>}){
 const params=await searchParams;
 const {supabase,profile}=await requireStaff(["super_admin"]);
 const [{data:members},{data:logs},{data:allSupportMessages},{data:allCustomers},{count:memberCount},{count:customerCount},{count:adminCount},{count:agentCount},{count:propertyCount},{count:inquiryCount}]=await Promise.all([
  supabase.from("profiles").select("id,full_name,role,is_active,assigned_admin_id,created_at").order("created_at",{ascending:false}).limit(250),
  supabase.from("audit_logs").select("id,actor_id,action,entity_type,entity_id,metadata,created_at").order("created_at",{ascending:false}).limit(100),
  supabase.from("support_messages").select("id,customer_id,sender_id,sender_role,message,created_at").order("created_at",{ascending:true}).limit(1000),
  supabase.from("profiles").select("id,full_name").eq("role","customer"),
  supabase.from("profiles").select("id",{count:"exact",head:true}),
  supabase.from("profiles").select("id",{count:"exact",head:true}).eq("role","customer"),
  supabase.from("profiles").select("id",{count:"exact",head:true}).eq("role","admin"),
  supabase.from("profiles").select("id",{count:"exact",head:true}).eq("role","agent"),
  supabase.from("properties").select("id",{count:"exact",head:true}),
  supabase.from("inquiries").select("id",{count:"exact",head:true})
 ]);
 const people=(members||[]) as Member[]; const audit=(logs||[]) as Log[];
 const admins=people.filter(p=>(p.role==="agent"||p.role==="admin")&&p.is_active);
 const countLabel=(n:number|null)=>n===null?"—":n.toLocaleString("en");
 return <main className="management-shell">
  <header className="management-header"><Link href="/" className="wordmark"><span className="wordmark-symbol">A</span><span className="wordmark-type">AURELIA <i>ESTATES</i></span></Link><nav><Link href="/admin">Admin workspace</Link><Link href="/">Public website</Link></nav></header>
  <section className="management-hero"><div><div className="overline"><span/> PLATFORM CONTROL</div><h1>Super <em>admin.</em></h1><p>Full platform overview, staff access, customer assignments and activity history.</p></div><span className="management-role"><ShieldCheck size={15}/> SUPER ADMINISTRATOR</span></section>
  {params.member&&<p className={`management-notice ${params.member==="failed"||params.member==="invalid"?"is-error":"is-success"}`}>{params.member==="updated"?"Member access and customer assignment updated.":params.member==="failed"?"The change was rejected. Confirm the target account and active administrator.":"Check the selected member and access role."}</p>}
  <section className="management-stats management-stats-wide"><div><Users/><strong>{countLabel(memberCount)}</strong><span>Total accounts</span></div><div><ShieldCheck/><strong>{countLabel(adminCount)}</strong><span>Administrators</span></div><div><Users/><strong>{countLabel(customerCount)}</strong><span>Customers</span></div><div><Building2/><strong>{countLabel(propertyCount)}</strong><span>Property records</span></div><div><ClipboardList/><strong>{countLabel(inquiryCount)}</strong><span>Enquiries</span></div></section>
  <section className="management-section"><div className="management-section-title"><div><div className="overline"><span/> PLATFORM MEMBERS</div><h2>Access & assignments</h2><p>Your super-admin account is protected. Create agents, then assign each customer to one active agent. Their support conversations will go directly to that agent; you can oversee every conversation.</p></div><span className="management-count">{countLabel(agentCount)} agents</span></div>
   <div className="management-table">{people.map(person=><article className="member-row" key={person.id}><div className="member-identity"><span className="member-avatar">{(person.full_name||"M").slice(0,1).toUpperCase()}</span><div><h3>{person.full_name||"Unnamed member"}</h3><p>{person.role.replace("_"," ")} · {person.is_active?"Active":"Inactive"}</p><small>{person.id}</small></div></div><form action={manageMember} className="member-control"><input type="hidden" name="user_id" value={person.id}/><label>Role<select name="role" defaultValue={person.role==="super_admin"?"admin":person.role}><option value="customer">Customer</option><option value="agent">Agent</option></select></label><label>Assigned agent<select name="assigned_admin_id" defaultValue={person.assigned_admin_id||""}><option value="">No assignment</option>{admins.filter(a=>a.id!==person.id).map(a=><option key={a.id} value={a.id}>{a.full_name||"Administrator"}</option>)}</select></label><button type="submit" disabled={person.role==="super_admin" || person.id===profile.id}>Save access</button></form></article>)}</div>
  </section>
  <section className="management-section"><div className="management-section-title"><div><div className="overline"><span/> OWNER OVERSIGHT</div><h2>All customer conversations</h2><p>Read across every customer and assigned agent conversation. Agents only see customers assigned to them.</p></div><span className="management-count">{(allSupportMessages||[]).length} messages</span></div><AdminSupportInbox messages={allSupportMessages||[]} customers={allCustomers||[]}/></section>
  <section className="management-section"><div className="management-section-title"><div><div className="overline"><span/> PLATFORM HISTORY</div><h2>Audit log</h2><p>Records of property changes, publishing actions and enquiry activity. Sensitive enquiry message contents are not copied into the audit log.</p></div><span className="management-count">Latest {audit.length}</span></div>
   <div className="audit-list">{audit.length?audit.map(log=><article key={log.id}><span className="audit-icon"><Activity size={15}/></span><div><h3>{log.action.replaceAll("."," · ").replaceAll("_"," ")}</h3><p>{log.entity_type}{log.entity_id? ` · ${log.entity_id}`:""} · {String(log.metadata?.title||log.metadata?.status||"Platform event")}</p></div><time>{new Date(log.created_at).toLocaleString("en",{dateStyle:"medium",timeStyle:"short"})}</time></article>):<div className="management-empty">No audit events have been recorded yet.</div>}</div>
  </section>
  <footer className="management-footer">Super administrator · All platform controls</footer>
 </main>;
}
