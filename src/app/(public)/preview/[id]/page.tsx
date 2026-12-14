import {headers} from 'next/headers'
import {notFound} from 'next/navigation'
import {getPayload} from 'payload'
import config from '@payload-config'
export const dynamic='force-dynamic'
export const metadata={title:'Предпросмотр черновика',robots:{index:false,follow:false}}
export default async function Preview({params}:{params:Promise<{id:string}>}){const {id}=await params,db=await getPayload({config}),{user}=await db.auth({headers:await headers()})
 if(!user||!['admin','editor'].includes(user.role)||!/^\d+$/.test(id))notFound()
 const m=await db.findByID({collection:'materials',id,user,draft:true,overrideAccess:false,disableErrors:true});if(!m)notFound()
 return <article className="inner section"><small>Предпросмотр редактора · {m._status}</small><h1 className="pageTitle">{m.title}</h1>{m.image&&<img className="leadImage" src={m.image} alt=""/>}<p className="intro">{m.description}</p><div className="prose">{m.body.split('\n').map((p,i)=><p key={i}>{p}</p>)}</div></article>}
