import Link from "next/link";
import { ArrowRight, BedDouble, Building2, MapPin, MoveUpRight } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type Property = {
  id: string; title: string; slug: string; property_type: string; transaction_type: string;
  price: number; currency_code: string; city: string; state_region: string; country_code: string;
  bedrooms: number | null; bathrooms: number | null;
  property_media?: { storage_path: string; alt_text: string | null; is_cover: boolean; sort_order: number }[];
};

const currencySymbols: Record<string, string> = { NGN: "₦", USD: "$", GBP: "£", EUR: "€", AED: "د.إ", ZAR: "R", GHS: "GH₵", CAD: "CA$" };
function money(value: number, currency: string) {
  try { return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 0 }).format(value); }
  catch { return `${currencySymbols[currency] || currency + " "}${value.toLocaleString("en")}`; }
}
function titleCase(value: string) { return value.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()); }

export default async function Home({ searchParams }: { searchParams: Promise<{ location?: string; type?: string; transaction?: string }> }) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  let properties: Property[] = [];
  let connectionError = false;

  if (supabase) {
    let query = supabase.from("properties")
      .select("id,title,slug,property_type,transaction_type,price,currency_code,city,state_region,country_code,bedrooms,bathrooms,property_media(storage_path,alt_text,is_cover,sort_order)")
      .eq("status", "published").order("published_at", { ascending: false }).limit(9);
    if (params.location) query = query.or(`city.ilike.%${params.location.replace(/[,%()]/g, "")}%,state_region.ilike.%${params.location.replace(/[,%()]/g, "")}%`);
    if (params.type) query = query.eq("property_type", params.type);
    if (params.transaction) query = query.eq("transaction_type", params.transaction);
    const { data, error } = await query;
    if (error) connectionError = true;
    else properties = (data || []) as Property[];
  }

  return (
    <main className="site-shell">
      <header className="topbar">
        <Link href="/" className="brand"><span className="brand-mark">A</span><span>AURELIA <span style={{fontWeight:400,color:"#78847c"}}>ESTATES</span></span></Link>
        <nav className="nav-links"><a href="#properties">Properties</a><a href="#approach">Our approach</a><a href="#contact">Contact</a></nav>
        <a className="nav-cta" href="#contact">Speak to an advisor <MoveUpRight size={13} style={{display:"inline",marginLeft:7,verticalAlign:"middle"}} /></a>
      </header>

      <section className="hero">
        <div className="hero-inner">
          <div className="eyebrow">A considered way to find your place</div>
          <h1>Find a place<br/>to <em style={{color:"#c9d8c7"}}>belong.</em></h1>
          <p>Discover homes, spaces and opportunities selected with care. Wherever life is taking you, the right place makes all the difference.</p>
          <form className="search-panel" action="/" method="get">
            <div className="search-field"><label htmlFor="location">Location</label><input id="location" name="location" defaultValue={params.location} placeholder="City or region"/></div>
            <div className="search-field"><label htmlFor="transaction">I&apos;m looking to</label><select id="transaction" name="transaction" defaultValue={params.transaction || ""}><option value="">Any purpose</option><option value="sale">Buy</option><option value="rent">Rent</option><option value="short_let">Short let</option><option value="lease">Lease</option></select></div>
            <div className="search-field"><label htmlFor="type">Property type</label><select id="type" name="type" defaultValue={params.type || ""}><option value="">All properties</option><option value="house">House</option><option value="apartment">Apartment</option><option value="land">Land</option><option value="commercial">Commercial</option></select></div>
            <button className="search-button" type="submit">Explore properties <ArrowRight size={14} style={{display:"inline",marginLeft:8,verticalAlign:"middle"}}/></button>
          </form>
          <div className="stats">
            <div className="stat"><strong>Considered</strong><span>Curated property discovery</span></div>
            <div className="stat"><strong>Connected</strong><span>Guidance at every step</span></div>
            <div className="stat"><strong>Confident</strong><span>A clearer property journey</span></div>
          </div>
        </div>
      </section>

      <section className="section" id="properties">
        <div className="section-head"><div><div className="section-kicker">Explore the collection</div><h2>Spaces worth discovering.</h2></div><span className="subtle">A growing collection of places<br/>to live, work and invest.</span></div>
        {connectionError ? <div className="empty-state"><h3>Listings are temporarily unavailable.</h3><p className="subtle">Please try again shortly.</p></div> :
          properties.length === 0 ? <div className="empty-state"><Building2 size={26} color="#718579" style={{margin:"0 auto 15px"}}/><h3>No published properties yet.</h3><p className="subtle">New listings will appear here as soon as they are approved and published.</p></div> :
          <div className="property-grid">{properties.map((property) => {
            const media = [...(property.property_media || [])].sort((a,b) => Number(b.is_cover)-Number(a.is_cover) || a.sort_order-b.sort_order)[0];
            const imageUrl = media ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/property-media/${media.storage_path}` : null;
            return <article className="property-card" key={property.id}>
              <Link href={`/properties/${property.slug}`} className="property-image">
                {imageUrl ? <img src={imageUrl} alt={media?.alt_text || property.title}/> : <span className="image-placeholder">A.</span>}
              </Link>
              <div className="property-content"><div className="property-tag">{titleCase(property.transaction_type)} · {titleCase(property.property_type)}</div>
                <h3 className="property-title">{property.title}</h3><div className="property-location"><MapPin size={12} style={{display:"inline",verticalAlign:"middle",marginRight:4}}/>{property.city}, {property.state_region}</div>
                <div className="property-price">{money(Number(property.price), property.currency_code)}</div>
                {(property.bedrooms !== null || property.bathrooms !== null) && <div className="subtle" style={{marginTop:10}}>{property.bedrooms !== null && <span><BedDouble size={13} style={{display:"inline",verticalAlign:"middle"}}/> {property.bedrooms} beds</span>}{property.bathrooms !== null && <span style={{marginLeft:13}}>{property.bathrooms} baths</span>}</div>}
              </div>
            </article>;
          })}</div>}
      </section>

      <section className="section" id="approach" style={{background:"#edf1eb"}}>
        <div className="section-head"><div><div className="section-kicker">The Aurelia difference</div><h2>More than a property search.</h2></div></div>
        <div className="property-grid">
          <div><div className="section-kicker">01 / Discover</div><h3 className="property-title">A clearer view.</h3><p className="subtle">Explore property options with useful details and a straightforward search experience.</p></div>
          <div><div className="section-kicker">02 / Connect</div><h3 className="property-title">People who listen.</h3><p className="subtle">Ask questions and keep your property conversations in one place.</p></div>
          <div><div className="section-kicker">03 / Move forward</div><h3 className="property-title">Confidence at each step.</h3><p className="subtle">A considered process from first enquiry through your next decision.</p></div>
        </div>
      </section>
      <footer className="footer" id="contact"><span>© {new Date().getFullYear()} Aurelia Estates. Temporary project identity.</span><span>Have a property question? <a href="mailto:hello@example.com" style={{color:"#244d3d",fontWeight:600}}>Get in touch <MoveUpRight size={12} style={{display:"inline",verticalAlign:"middle"}}/></a></span></footer>
    </main>
  );
}
