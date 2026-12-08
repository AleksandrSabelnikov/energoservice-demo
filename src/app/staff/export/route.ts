import {getPayload} from 'payload'
import config from '@payload-config'
export async function GET(req:Request){const db=await getPayload({config}),{user}=await db.auth({headers:req.headers})
 if(!user||!['admin','operator'].includes(user.role))return new Response(null,{status:403})
 const fields=['id','createdAt','kind','organization','contact','email','product','variant','quantity','status'] as const
 const quote=(v:unknown)=>{let s=String(v??'');if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
 const rows=[fields.join(',')];let page=1,more=true
 while(more){const batch=await db.find({collection:'inquiries',user,overrideAccess:false,depth:0,limit:100,page,sort:'id',select:{createdAt:true,kind:true,organization:true,contact:true,email:true,product:true,variant:true,quantity:true,status:true}});for(const d of batch.docs)rows.push(fields.map(f=>quote(d[f])).join(','));more=batch.hasNextPage;page++}
 return new Response('\uFEFF'+rows.join('\r\n'),{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="inquiries.csv"','Cache-Control':'private, no-store'}})}
