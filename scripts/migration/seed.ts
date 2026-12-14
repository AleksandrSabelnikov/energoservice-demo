import { getPayload } from 'payload'
import config from '../../src/payload.config'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
const db=await getPayload({config})
if(!(await db.count({collection:'users'})).totalDocs){
  mkdirSync('.local',{recursive:true})
  const password=randomBytes(24).toString('base64url'),email='admin@astra.local'
  writeFileSync('.local/staging-login.json',JSON.stringify({email,password}),{mode:0o600,flag:'wx'})
  await db.create({collection:'users',data:{email,password,role:'admin'}})
}
const materials=JSON.parse(readFileSync('src/data/materials.json','utf8'))
let imported=0
for(const m of materials){
  if((await db.count({collection:'materials',where:{path:{equals:m.path}}})).totalDocs)continue
  await db.create({collection:'materials',data:{...m,_status:'published'}});imported++
}
console.log({imported});await db.destroy()
