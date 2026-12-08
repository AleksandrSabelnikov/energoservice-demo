import {notFound} from 'next/navigation'
import plates from '@/data/plates.json'
import assets from '@/data/assets.json'
const original=Object.entries(assets).find(([key])=>key.includes('catalog'))![1].url
export async function generateMetadata({params}:{params:Promise<{number:string}>}){const {number}=await params;return {title:`Каталог производителя · страница ${number}`,alternates:{canonical:`/catalog/${number}`}}}
export default async function CatalogPage({params}:{params:Promise<{number:string}>}){const {number}=await params,p=plates.find(x=>String(x.page)===number);if(!p)notFound()
 return <article className="inner section"><div className="crumb"><a href="/products">Оборудование</a> / Каталог производителя</div><div className="ruler"><span>Каталог оборудования</span><span>{p.page} / {plates.length}</span></div><h1 className="pageTitle">Лист {String(p.page).padStart(2,'0')}</h1><nav className="actions">{p.page>1&&<a href={'/catalog/'+(p.page-1)}>← Назад</a>}{p.page<plates.length&&<a href={'/catalog/'+(p.page+1)}>Следующий лист →</a>}<a href={`${original}#page=${p.page}`}>Оригинал PDF ↗</a></nav><figure className="catalogPlate"><img src={p.image} alt={`Оригинальные таблицы и схемы — лист ${p.page}. Текст приведён ниже.`}/></figure><details><summary>Текст листа</summary><pre>{p.text}</pre></details></article>}
