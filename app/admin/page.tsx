import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Building2, ImagePlus, MessageSquare, Plus, ShieldCheck, WandSparkles, Upload, ClipboardList } from "lucide-react";
import { requireStaff } from "@/lib/admin";
import { createProperty, updateInquiry, updatePropertyStatus } from "@/app/admin/actions";
import AdminSupportInbox from "./support-inbox";

type Country = { code: string; name: string };
type Currency = { code: string; name: string; symbol: string };
type Property = { id:string; title:string; slug:string; status:string; price:number; currency_code:string; city:string; country_code:string; created_at:string; property_media:{storage_path:string;external_url:string|null;is_cover:boolean;sort_order:number}[] };
type Inquiry = { id:string; name:string; email:string; phone:string|null; message:string; status:string; created_at:string; assigned_to:string|null; properties:{title:string;slug:string}|null };

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const mediaUrl = (path:string) => `${supabaseUrl}/storage/v1/object/public/property-media/${path}`;
const money = (price:number, code:string) => { try { return new Intl.NumberFormat("en",{style:"currency",currency:code,maximumFractionDigits:0}).format(price); } catch { return `${code} ${price.toLocaleString()}`; } };

export default async function AdminPage({searchParams}:{searchParams:Promise<{property?:string;inquiry?:string}>}) {
  const params = await searchParams;
  const {supabase,profile} = await requireStaff(["agent","admin","super_admin"]);
  const [{data:properties},{data:inquiries},{data:countries},{data:currencies},{count:propertyCount},{count:inquiryCount}] = await Promise.all([
    supabase.from("properties").select("id,title,slug,status,price,currency_code,city,country_code,created_at,property_media(storage_path,external_url,is_cover,sort_order)").order("created_at",{ascending:false}).limit(50),
    supabase.from("inquiries").select("id,name,email,phone,message,status,created_at,assigned_to,properties(title,slug)").order("created_at",{ascending:false}).limit(50),
    supabase.from("countries").select("code,name").eq("is_active",true).order("name"),
    supabase.from("currencies").select("code,name,symbol").eq("is_active",true).order("code"),
    supabase.from("properties").select("id",{count:"exact",head:true}),
    supabase.from("inquiries").select("id",{count:"exact",head:true})
  ]);
  const propertyRows = (properties || []) as unknown as Property[];
  const inquiryRows = (inquiries || []) as unknown as Inquiry[];
  const [{data:supportMessages},{data:supportCustomers}] = await Promise.all([
    supabase.from("support_messages").select("id,customer_id,sender_id,sender_role,message,created_at").order("created_at",{ascending:true}).limit(300),
    supabase.from("profiles").select("id,full_name").eq("role","customer").eq("assigned_admin_id",profile.id)
  ]);
  return <main className="management-shell">
    <header className="management-header"><Link href="/" className="wordmark"><span className="wordmark-symbol">A</span><span className="wordmark-type">AURELIA <i>ESTATES</i></span></Link><nav><Link href="/">Public website</Link><Link href="/account">My account</Link>{profile.role==="super_admin" && <Link href="/super-admin" className="management-super-link"><ShieldCheck size={14}/> Super admin</Link>}</nav></header>
    <section className="management-hero"><div><div className="overline"><span/> PROPERTY OPERATIONS</div><h1>Property <em>studio.</em></h1><p>Your workspace for listings, genuine property photographs, customer conversations and enquiries.</p></div><span className="management-role"><ShieldCheck size={15}/> {profile.role.replace("_"," ").toUpperCase()}</span></section>
    <section className="management-stats"><div><Building2/><strong>{propertyCount || 0}</strong><span>Property records</span></div><div><MessageSquare/><strong>{inquiryCount || 0}</strong><span>Enquiries</span></div><div><ImagePlus/><strong>{propertyRows.reduce((n,p)=>n+(p.property_media?.length||0),0)}</strong><span>Images in recent listings</span></div></section>
    <section className="agent-action-grid" aria-label="Workspace actions"><a className="agent-action-card agent-action-featured" href="#new-property"><span className="agent-action-icon"><Plus/></span><span className="agent-action-copy"><strong>Add a property</strong><small>Create a listing, then upload your own property photographs.</small></span><ArrowUpRight/></a><a className="agent-action-card" href="#property-catalogue"><span className="agent-action-icon"><Building2/></span><span className="agent-action-copy"><strong>Manage listings</strong><small>Edit details, photographs and status.</small></span><ArrowUpRight/></a><a className="agent-action-card" href="#support-conversations"><span className="agent-action-icon"><MessageSquare/></span><span className="agent-action-copy"><strong>Customer support</strong><small>Reply to assigned customer conversations.</small></span><ArrowUpRight/></a><a className="agent-action-card" href="#property-enquiries"><span className="agent-action-icon"><ClipboardList/></span><span className="agent-action-copy"><strong>Property enquiries</strong><small>Follow up on customer requests.</small></span><ArrowUpRight/></a><a className="agent-action-card agent-action-ai" href="#ai-property-images"><span className="agent-action-icon"><WandSparkles/></span><span className="agent-action-copy"><strong>AI property images</strong><small>Optional illustrative imagery only.</small></span><ArrowUpRight/></a></section>
    {params.property && <p className={`management-notice ${params.property.includes("failed")||params.property==="invalid"?"is-error":"is-success"}`}>{({created:"Property saved as a draft. Its photographs are now attached and can be published when ready.",updated:"Property status updated.",images_failed:"The draft was saved, but one or more images could not be uploaded. Edit the listing or retry the upload.",failed:"We could not save the property. Check the required fields and try again.",invalid:"Check the listing details and image formats (JPG, PNG, WebP or AVIF; up to 10 MB each).",update_failed:"The property status could not be changed."} as Record<string,string>)[params.property] || "Property action completed."}</p>}
    {params.inquiry && <p className="management-notice is-success">Enquiry update: {params.inquiry.replaceAll("_"," ")}.</p>}
    <section className="management-section" id="new-property"><div className="management-section-title"><div><div className="overline"><span/> CREATE A LISTING</div><h2>Add a property</h2><p>Enter the property details first. After saving, upload genuine photographs supplied by the agent or owner; these take priority over AI imagery.</p></div></div>
      <form action={createProperty} className="property-editor" encType="multipart/form-data">
        <div className="editor-grid">
          <label className="field-wide">Property title<input name="title" required minLength={5} maxLength={160} placeholder="e.g. Four-bedroom family residence"/></label>
          <label className="field-wide">Description<textarea name="description" required minLength={20} rows={5} placeholder="Describe the actual property, its condition and notable features."/></label>
          <label>Listing type<select name="transaction_type" required defaultValue="sale"><option value="sale">For sale</option><option value="rent">For rent</option><option value="short_let">Short let</option><option value="lease">For lease</option></select></label>
          <label>Property category<select name="property_type" required defaultValue="house">{["house","apartment","land","commercial","industrial","mixed_use","other"].map(v=><option key={v} value={v}>{v.replace("_"," ").replace(/^./,s=>s.toUpperCase())}</option>)}</select></label>
          <label>Price<input name="price" type="number" min="1" step="0.01" required placeholder="Actual asking price"/></label>
          <label>Currency<select name="currency_code" required defaultValue="NGN">{(currencies||[] as Currency[]).map((c:Currency)=><option key={c.code} value={c.code}>{c.code} — {c.name} ({c.symbol})</option>)}</select></label>
          <label>Country<select name="country_code" required defaultValue="NG">{(countries||[] as Country[]).map((c:Country)=><option key={c.code} value={c.code}>{c.name}</option>)}</select></label>
          <label>State / region<input name="state_region" required placeholder="State, province or region"/></label>
          <label>City<input name="city" required placeholder="City or town"/></label>
          <label className="field-wide">Street address (optional)<input name="address_line" maxLength={240} placeholder="Street address"/></label>
          <label>Bedrooms<input name="bedrooms" type="number" min="0" max="100"/></label>
          <label>Bathrooms<input name="bathrooms" type="number" min="0" max="100" step="0.5"/></label>
          <label>Parking spaces<input name="parking_spaces" type="number" min="0" max="100"/></label>
          <label>Floor / land area<input name="area_value" type="number" min="0" step="0.01"/></label>
          <label>Area unit<select name="area_unit"><option value="">Not specified</option><option value="sqm">Square metres</option><option value="sqft">Square feet</option><option value="acres">Acres</option><option value="hectares">Hectares</option></select></label>
          <div className="field-wide upload-next-step"><strong><Upload size={16}/> Upload actual property photographs first.</strong><small>After saving, upload up to 12 genuine property images (JPG, PNG, WebP or AVIF; up to 10 MB each) in the secure listing editor. AI images are optional and must not be presented as actual property photos.</small></div>
        </div>
        <button className="management-primary" type="submit"><Plus size={16}/> Save property draft <ArrowUpRight size={16}/></button>
      </form>
    </section>
    <section className="management-section" id="property-catalogue"><div className="management-section-title"><div><div className="overline"><span/> PROPERTY CATALOGUE</div><h2>Manage listings</h2></div><span className="management-count">{propertyRows.length} recent records</span></div>
      <div className="management-table">{propertyRows.length ? propertyRows.map(p=>{const media=[...(p.property_media||[])].sort((a,b)=>Number(b.is_cover)-Number(a.is_cover)||a.sort_order-b.sort_order)[0];return <article className="management-property-row" key={p.id}><div className="management-thumb">{media?<Image src={media.external_url || mediaUrl(media.storage_path)} alt="" fill sizes="100px"/>:<ImagePlaceholder/>}</div><div className="management-property-copy"><span>{p.city}, {p.country_code} · {p.status.replace("_"," ")}</span><h3>{p.title}</h3><strong>{money(Number(p.price),p.currency_code)}</strong><Link href={`/admin/properties/${p.id}`} className="management-edit-link">Edit details & photographs ↗</Link></div><form action={updatePropertyStatus} className="status-form"><input type="hidden" name="property_id" value={p.id}/><select name="status" defaultValue={p.status}><option value="draft">Draft</option><option value="pending_review">Pending review</option><option value="published">Published</option><option value="rejected">Rejected</option><option value="archived">Archived</option></select><button type="submit">Save</button>{p.status==="published"&&<Link href={`/properties/${p.slug}`} target="_blank">View ↗</Link>}</form></article>}) : <div className="management-empty">No property records have been added yet. Create the first real listing above.</div>}</div>
    </section>
    <section className="management-section" id="support-conversations"><div className="management-section-title"><div><div className="overline"><span/> CUSTOMER CARE</div><h2>Support conversations</h2><p>Reply to customer questions about properties, payments and next steps.</p></div></div><AdminSupportInbox messages={supportMessages||[]} customers={supportCustomers||[]}/></section>
    <section className="management-section" id="property-enquiries"><div className="management-section-title"><div><div className="overline"><span/> CUSTOMER CONTACT</div><h2>Property enquiries</h2><p>Administrators only see enquiries assigned to them. Super administrators can see every enquiry.</p></div></div>
      <div className="management-table">{inquiryRows.length ? inquiryRows.map(item=><article className="management-inquiry-row" key={item.id}><div><span>{new Date(item.created_at).toLocaleString("en",{dateStyle:"medium",timeStyle:"short"})} · {item.status}</span><h3>{item.properties?.title || "Property enquiry"}</h3><strong>{item.name}</strong><p>{item.email}{item.phone? ` · ${item.phone}`:""}</p><p className="inquiry-message">{item.message}</p></div><form action={updateInquiry} className="status-form"><input type="hidden" name="inquiry_id" value={item.id}/><select name="status" defaultValue={item.status}><option value="new">New</option><option value="contacted">Contacted</option><option value="in_progress">In progress</option><option value="closed">Closed</option></select><button type="submit">Update</button></form></article>) : <div className="management-empty">No enquiries are assigned to this account yet.</div>}</div>
    </section>
    <section className="management-section ai-property-placeholder" id="ai-property-images"><div className="management-section-title"><div><div className="overline"><span/> OPTIONAL IMAGE ASSISTANCE</div><h2>AI property image studio</h2><p>AI visuals can support concept or staging work only; they do not replace photographs of the actual property.</p><p><strong>Image priority:</strong> upload genuine photographs supplied by the owner or agent first. AI-generated visuals are optional concept images only and must never be represented as photographs of the actual property. AI generation will be enabled after a secure server-side image API key is configured.</p></div></div></section>
    <footer className="management-footer">Aurelia Estates · Secure property operations</footer>
  </main>;
}

function ImagePlaceholder(){return <div className="management-image-placeholder"><ImagePlus size={22}/></div>}
