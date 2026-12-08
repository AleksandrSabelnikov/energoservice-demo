import {notFound} from 'next/navigation'
import {content,indexTitles,short,day,type Material} from '@/lib/content'
import {Home,Rows,labels} from '@/components/editorial'
import {Inquiry} from '@/components/request'
import {Contacts} from '@/components/contacts'
import {searchPaths} from '@/lib/search'
import figures from '@/data/figures.json'
import type {Metadata} from 'next'
type Props={params:Promise<{slug?:string[]}>,searchParams:Promise<Record<string,string|string[]|undefined>>}
export const dynamic='force-dynamic'
const categoryNames=['Измерения','Индикация','Ввод и вывод','Защита','Синхронизация','Сбор данных','Комплексы','Комплектующие']
const categoryIDs=['measurement','indication','io','protection','time','acquisition','systems','accessories']
const categoryFor=(p:string)=>p.startsWith('/products/category/')?categoryNames[categoryIDs.indexOf(p.split('/')[3])]:undefined
export async function generateMetadata({params}:Props):Promise<Metadata>{const path='/'+((await params).slug||[]).join('/'),m=(await content()).find(m=>m.path===path)
 const title=m?.seoTitle||m?.title||categoryFor(path)||indexTitles[path]||(path==='/'?'Энергосервис ЦС — инженерные системы':'Страница не найдена')
 const description=m?short(m).slice(0,175):`${title}. Инженерные решения, оборудование и материалы компании «Энергосервис ЦС».`
 return {title,description,alternates:{canonical:path},openGraph:{title,description,url:path,images:[m?.image||day]}}}
