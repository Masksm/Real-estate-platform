"use client";
import {sendSupportMessage} from "@/app/support-actions";
import {Send,MessageCircle} from "lucide-react";
type Msg={id:string;customer_id:string;sender_id:string;sender_role:string;message:string;created_at:string};
export default function AdminSupportInbox({messages,customers}:{messages:Msg[];customers:{id:string;full_name:string|null}[]}){
 const groups=[...new Set(messages.map(m=>m.customer_id))];
 return <div className="admin-support-inbox">{groups.length===0?<p>No support conversations yet.</p>:groups.map(id=>{const items=messages.filter(m=>m.customer_id===id);const customer=customers.find(c=>c.id===id);return <section key={id} className="admin-support-thread"><header><span><MessageCircle size={16}/>{customer?.full_name||"Customer"}</span><small>{items.length} messages</small></header><div className="admin-support-thread-messages">{items.slice(-8).map(m=><article key={m.id} className={m.sender_role==="customer"?"customer":"staff"}><b>{m.sender_role==="customer"?"Customer":"Admin"}</b><p>{m.message}</p><small>{new Date(m.created_at).toLocaleString()}</small></article>)}</div><form action={sendSupportMessage}><input type="hidden" name="customer_id" value={id}/><textarea name="message" rows={2} placeholder="Reply to this customer..." maxLength={5000} required/><button type="submit"><Send size={15}/> Reply</button></form></section>})}</div>;
}