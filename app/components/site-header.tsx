"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, ArrowUpRight, UserRound } from "lucide-react";

export default function SiteHeader({signedIn=false,avatarUrl=null}:{signedIn?:boolean;avatarUrl?:string|null}){
 const [open,setOpen]=useState(false);
 const pathname=usePathname();
 const links=[{href:"/",label:"Home"},{href:"/properties",label:"Properties"},{href:"/about",label:"About us"},{href:"/contact",label:"Contact"}];
 return <header className="site-header">
  <Link href="/" className="wordmark" aria-label="Aurelia Estates home" onClick={()=>setOpen(false)}><span className="wordmark-symbol">A</span><span className="wordmark-type">AURELIA <i>ESTATES</i></span></Link>
  <nav className="site-nav" aria-label="Main navigation">{links.map(item=><Link key={item.href} href={item.href} aria-current={pathname===item.href?"page":undefined} className={pathname===item.href?"active":""}>{item.label}</Link>)}</nav>
  <div className="site-header-actions"><Link className="site-account" href={signedIn?"/account":"/login"}>{avatarUrl?<img src={avatarUrl} alt="" className="site-account-avatar"/>:<UserRound size={15}/>}<span>{signedIn?"My account":"Sign in"}</span></Link><Link className="site-header-cta" href="/properties">Explore homes <ArrowUpRight size={15}/></Link></div>
  <button className="mobile-nav-toggle" type="button" aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?<X/>:<Menu/>}</button>
  {open&&<nav className="mobile-nav" aria-label="Mobile navigation">{links.map(item=><Link key={item.href} href={item.href} onClick={()=>setOpen(false)} aria-current={pathname===item.href?"page":undefined}>{item.label}<ArrowUpRight size={15}/></Link>)}<Link href={signedIn?"/account":"/login"} onClick={()=>setOpen(false)}>{signedIn?"My account":"Sign in"}<UserRound size={15}/></Link></nav>}
 </header>;
}
