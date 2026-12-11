import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, BedDouble, Bath, MapPin } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type Property = {
  id: string; title: string; slug: string; property_type: string; transaction_type: string;
  price: number; currency_code: string; city: string; state_region: string; country_code: string;
  bedrooms: number | null; bathrooms: number | null; area_value?: number | null; area_unit?: string | null;
  property_media?: { storage_path: string; alt_text: string | null; is_cover: boolean; sort_order: number }[];
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
function imageUrl(path: string) {
  return `${supabaseUrl}/storage/v1/object/public/property-media/${path}`;
}
function money(value: number, currency: string) {
  try { return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 0 }).format(value); }
  catch { return `${currency} ${Number(value).toLocaleString("en")}`; }
}
function titleCase(value: string) { return value.replaceAll("_", " ").replace(/\\b\\w/g, (c) => c.toUpperCase()); }

export default async function Home({ searchParams }: { searchParams: Promise<{ location?: string; country?: string; type?: string; transaction?: string }> }) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  let properties: Property[] = [];
  let connectionError = false;
  let signedIn = false;\n  let countries: { code: string; name: string }[] = [];

  if (supabase) {
    const { data: { user } } = await supabase.auth.getUser();
    signedIn = Boolean(user);
    const { data: countryRows } = await supabase.from("countries").select("code,name").eq("is_active",true).order("name");\n    countries = countryRows || [];\n    let query = supabase.from("properties")
      .select("id,title,slug,property_type,transaction_type,price,currency_code,city,state_region,country_code,bedrooms,bathrooms,property_media(storage_path,alt_text,is_cover,sort_order)")
      .eq("status", "published").order("published_at", { ascending: false }).limit(9);
    const location = (params.location || "").trim().replace(/[,%()]/g, "").slice(0, 80);
    if (location) query = query.or(`city.ilike.%${location}%,state_region.ilike.%${location}%`);
    if (params.country) query = query.eq("country_code", params.country.toUpperCase());\n    if (params.type) query = query.eq("property_type", params.type);
    if (params.transaction) query = query.eq("transaction_type", params.transaction);
    const { data, error } = await query;
    if (error) connectionError = true;
    else properties = (data || []) as Property[];
  }

  return (
    <main className="public-site">
      <header className="masthead">
        <Link href="/" className="wordmark" aria-label="Aurelia Estates home">
          <span className="wordmark-symbol">A</span>
          <span className="wordmark-type">AURELIA <i>ESTATES</i></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#collection">Properties</a><a href="#perspective">Our perspective</a><a href="#contact">Contact</a>
        </nav>
        <div className="masthead-actions"><a className="masthead-cta" href="#collection">Explore residences <ArrowUpRight size={14}/></a><Link className="account-entry" href={signedIn ? "/account" : "/login"}>{signedIn ? "My account" : "Sign in"}</Link></div>
      </header>

      <section className="opening">
        <div className="opening-image" role="img" aria-label="Contemporary residence framed by a landscaped garden" />
        <div className="opening-shade" />
        <div className="opening-copy">
          <div className="overline overline-light"><span/> PROPERTY, CONSIDERED DIFFERENTLY</div>
          <h1>Find your place<br/>in the <em>world.</em></h1>
          <p>Thoughtful property discovery for the way you want to live, work and invest.</p>
          <a className="opening-link" href="#collection">Discover our collection <ArrowRight size={16}/></a>
        </div>
        <div className="opening-caption"><span>01 / A PLACE TO BEGIN</span><span>INTERNATIONAL PROPERTY</span></div>
      </section>

      <section className="search-wrap" aria-label="Find a property">
        <form className="property-search" action="/" method="get">
          <div className="search-cell"><label htmlFor="country">COUNTRY</label><select id="country" name="country" defaultValue={params.country || ""}><option value="">All countries</option>{countries.map(country=><option key={country.code} value={country.code}>{country.name}</option>)}</select></div><div className="search-cell"><label htmlFor="location">CITY OR REGION</label><input id="location" name="location" defaultValue={params.location} placeholder="City or state / region"/></div>
          <div className="search-cell"><label htmlFor="transaction">I AM LOOKING TO</label><select id="transaction" name="transaction" defaultValue={params.transaction || ""}><option value="">Buy or rent</option><option value="sale">Buy</option><option value="rent">Rent</option><option value="short_let">Short let</option><option value="lease">Lease</option></select></div>
          <div className="search-cell"><label htmlFor="type">PROPERTY TYPE</label><select id="type" name="type" defaultValue={params.type || ""}><option value="">All properties</option><option value="house">House</option><option value="apartment">Apartment</option><option value="land">Land</option><option value="commercial">Commercial</option></select></div>
          <button className="search-submit" type="submit" aria-label="Search properties"><span>Search properties</span><ArrowUpRight size={17}/></button>
        </form>
      </section>

      <section className="collection section-frame" id="collection">
        <div className="section-intro">
          <div><div className="overline"><span/> THE COLLECTION</div><h2>Places with a<br/><em>sense of place.</em></h2></div>
          <div className="intro-aside"><p>Explore the properties currently available through Aurelia Estates. Every listing shown here is drawn from our live property catalogue.</p><span className="intro-index">01 — 09 / DISCOVER</span></div>
        </div>
        {connectionError ? <div className="listing-state"><h3>We can’t load the property collection right now.</h3><p>Please refresh in a little while.</p></div> :
          properties.length === 0 ? <div className="listing-state"><div className="state-rule"/><h3>No properties match this search yet.</h3><p>Try another location or remove a filter. Newly published listings will appear here when available.</p><Link href="/">Clear search <ArrowUpRight size={14}/></Link></div> :
          <div className="listing-grid">{properties.map((property, index) => {
            const media = [...(property.property_media || [])].sort((a,b) => Number(b.is_cover)-Number(a.is_cover) || a.sort_order-b.sort_order)[0];
            return <article className={index === 0 ? "listing-card listing-feature" : "listing-card"} key={property.id}>
              <Link href={`/properties/${property.slug}`} className="listing-photo">
                {media ? <Image src={imageUrl(media.storage_path)} alt={media.alt_text || property.title} fill sizes="(max-width: 580px) 100vw, (max-width: 850px) 50vw, 33vw" /> : <span className="photo-placeholder">AURELIA</span>}
                <span className="photo-index">{String(index + 1).padStart(2,"0")}</span>
              </Link>
              <div className="listing-meta"><span>{titleCase(property.transaction_type)}</span><span>{titleCase(property.property_type)}</span></div>
              <h3><Link href={`/properties/${property.slug}`}>{property.title}</Link></h3>
              <div className="listing-location"><MapPin size={13}/>{[property.city, property.state_region, property.country_code].filter(Boolean).join(", ")}</div>
              <div className="listing-bottom"><strong>{money(Number(property.price), property.currency_code)}</strong><Link href={`/properties/${property.slug}`} aria-label={`View ${property.title}`}><ArrowUpRight size={18}/></Link></div>
              {(property.bedrooms !== null || property.bathrooms !== null) && <div className="listing-features">{property.bedrooms !== null && <span><BedDouble size={14}/>{property.bedrooms} bedrooms</span>}{property.bathrooms !== null && <span><Bath size={14}/>{property.bathrooms} bathrooms</span>}</div>}
            </article>;
          })}</div>}
      </section>

      <section className="perspective" id="perspective">
        <div className="perspective-image" role="img" aria-label="Quiet architectural interior with natural materials"/>
        <div className="perspective-copy"><div className="overline overline-light"><span/> THE AURELIA PERSPECTIVE</div><h2>A considered approach<br/>to <em>every move.</em></h2><p>Finding a property is personal. Our experience is designed to make the journey clearer — from the first search to the conversation that follows.</p><a href="#contact" className="text-link-light">Start a conversation <ArrowUpRight size={15}/></a></div>
      </section>

      <footer className="site-footer" id="contact">
        <div className="footer-top"><Link href="/" className="wordmark footer-wordmark"><span className="wordmark-symbol">A</span><span className="wordmark-type">AURELIA <i>ESTATES</i></span></Link><p>Considered property.<br/>A world of possibility.</p><a href="mailto:" className="footer-contact" aria-label="Contact Aurelia Estates">Get in touch <ArrowUpRight size={15}/></a></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Aurelia Estates. All rights reserved.</span><span>Brand identity is currently a working name.</span><a href="#top">Back to top ↑</a></div>
      </footer>
    </main>
  );
}
