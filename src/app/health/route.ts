import {getPayload} from 'payload'
import config from '@payload-config'
export const dynamic='force-dynamic'
export async function GET(){try{const db=await getPayload({config});await db.count({collection:'materials',where:{_status:{equals:'published'}}});return Response.json({status:'ok'})}catch{return Response.json({status:'unavailable'},{status:503})}}
