import Link from "next/link";
import SiteHeader from "@/app/components/site-header";

export default function PropertyDisclosurePage(){
 return <main className="customer-home">
  <SiteHeader signedIn={false} avatarUrl={null}/>
  <section className="home-section" style={{maxWidth:920,margin:"0 auto",paddingTop:90,minHeight:"70vh"}}>
   <span className="eyebrow"><span/> IMPORTANT PROPERTY INFORMATION</span>
   <h1 style={{fontFamily:"var(--serif)",fontSize:"clamp(42px,6vw,68px)",fontWeight:400}}>Property listing <em>disclosure.</em></h1>
   <p style={{fontSize:14,lineHeight:2,color:"var(--muted)"}}>Aurelia Estates may display illustrative demonstration properties and imagery to show how the platform works while its real property catalogue is being established.</p>
   <h2 style={{fontFamily:"var(--serif)",fontWeight:400}}>Demonstration listings</h2>
   <p style={{fontSize:13,lineHeight:2,color:"var(--muted)"}}>Some listings, locations, descriptions, prices, specifications and availability details are sample content created for demonstration and interface testing. They are not offers, verified property particulars, confirmed vacancies or representations that a property is currently available for sale, rent, lease or short let.</p>
   <h2 style={{fontFamily:"var(--serif)",fontWeight:400}}>Illustrative images</h2>
   <p style={{fontSize:13,lineHeight:2,color:"var(--muted)"}}>Images displayed with demonstration listings are illustrative architectural or interior imagery. They may not depict the actual property, its exact condition, layout, finishes, views or surroundings. AI-generated images, when offered, are conceptual visuals only and are not photographs of an actual property.</p>
   <h2 style={{fontFamily:"var(--serif)",fontWeight:400}}>Verify before making a decision</h2>
   <p style={{fontSize:13,lineHeight:2,color:"var(--muted)"}}>Always contact an authorised Aurelia Estates agent to confirm the existence of the property, ownership or authority to market, location, price, currency, measurements, condition, photographs and current availability. Do not rely on demonstration content when making financial, legal or relocation decisions.</p>
   <p style={{fontSize:13,lineHeight:2,color:"var(--muted)"}}>Genuine agent- or owner-supplied photographs take priority when provided. Any illustrative or generated image should remain clearly distinguished from verified property photography.</p>
   <Link href="/" className="underlined-link">Return to Aurelia Estates ↗</Link>
  </section>
 </main>;
}
