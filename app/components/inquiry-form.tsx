import { submitInquiry } from "@/app/auth-actions";

export default function InquiryForm({ propertyId, slug, name, email }: { propertyId: string; slug: string; name?: string; email?: string }) {
  return <form action={submitInquiry} className="inquiry-form">
    <input type="hidden" name="property_id" value={propertyId}/><input type="hidden" name="slug" value={slug}/>
    <label htmlFor="inquiry-name">Your name</label><input id="inquiry-name" name="name" defaultValue={name || ""} minLength={2} required/>
    <label htmlFor="inquiry-email">Email address</label><input id="inquiry-email" name="email" type="email" defaultValue={email || ""} required/>
    <label htmlFor="inquiry-phone">Phone (optional)</label><input id="inquiry-phone" name="phone" type="tel"/>
    <label htmlFor="inquiry-message">How can we help?</label><textarea id="inquiry-message" name="message" rows={5} minLength={10} maxLength={5000} placeholder="I would like to know more about this property..." required/>
    <button type="submit">Send property enquiry <span>↗</span></button>
  </form>;
}
