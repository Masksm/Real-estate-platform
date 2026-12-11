"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";

type Media={id:string;storage_path:string;alt_text:string|null;is_cover:boolean;sort_order:number};
export default function MediaUploader({propertyId,initialMedia}:{propertyId:string;initialMedia:Media[]}){
 const [media,setMedia]=useState(initialMedia);
 const [files,setFiles]=useState<FileList|null>(null);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const router=useRouter();
 async function upload(){
  if(!files?.length)return;
  if(files.length+media.length>12){setMessage("A listing can have at most 12 images.");return;}
  const accepted=["image/jpeg","image/png","image/webp","image/avif"];
  if(Array.from(files).some(f=>!accepted.includes(f.type)||f.size>10*1024*1024)){setMessage("Use JPG, PNG, WebP or AVIF files up to 10 MB each.");return;}
  setBusy(true);setMessage("");
  try{
   const supabase=createSupabaseBrowserClient();
   const {data:{user}}=await supabase.auth.getUser();
   if(!user)throw new Error("Your session expired. Sign in again.");
   for(let i=0;i<files.length;i++){
    const file=files[i];
    const ext=file.name.split(".").pop()?.toLowerCase()||"jpg";
    const path=`${user.id}/${propertyId}/${crypto.randomUUID()}.${ext}`;
    const {error:uploadError}=await supabase.storage.from("property-media").upload(path,file,{contentType:file.type,upsert:false});
    if(uploadError)throw uploadError;
    const {data:row,error:rowError}=await supabase.from("property_media").insert({
     property_id:propertyId,storage_path:path,alt_text:file.name.slice(0,200),sort_order:media.length+i,is_cover:media.length===0&&i===0
    }).select("id,storage_path,alt_text,is_cover,sort_order").single();
    if(rowError){await supabase.storage.from("property-media").remove([path]);throw rowError;}
    setMedia(old=>[...old,row as Media]);
   }
   setFiles(null);setMessage("Photographs uploaded successfully.");router.refresh();
  }catch(e){setMessage(e instanceof Error?e.message:"An upload failed. Please try again.");}
  finally{setBusy(false);}
 }
 async function remove(item:Media){
  if(!window.confirm("Remove this photograph from the property?"))return;
  setBusy(true);setMessage("");
  try{
   const supabase=createSupabaseBrowserClient();
   const {error}=await supabase.from("property_media").delete().eq("id",item.id);
   if(error)throw error;
   await supabase.storage.from("property-media").remove([item.storage_path]);
   setMedia(old=>old.filter(x=>x.id!==item.id));
   setMessage("Photograph removed.");router.refresh();
  }catch(e){setMessage(e instanceof Error?e.message:"Could not remove the photograph.");}
  finally{setBusy(false);}
 }
 return <div className="media-manager">
  <div className="media-grid">{media.map((item,index)=><article key={item.id}><div className="media-preview"><img src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/property-media/${item.storage_path}`} alt={item.alt_text||"Property photograph"}/>{item.is_cover&&<span>Cover image</span>}</div><div className="media-item-foot"><small>Photograph {index+1}</small><button type="button" disabled={busy} onClick={()=>remove(item)} aria-label="Remove photograph"><Trash2 size={14}/></button></div></article>)}</div>
  <label className="media-file-label"><ImagePlus size={18}/> Add photographs<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={busy||media.length>=12} onChange={e=>setFiles(e.target.files)}/></label>
  {files?.length ? <p className="media-selection">{files.length} image(s) selected</p>:null}
  <button className="management-primary" type="button" onClick={upload} disabled={busy||!files?.length}>{busy?<><LoaderCircle className="spin" size={16}/> Uploading…</>:<>Upload selected images ↗</>}</button>
  {message&&<p className="media-message" role="status">{message}</p>}
  <small>Up to 12 images · 10 MB each · JPEG, PNG, WebP or AVIF. The first image is automatically the cover.</small>
 </div>;
}
