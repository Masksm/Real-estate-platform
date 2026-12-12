"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, Heart, MessageCircle, Settings, SlidersHorizontal } from "lucide-react";
const items=[{href:"/account",label:"Home",Icon:Home},{href:"/account/properties",label:"Explore",Icon:Search},{href:"/account/saved",label:"Saved",Icon:Heart},{href:"/account/inquiries",label:"Enquiries",Icon:MessageCircle},{href:"/account/preferences",label:"Preferences",Icon:SlidersHorizontal},{href:"/account/settings",label:"Settings",Icon:Settings}];
export default function CustomerBottomNav(){const path=usePathname();return <nav className="customer-bottom-nav" aria-label="Customer navigation">{items.map(({href,label,Icon})=>{const active=href==="/account"?path==="/account":path===href||path.startsWith(href+"/");return <Link key={href} href={href} className={active?"active":""} aria-current={active?"page":undefined}><Icon size={20} strokeWidth={active?2.2:1.7}/><span>{label}</span></Link>})}</nav>}
