import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/admin";
import { updateProperty } from "@/app/admin/actions";
import MediaUploader from "@/app/admin/media-uploader";

type Country={code:string;name:string};
type Currency={code:string;name:string;symbol:string};
export default async function EditPropertyPage({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{created?:string;saved?:string}>}){
 const {id}=await params;
 const query=await searchParams;
 const {supabase,profile}=await requireStaff(["agent","admin","super_admin"]);
 const [{data:property},{data:countries},{data:currencies}]=await Promise.all([
  supabase.from("properties").select("*,property_media(id,storage_path,alt_text,is_cover,sort_order)").eq("id",id).maybeSingle(),
  supabase.from("countries").select("code,name").eq("is_active",true).order("name"),
  supabase.from("currencies").select("code,name,symbol").eq("is_active",true).order("code")
 ]);
 if(!property)notFound();
 const media=[...(property.property_media||[])].sort((a,b)=>Number(b.is_cover)-Number(a.is_cover)||a.sort_order-b.sort_order);
 return <main className="management-shell">
  <header className="management-header"><Link href="/" className="wordmark"><span className="wordmark-symbol">A</span><span className="wordmark-type">AURELIA <i>ESTATES</i></span></Link><nav><Link href="/admin">← Admin workspace</Link><Link href="/">Public website</Link></nav></header>
  <section className="management-hero"><div><div className="overline"><span/> LISTING EDITOR</div><h1>Edit <em>property.</em></h1><p>Update property information and manage its photographs.</p></div><span className="management-role">{property.status.replace("_"," ").toUpperCase()}</span></section>
  {(query.created||query.saved)&&<p className="management-notice is-success">{query.created?"Draft created. You can now add photographs below.":"Property details saved successfully."}</p>}
  <section className="management-section"><div className="management-section-title"><div><div className="overline"><span/> PROPERTY DETAILS</div><h2>{property.title}</h2><p>Changes are saved to the live property record. Only published listings appear on the public website.</p></div>{property.status==="published"&&<Link href={`/properties/${property.slug}`} target="_blank" className="management-edit-link">View public page <ExternalLink size={14}/></Link>}</div>
   <form action={updateProperty} className="property-editor"><input type="hidden" name="property_id" value={property.id}/><div className="editor-grid">
    <label className="field-wide">Property title<input name="title" required minLength={5} maxLength={160} defaultValue={property.title}/></label>
    <label className="field-wide">Description<textarea name="description" required minLength={20} rows={6} defaultValue={property.description}/></label>
    <label>Listing type<select name="transaction_type" defaultValue={property.transaction_type}><option value="sale">For sale</option><option value="rent">For rent</option><option value="short_let">Short let</option><option value="lease">For lease</option></select></label>
    <label>Property category<select name="property_type" defaultValue={property.property_type}>{["house","apartment","land","commercial","industrial","mixed_use","other"].map(v=><option key={v} value={v}>{v.replace("_"," ")}</option>)}</select></label>
    <label>Price<input name="price" type="number" min="1" step="0.01" required defaultValue={property.price}/></label>
    <label>Currency<select name="currency_code" defaultValue={property.currency_code}>{(currencies||[] as Currency[]).map((v:Currency)=><option key={v.code} value={v.code}>{v.code} — {v.name}</option>)}</select></label>
    <label>Country<select name="country_code" defaultValue={property.country_code}>{(countries||[] as Country[]).map((v:Country)=><option key={v.code} value={v.code}>{v.name}</option>)}</select></label>
    <label>State / region<input name="state_region" required defaultValue={property.state_region}/></label>
    <label>City<input name="city" required defaultValue={property.city}/></label>
    <label className="field-wide">Street address<input name="address_line" defaultValue={property.address_line||""}/></label>
    <label>Bedrooms<input name="bedrooms" type="number" min="0" defaultValue={property.bedrooms??""}/></label>
    <label>Bathrooms<input name="bathrooms" type="number" min="0" step="0.5" defaultValue={property.bathrooms??""}/></label>
    <label>Parking spaces<input name="parking_spaces" type="number" min="0" defaultValue={property.parking_spaces??""}/></label>
    <label>Area<input name="area_value" type="number" min="0" step="0.01" defaultValue={property.area_value??""}/></label>
    <label>Area unit<select name="area_unit" defaultValue={property.area_unit||""}><option value="">Not specified</option><option value="sqm">Square metres</option><option value="sqft">Square feet</option><option value="acres">Acres</option><option value="hectares">Hectares</option></select></label>
   </div><button className="management-primary" type="submit">Save property details ↗</button></form>
  </section>
  <section className="management-section"><div className="management-section-title"><div><div className="overline"><span/> PROPERTY PHOTOGRAPHS</div><h2>Image gallery</h2><p>Upload the actual photographs for this listing. These are the images shown on the public property cards and detail page.</p></div><span className="management-count">{media.length} / 12 images</span></div><MediaUploader propertyId={property.id} initialMedia={media}/></section>
  <footer className="management-footer"><Link href="/admin"><ArrowLeft size={13}/> Back to admin workspace</Link> · Aurelia Estates</footer>
 </main>;
}
