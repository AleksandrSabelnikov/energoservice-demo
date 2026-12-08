'use server'
import {headers} from 'next/headers'
import {getPayload} from 'payload'
import config from '@payload-config'
import {inquirySchema} from '@/lib/inquiry'
import {createHmac} from 'node:crypto'
import {sql} from '@payloadcms/db-postgres'
export async function submit(_:string,data:FormData):Promise<string>{
  const parsed=inquirySchema.safeParse(Object.fromEntries(data))
  if(!parsed.success)return 'Проверьте поля и согласие на обработку данных.'
  const {website,consent,...form}=parsed.data
  const file=data.get('file');let attachment='',filename=''
  if(file instanceof File&&file.size){
    if(file.size>2*1024*1024||!file.name.toLowerCase().endsWith('.pdf'))return 'Техническое задание: только PDF до 2 МБ.'
    const bytes=Buffer.from(await file.arrayBuffer());if(!bytes.subarray(0,5).equals(Buffer.from('%PDF-')))return 'Формат файла не соответствует PDF.'
    attachment=bytes.toString('base64');filename=file.name.split(/[\\/]/).pop()!.replace(/[^\p{L}\d._ -]/gu,'_').slice(-100)
  }
  try{
    const db=await getPayload({config}),h=await headers()
    // Forwarded client addresses are trusted only behind the configured single proxy.
    const identity=process.env.TRUST_PROXY==='true'?(h.get('x-real-ip')||'direct'):'direct'
    const key=createHmac('sha256',process.env.PAYLOAD_SECRET!).update(identity).digest('hex')
    const result=await db.db.drizzle.execute(sql`INSERT INTO astra_request_limits (key,window_start,n) VALUES (${key},now(),1)
      ON CONFLICT (key) DO UPDATE SET n=CASE WHEN astra_request_limits.window_start<now()-interval '10 minutes' THEN 1 ELSE astra_request_limits.n+1 END,
      window_start=CASE WHEN astra_request_limits.window_start<now()-interval '10 minutes' THEN now() ELSE astra_request_limits.window_start END RETURNING n`)
    if(Number(result.rows[0].n)>10)return 'Слишком много обращений. Повторите через 10 минут.'
    await db.create({collection:'inquiries',data:{...form,quantity:String(form.quantity),consentVersion:'privacy-2026-12',attachment,filename}})
    return 'Обращение сохранено.'
  }catch{return 'Не удалось сохранить обращение. Повторите позже или напишите на info@ens-cs.ru.'}
}
