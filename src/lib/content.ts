import {cache} from 'react'
import {getPayload} from 'payload'
import config from '@payload-config'
export type Material={path:string;title:string;kind:string;body:string;description?:string|null;category?:string|null;image?:string|null;document?:string|null;dateLabel?:string|null;seoTitle?:string|null;specifications?:{label:string;value:string}[]|null}
export const content=cache(async():Promise<Material[]>=>{
  const db=await getPayload({config})
  const {docs}=await db.find({collection:'materials',where:{_status:{equals:'published'}},limit:0,pagination:false,depth:1,overrideAccess:false,sort:'id'})
  return docs.map(doc=>({...doc,image:doc.photo&&typeof doc.photo==='object'?doc.photo.url||doc.image:doc.image,document:doc.revisionFile&&typeof doc.revisionFile==='object'?doc.revisionFile.url||doc.document:doc.document})) as unknown as Material[]
})
export const logo='/media/81021b7104127565f87d.png.webp',hero='/media/5ba63ddc30c4dbbcaa33.jpg.webp',day='/media/47415955eab917aa4dfc.jpg.webp',distribution='/media/5778072860286f18c585.jpg.webp'
export const nav=[['Компания','/company'],['Оборудование','/products'],['Решения','/solutions'],['Проекты','/projects'],['Поддержка','/support']] as const
export const menu=cache(async()=>{const db=await getPayload({config}),global=await db.findGlobal({slug:'navigation',depth:0});return global.links?.length?global.links.map(l=>[l.title,l.href] as const):nav})
export const indexTitles:Record<string,string>={'/products':'Каталог оборудования','/projects':'Реализованные проекты','/documents':'Техническая документация','/news':'Новости','/search':'Поиск по сайту','/request':'Обсудить проект'}
export function short(m:Material){return m.description||m.body.split('\n').find(x=>x.length>40)||m.title}
