"use client";
import {useRef,useEffect} from "react";
import {sendSupportMessage} from "@/app/support-actions";
import {createSupabaseBrowserClient} from "@/lib/supabase/client";
import {useState} from "react";
import {MessageCircle,Send,ShieldCheck} from "lucide-react";
type Message={id:string;customer_id:string;sender_id:string;sender_role:string;message:string;created_at:string};
export default function SupportChat({messages,customerId,name,sent,error}:{messages:Message[];customerId:string;name:string;sent:boolean;error?:string}){
 const [liveMessages,setLiveMessages]=useState(messages);const end=useRef<HTMLDivElement>(null);
 useEffect(()=>{setLiveMessages(messages)},[messages]);
 useEffect(()=>{const sb=createSupabaseBrowserClient();const timer=window.setInterval(async()=>{const {data}=await sb.from("support_messages").select("id,customer_id,sender_id,sender_role,message,created_at").eq("customer_id",customerId).order("created_at",{ascending:true});if(data)setLiveMessages(data as Message[])},5000);return()=>window.clearInterval(timer)},[customerId]);
 useEffect(()=>{end.current?.scrollIntoView({behavior:"smooth"})},[liveMessages.length]);
 return <section className="support-chat-wrap"><div className="support-chat-card"><div className="support-chat-top"><span className="support-online"><i/> SUPPORT TEAM</span><span><ShieldCheck size={15}/> Private conversation</span></div><div className="support-chat-messages">{liveMessages.length===0?<div className="support-chat-empty"><span><MessageCircle size={25}/></span><h3>How can we help, {name.split(" ")[0]}?</h3><p>Send us a message about a property, viewing, payment or anything you need clarified. An admin will respond here.</p></div>:liveMessages.map(m=><div key={m.id} className={"support-message "+(m.sender_role==="customer"?"mine":"theirs")}><span>{m.sender_role==="customer"?"You":m.sender_role==="super_admin"?"Platform owner":"Your assigned agent"}</span><p>{m.message}</p><small>{new Date(m.created_at).toLocaleString()}</small></div>)}<div ref={end}/></div>{sent&&<p className="support-success">Message sent. Our team will reply here.</p>}{error&&<p className="support-error">We could not send that message. Please try again.</p>}<form action={sendSupportMessage} className="support-chat-compose"><textarea name="message" rows={2} minLength={1} maxLength={5000} placeholder="Write your message..." required/><button type="submit" aria-label="Send message"><Send size={18}/></button></form></div></section>;
}