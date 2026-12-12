import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, BedDouble, Bath, MapPin, Ruler } from "lucide-react";
import FavoriteButton from "@/app/components/favorite-button";
import InquiryForm from "@/app/components/inquiry-form";
import CustomerBottomNav from "@/app/components/customer-bottom-nav";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type Media = { id: string; storage_path: string; external_url: string | null; alt_text: string | null; is_cover: boolean; sort_order: number };
type Property = {
  id: string; title: string; slug: string; description: string | null; property_type: string; transaction_type: string;
  price: number; currency_code: string; city: string; state_region: string; country_code: string;
  bedrooms: number | null; bathrooms: number | null; area_value: number | null; area_unit: string | null;
  address_line: string | null; property_media: Media[];
};
const base = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
function money(value: number, currency: string) {
  try { return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 0 }).format(value); }
  catch { return `${currency} ${Number(value).toLocaleString("en")}`; }
}
function titleCase(value: string) { return value.replaceAll("_", " ").replace(/\\b\\w/g, c => c.toUpperCase()); }

export default async function PropertyPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ inquiry?: string }> }) {
  const { slug } = await params;
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/properties/${slug}`)}`);
  const { data, error } = await supabase.from("properties")
    .select("id,title,slug,description,property_type,transaction_type,price,currency_code,city,state_region,country_code,bedrooms,bathrooms,area_value,area_unit,address_line,property_media(id,storage_path,external_url,alt_text,is_cover,sort_order)")
    .eq("slug", slug).eq("status", "published").maybeSingle();
  if (error || !data) notFound();
  const property = data as unknown as Property;
  const media = [...(property.property_media || [])].sort((a,b) => Number(b.is_cover)-Number(a.is_cover) || a.sort_order-b.sort_order);
  return <main className="detail-page">
    <header className="masthead"><Link href="/account" className="wordmark"><span className="wordmark-symbol">A</span><span className="wordmark-type">AURELIA <i>ESTATES</i></span></Link><Link href="/account" className="masthead-cta"><ArrowLeft size={14}/> Back to home</Link></header>
    <section className="detail-heading"><div className="overline"><span/> {titleCase(property.transaction_type)} · {titleCase(property.property_type)}</div><h1>{property.title}</h1><p><MapPin size={14}/>{[property.city,property.state_region,property.country_code].filter(Boolean).join(", ")}</p></section>
    {media.length > 0 && <section className="detail-gallery">{media.slice(0,5).map((item,index)=><div className={index===0?"detail-cover":"detail-thumb"} key={item.id}><Image src={item.external_url || `${base}/storage/v1/object/public/property-media/${item.storage_path}`} alt={item.alt_text || property.title} fill sizes="(max-width: 700px) 100vw, 66vw"/></div>)}</section>}
    <section className="detail-content"><div className="detail-main"><div className="detail-price">{money(Number(property.price),property.currency_code)}</div><FavoriteButton propertyId={property.id} returnTo={`/properties/${property.slug}`} /><div className="detail-facts">{property.bedrooms !== null && <span><BedDouble size={16}/>{property.bedrooms} bedrooms</span>}{property.bathrooms !== null && <span><Bath size={16}/>{property.bathrooms} bathrooms</span>}{property.area_value !== null && property.area_value !== undefined && <span><Ruler size={16}/>{property.area_value} {property.area_unit || ""}</span>}</div><div className="detail-divider"/><h2>About this property</h2><p className="detail-description">{property.description || "Further details about this property can be requested from our team."}</p></div><aside className="detail-aside"><div className="overline"><span/> PROPERTY ENQUIRY</div><h3>Interested in this property?</h3><p>Send our team a message about this listing. Your enquiry will be saved to your customer account.</p>{query.inquiry === "sent" && <p className="form-alert form-success">Your enquiry has been sent. Thank you for getting in touch.</p>}{query.inquiry === "failed" && <p className="form-alert form-error">We could not send your enquiry. Please try again.</p>}{query.inquiry === "invalid" && <p className="form-alert form-error">Please check your details and message, then try again.</p>}<InquiryForm propertyId={property.id} slug={property.slug}/></aside></section>
    <footer className="site-footer"><div className="footer-bottom"><span>© {new Date().getFullYear()} Aurelia Estates.</span><span>Your property journey, in one place.</span><Link href="/account">Back to your home</Link></div></footer><CustomerBottomNav/>
    <style>{`.detail-page{min-height:100vh;background:var(--paper)}.detail-heading{padding:72px clamp(24px,10vw,150px) 38px}.detail-heading h1{font:normal clamp(40px,5vw,64px)/1.08 var(--serif);margin:17px 0}.detail-heading p{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:12px}.detail-gallery{padding:0 clamp(20px,7vw,105px);display:grid;grid-template-columns:2fr 1fr 1fr;grid-template-rows:220px 220px;gap:10px}.detail-gallery>div{overflow:hidden;background:var(--paper-deep);position:relative}.detail-gallery .detail-cover{grid-row:span 2}.detail-gallery img{width:100%;height:100%;object-fit:cover}.detail-content{display:grid;grid-template-columns:1.5fr .8fr;gap:9vw;padding:65px clamp(24px,10vw,150px) 100px}.detail-price{font:normal 29px var(--serif)}.detail-facts{display:flex;flex-wrap:wrap;gap:25px;margin:25px 0;color:#66695d;font-size:11px}.detail-facts span{display:flex;align-items:center;gap:8px}.detail-divider{height:1px;background:var(--line);margin:30px 0}.detail-main h2{font:normal 29px var(--serif)}.detail-description{white-space:pre-line;color:#696960;font-size:13px;line-height:2}.detail-aside{align-self:start;background:var(--white);padding:30px}.detail-aside h3{font:normal 26px var(--serif);margin:18px 0 9px}.detail-aside p{font-size:12px;line-height:1.8;color:var(--muted)}.favorite-action{display:inline-flex;align-items:center;gap:9px;border:1px solid var(--line);background:transparent;color:var(--ink);padding:11px 15px;margin-top:18px;font-size:11px;cursor:pointer}.inquiry-form{display:grid;gap:9px;margin-top:20px}.inquiry-form label{font-size:10px;color:#66695d}.inquiry-form input,.inquiry-form textarea{width:100%;border:1px solid var(--line);background:var(--paper);padding:12px;color:var(--ink);font:12px var(--sans)}.inquiry-form textarea{resize:vertical}.inquiry-form button{display:flex;justify-content:space-between;align-items:center;background:#626a50;color:white;border:0;padding:15px;font-size:11px;cursor:pointer}.form-alert{padding:12px;font-size:11px;line-height:1.6}.form-success{background:#e5eadf;color:#40543a}.form-error{background:#f2e4df;color:#8b3d2e}.detail-page .site-footer{padding-top:20px}.detail-page .footer-bottom{border:0}@media(max-width:700px){.detail-gallery{grid-template-columns:1fr 1fr;grid-template-rows:260px 150px}.detail-gallery .detail-cover{grid-column:span 2;grid-row:auto}.detail-content{grid-template-columns:1fr;gap:35px;padding-top:40px}.detail-heading{padding-top:50px}}`}</style>
  </main>;
}