function Filter({q,cat,cats,sort,product}:{q:string,cat:string,cats:string[],sort:string,product:boolean}){return <form className="filters"><label>Поиск<input type="search" name="q" defaultValue={q} placeholder="Название или назначение"/></label>{cats.length>0&&<label>Группа<select name="cat" defaultValue={cat}><option value="">Все группы</option>{cats.map(c=><option key={c}>{c}</option>)}</select></label>}{product&&<label>Порядок<select name="sort" defaultValue={sort}><option value="">По каталогу</option><option value="az">По названию</option></select></label>}<button className="solid">Найти →</button></form>}
export default async function Page({params,searchParams}:Props){const items=await content(),path='/'+((await params).slug||[]).join('/'),paramsQ=await searchParams,get=(k:string)=>typeof paramsQ[k]==='string'?paramsQ[k] as string:''
 if(path==='/')return <Home items={items}/>
 const m=items.find(m=>m.path===path),category=categoryFor(path),title=m?.title||category||indexTitles[path]
 if(!title)notFound()
 const section=path.split('/')[1],root='/'+section,parent=items.find(m=>m.path===root)?.title||indexTitles[root]||'Компания'
 const product=root==='/products',kind=({products:'product',documents:'document',services:'service',solutions:'solution',projects:'project',news:'news'} as Record<string,string>)[section]
 const all=path==='/search'?items:items.filter(i=>i.kind===kind),listing=(path===root&&!!kind)||!!category||path==='/search'
 const cat=category||get('cat'),q=get('q').trim().toLowerCase(),sort=get('sort')
 let filtered=all.filter(i=>(!cat||i.category===cat)&&(!q||[i.title,i.body,i.description,i.category].join(' ').toLowerCase().includes(q)))
 if(path==='/search'&&q){const paths=await searchPaths(q);filtered=paths.flatMap(p=>all.filter(x=>x.path===p))}
 if(sort==='az')filtered=filtered.sort((a,b)=>a.title.localeCompare(b.title,'ru'))
 const chosen=all.filter(i=>[paramsQ.compare].flat().includes(i.path)&&i.kind==='product').slice(0,3)
 const docs=items.filter(x=>x.kind==='document'),figure=figures[path as keyof typeof figures]
 const schema={"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{ "@type":"ListItem",position:1,name:"Главная",item:process.env.SITE_URL},{ "@type":"ListItem",position:2,name:title,item:process.env.SITE_URL+path}]}
 return <article className="inner section"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/><div className="crumb"><a href="/">Главная</a> / {path!==root&&<><a href={root}>{parent}</a> / </>}{title}</div><div className="ruler"><span>Энергосервис ЦС / {m?labels[m.kind]:'Указатель'}</span><span>{m?.dateLabel||'Инженерный атлас'}</span></div>
 <header className="editionHead"><div><small>■ {parent}</small></div><div><h1 className="pageTitle">{title}</h1>{listing&&m&&<p className="intro">{short(m)}</p>}</div></header>
 {product&&<a className="textlink" href="/catalog/1">Полистать каталог производителя · 52 страницы ↗</a>}
 {path==='/request'?<Inquiry products={items.filter(i=>i.kind==='product').map(i=>i.title)} initial={get('product')} kind={get('kind')||'Запрос КП'}/>:
 listing?<>
 {(product||['/documents','/search'].includes(path))&&<Filter q={q} cat={cat} cats={path==='/search'?[]:[...new Set(all.map(x=>x.category||'').filter(Boolean))]} sort={sort} product={product}/>}
 {product?<><div className="catLinks">{categoryNames.map((x,i)=><a key={x} href={'/products/category/'+categoryIDs[i]}>{x}</a>)}</div><form action="/products" className="comparison"><div className="gallery">{filtered.map(i=><div key={i.path}><a href={i.path}>{i.image&&<img loading="lazy" src={i.image} alt={i.title}/>}<small>{i.category}</small><h2>{i.title} ↗</h2></a><label><input type="checkbox" name="compare" value={i.path} defaultChecked={chosen.includes(i)}/> Сравнить</label></div>)}</div><button className="solid">Сравнить выбранные (до 3) →</button></form>{chosen.length>=2&&(new Set(chosen.map(i=>i.category)).size===1?<div className="tableWrap"><table><caption>Сравнение одной группы</caption><thead><tr><th>Параметр</th>{chosen.map(i=><th key={i.path}>{i.title}</th>)}</tr></thead><tbody>{['Назначение',...new Set(chosen.flatMap(i=>i.specifications?.map(x=>x.label)||[]))].map(l=><tr key={l}><th>{l}</th>{chosen.map(i=><td key={i.path}>{l==='Назначение'?short(i):i.specifications?.find(x=>x.label===l)?.value||'Не указано'}</td>)}</tr>)}</tbody></table></div>:<p role="status">Для сравнения выберите изделия одной группы.</p>)}</>:
 <Rows items={filtered}/>}
 {!filtered.length&&<p className="intro">Материалы не найдены. Измените условия поиска.</p>}
 {m&&<details><summary>Полный текст исходного раздела</summary><Body m={m}/></details>}</>:
 m&&<>{path==='/contacts'?<Contacts m={m}/>:m.kind==='product'?<div className="productHero"><div className="plate">{m.image&&<img src={m.image} alt={m.title}/>}</div><div><small>{m.category}</small><h2>Назначение</h2><p>{short(m)}</p><p>Изготовитель: ООО «Инженерный центр «Энергосервис».</p><a className="solid" href={'/request?product='+encodeURIComponent(m.title)}>Запросить КП ↗</a></div></div>:m.image&&<img className="leadImage" src={m.image} alt="" />}
 {m.kind==='product'&&<nav className="subnav"><a href="#spec">Характеристики</a><a href="#description">Каталог</a><a href="#files">Документация</a></nav>}
 {m.specifications?.length? <table id="spec"><caption>Сведения из каталога</caption><tbody>{m.specifications.map(x=><tr key={x.label}><th>{x.label}</th><td>{x.value}</td></tr>)}</tbody></table>:null}
 {figure&&<figure className="catalogPlate"><img loading="lazy" src={figure.image} alt={'Иллюстрация к решению «'+title+'» из исходной презентации'}/><figcaption>Материал производителя · лист {figure.page}. <a href={`${m.document}#page=${figure.page}`}>Открыть в PDF ↗</a></figcaption></figure>}
 <div id="description">{path==='/contacts'?<details><summary>Контактные данные и режим работы</summary><Body m={m}/></details>:<Body m={m}/>}</div>
 {m.kind==='project'&&<Rows items={items.filter(x=>x.kind==='news'&&(m.path.endsWith('tp-55')?x.body.includes('ТП-55'):m.path.endsWith('metro')&&x.title.includes('Ведутся'))).slice(0,2)}/>}
 {m.document&&<section id="files" className="file"><small>Исходный документ / PDF</small><h2>{docs.find(x=>x.document===m.document)?.title||'Документация'}</h2><div className="actions"><a href={m.document+(m.path==='/company/certificates'?'#page=10':'')}>Открыть PDF ↗</a><a href={m.document} download>Скачать оригинал ↓</a></div></section>}
 {section==='company'&&<Rows items={items.filter(x=>x.path.startsWith('/company/')&&x.path!==path)}/>}
 {path==='/support'&&<div className="actions"><a href="/documents">Документы ↗</a><a href="https://enip2.ru/support/">Поддержка производителя ↗</a><a href="/request?kind=Техническая%20поддержка">Обращение ↗</a></div>}
 {path==='/contacts'&&<div className="actions"><a href="mailto:info@ens-cs.ru">Написать ↗</a><a href="tel:+79819039279">Позвонить ↗</a></div>}
 {m.kind==='solution'&&<a className="solid" href="/request?kind=Консультация">Обсудить решение ↗</a>}</>}
 </article>}
function Body({m}:{m:Material}){if(m.kind==='product')return <div className="technical">{m.body.split(/\n\n(?=Страница \d+)/).map((text,i)=><details key={i}><summary>{text.split('\n')[0]} · текст каталога</summary><a className="textlink" href={'/catalog/'+text.match(/^Страница (\d+)/)?.[1]}>Посмотреть исходную верстку и схемы ↗</a><pre>{text.slice(text.indexOf('\n')+1)}</pre></details>)}</div>
 return <div className="prose">{m.body.split(/\n+/).filter(x=>x!==m.title&&x!=='Читать далее').map((x,i)=><p key={i}>{x}</p>)}</div>}
