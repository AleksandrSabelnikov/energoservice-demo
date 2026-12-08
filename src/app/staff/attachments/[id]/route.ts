import {getPayload} from 'payload'
import config from '@payload-config'
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;if(!/^\d+$/.test(id))return new Response(null,{status:404})
  const db=await getPayload({config}),{user}=await db.auth({headers:req.headers})
  if(!user||!['admin','operator'].includes(user.role))return new Response(null,{status:403})
  const entry=await db.findByID({collection:'inquiries',id,overrideAccess:false,user,disableErrors:true})
  if(!entry?.attachment)return new Response(null,{status:404})
  return new Response(new Uint8Array(Buffer.from(entry.attachment,'base64')),{headers:{'Content-Type':'application/octet-stream','Content-Disposition':`attachment; filename="specification.pdf"; filename*=UTF-8''${encodeURIComponent(entry.filename||'specification.pdf')}`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
}
