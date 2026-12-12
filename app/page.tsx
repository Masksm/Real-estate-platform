import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, BedDouble, Bath, MapPin, House, Building2, Trees, Store, Search, Globe2, ShieldCheck, MessageCircle } from "lucide-react";
import SiteHeader from "@/app/components/site-header";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type Property={id:string;title:string;slug:string;property_type:string;transaction_type:string;price:number;currency_code:string;city:string;state_region:string;country_code:string;bedrooms:number|null;bathrooms:number|null;property_media:{id:string;storage_path:string;external_url:string|null;alt_text:string|null;is_cover:boolean;sort_order:number}[]};
const base=process.env.NEXT_PUBLIC_SUPABASE_URL||"";
const image=(path:string)=>`${base}/storage/v1/object/public/property-media/${path}`;
const money=(v:number,c:string)=>{try{return new Intl.NumberFormat("en",{style:"currency",currency:c,maximumFractionDigits:0}).format(v)}catch{return c+" "+Number(v).toLocaleString("en")}};
const titleCase=(v:string)=>v.replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase());

export default async function Home(){
 const supabase=await createSupabaseServerClient();
 let signedIn=false;let avatarUrl:string|null=null;let properties:Property[]=[];let countries:{code:string;name:string}[]=[];
 if(supabase){
  const [{data:{user}},{data:rows},{data:countryRows}]=await Promise.all([
   supabase.auth.getUser(),
   supabase.from("properties").select("id,title,slug,property_type,transaction_type,price,currency_code,city,state_region,country_code,bedrooms,bathrooms,property_media(id,storage_path,external_url,alt_text,is_cover,sort_order)").eq("status","published").order("published_at",{ascending:false}).limit(6),
   supabase.from("countries").select("code,name").eq("is_active",true).order("name")
  ]);
  signedIn=Boolean(user);properties=(rows||[]) as Property[];countries=countryRows||[];if(user){const {data:profile}=await supabase.from("profiles").select("avatar_path").eq("id",user.id).maybeSingle();if(profile?.avatar_path)avatarUrl=supabase.storage.from("profile-avatars").getPublicUrl(profile.avatar_path).data.publicUrl;}
 }
 const categories=[{name:"Houses",type:"house",Icon:House,copy:"Space to make your own"},{name:"Apartments",type:"apartment",Icon:Building2,copy:"City living, considered"},{name:"Land",type:"land",Icon:Trees,copy:"Room for what comes next"},{name:"Commercial",type:"commercial",Icon:Store,copy:"Places to do business"}];
 return <main className="customer-home">
  <SiteHeader signedIn={signedIn} avatarUrl={avatarUrl}/>
  <section className="customer-hero"><div className="customer-hero-photo"/><div className="customer-hero-overlay"/>
   <div className="customer-hero-content"><div className="eyebrow light"><span/> INTERNATIONAL PROPERTY, THOUGHTFULLY FOUND</div><h1>Find a place<br/>to <em>belong.</em></h1><p>Explore homes, spaces and opportunities across borders. Your next chapter starts with the right address.</p><div className="hero-actions"><Link href="/properties" className="button-light">Explore properties <ArrowUpRight size={17}/></Link><Link href="/about" className="hero-text-link">Discover Aurelia <ArrowRight size={16}/></Link></div></div>
   <div className="hero-bottom-line"><span>PROPERTY FOR LIFE&apos;S NEXT CHAPTER</span><span>01 — DISCOVER</span></div>
  </section>
  <section className="home-search-panel"><div className="search-panel-heading"><div><span className="eyebrow"><span/> START YOUR SEARCH</span><h2>What are you looking for?</h2></div><p>Choose a destination and tell us what matters.</p></div>
   <form action="/properties" method="get" className="home-search-form">
    <label><span>I&apos;m looking to</span><select name="transaction" defaultValue="sale"><option value="sale">Buy a property</option><option value="rent">Rent a property</option><option value="short_let">Short let</option><option value="lease">Lease</option></select></label>
    <label><span>Country</span><select name="country" defaultValue=""><option value="">Anywhere</option>{countries.map(c=><option key={c.code} value={c.code}>{c.name}</option>)}</select></label>
    <label><span>City or region</span><input name="location" placeholder="e.g. Lagos, London, Dubai"/></label>
    <label><span>Property type</span><select name="type" defaultValue=""><option value="">Any property</option><option value="house">House</option><option value="apartment">Apartment</option><option value="land">Land</option><option value="commercial">Commercial</option></select></label>
    <button type="submit"><Search size={17}/> Find properties</button>
   </form>
   <div className="search-panel-foot"><span><Globe2 size={14}/> Explore {countries.length} supported destinations</span><Link href="/properties">Advanced property search <ArrowUpRight size={14}/></Link></div>
  </section>
  <section className="home-section home-categories"><div className="section-heading-row"><div><span className="eyebrow"><span/> FIND YOUR SPACE</span><h2>Explore by <em>property type.</em></h2></div><Link href="/properties" className="underlined-link">View all properties <ArrowUpRight size={15}/></Link></div>
   <div className="category-grid">{categories.map(({name,type,Icon,copy})=><Link key={type} href={`/properties?type=${type}`} className="category-tile"><span className="category-icon"><Icon size={22}/></span><span className="category-name">{name}</span><span className="category-copy">{copy}</span><ArrowUpRight className="category-arrow" size={17}/></Link>)}</div>
  </section>
  <section className="home-section home-featured"><div className="section-heading-row"><div><span className="eyebrow"><span/> THE COLLECTION</span><h2>Recently <em>listed.</em></h2><p>Published properties currently available in our catalogue.</p></div><Link href="/properties" className="underlined-link">Browse the collection <ArrowUpRight size={15}/></Link></div>
   {properties.length===0?<div className="home-empty"><div className="empty-mark"><House size={24}/></div><h3>Your next address will appear here.</h3><p>There are no published properties to display at the moment. Check back as our catalogue grows.</p><Link href="/contact">Ask our team about a property <ArrowRight size={15}/></Link></div>:<div className="home-property-grid">{properties.map((p,i)=>{const media=[...(p.property_media||[])].sort((a,b)=>Number(b.is_cover)-Number(a.is_cover)||a.sort_order-b.sort_order)[0];return <article className="home-property-card" key={p.id}><Link href={`/properties/${p.slug}`} className="home-property-image">{media?<Image src={media.external_url || image(media.storage_path)} alt={media.alt_text||p.title} fill unoptimized loading={i===0?"eager":"lazy"} sizes="(max-width:700px) 100vw, 33vw"/>:<span className="no-photo">AURELIA ESTATES</span>}<span className="property-number">{String(i+1).padStart(2,"0")}</span></Link><div className="property-card-type">{titleCase(p.transaction_type)} <span/> {titleCase(p.property_type)}</div><h3><Link href={`/properties/${p.slug}`}>{p.title}</Link></h3><p className="property-card-location"><MapPin size={13}/>{[p.city,p.state_region,p.country_code].filter(Boolean).join(", ")}</p><div className="property-card-price"><strong>{money(Number(p.price),p.currency_code)}</strong><Link href={`/properties/${p.slug}`} aria-label={`View ${p.title}`}><ArrowUpRight size={17}/></Link></div><div className="property-card-facts">{p.bedrooms!==null&&<span><BedDouble size={14}/>{p.bedrooms} beds</span>}{p.bathrooms!==null&&<span><Bath size={14}/>{p.bathrooms} baths</span>}</div></article>})}</div>}
  </section>
  <section className="home-service-band"><div className="service-band-image"/><div className="service-band-copy"><span className="eyebrow light"><span/> A MORE CONSIDERED JOURNEY</span><h2>More than a search.<br/><em>A better way forward.</em></h2><p>From the first shortlist to your next conversation, keep your property journey clear and connected.</p><div className="service-points"><span><ShieldCheck size={16}/> Thoughtful property discovery</span><span><MessageCircle size={16}/> Direct property enquiries</span><span><Globe2 size={16}/> International outlook</span></div><Link href="/about" className="button-light">How we work <ArrowUpRight size={16}/></Link></div></section>
  <section className="home-contact-strip"><div><span className="eyebrow"><span/> READY WHEN YOU ARE</span><h2>Have something specific<br/>in <em>mind?</em></h2></div><div><p>Tell us what you are looking for and our team can help you take the next step.</p><Link href="/contact" className="dark-action">Talk to our team <ArrowUpRight size={16}/></Link></div></section>
  <footer className="customer-footer"><Link href="/" className="wordmark"><span className="wordmark-symbol">A</span><span className="wordmark-type">AURELIA <i>ESTATES</i></span></Link><div><Link href="/properties">Properties</Link><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/policies">Property disclosure</Link><Link href={signedIn?"/account":"/login"}>{signedIn?"My account":"Sign in"}</Link></div><span>© {new Date().getFullYear()} Aurelia Estates · Working brand identity</span></footer>
 </main>;
}
