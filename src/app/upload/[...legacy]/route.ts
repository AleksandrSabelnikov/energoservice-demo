import {NextResponse} from 'next/server'
import assets from '@/data/assets.json'
export async function GET(req:Request,{params}:{params:Promise<{legacy:string[]}>}){
  const {legacy}=await params
  let key='/upload/'+legacy.join('/')
  try{key=decodeURIComponent(key)}catch{return new Response(null,{status:404})}
  const asset=Object.hasOwn(assets,key)?assets[key as keyof typeof assets]:null
  return asset?NextResponse.redirect(new URL(asset.url,process.env.SITE_URL),308):new Response(null,{status:404})
}
