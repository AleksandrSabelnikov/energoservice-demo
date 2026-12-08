'use client'
import {useEffect,useRef,useState} from 'react'
import {usePathname} from 'next/navigation'
const children:Record<string,string[][]>={
 '/company':[['Компетенции','/company/competencies'],['Партнёрство','/company/partners'],['Контакты','/contacts']],
 '/products':[['Измерения','/products/category/measurement'],['Сбор данных','/products/category/acquisition'],['Каталог PDF и документы','/documents']],
 '/solutions':[['Цифровая подстанция','/solutions/s04'],['Услуги','/services']],
 '/projects':[['ТП-55','/projects/tp-55'],['Метрополитен','/projects/metro'],['Новости','/news']],
 '/support':[['Документация','/documents'],['Обращение','/request']]
}
export function Header({logo,links}:{logo:string,links:readonly (readonly [string,string])[]}){
 const [open,setOpen]=useState(false),[active,setActive]=useState(''),[scrolled,setScrolled]=useState(false)
 const host=useRef<HTMLElement>(null),toggle=useRef<HTMLButtonElement>(null)
 const path=usePathname(), floating=path==='/'&&!scrolled
 useEffect(()=>{const on=()=>setScrolled(window.scrollY>64),outside=(e:PointerEvent)=>{if(!host.current?.contains(e.target as Node))setOpen(false)};on();window.addEventListener('scroll',on,{passive:true});document.addEventListener('pointerdown',outside);return()=>{window.removeEventListener('scroll',on);document.removeEventListener('pointerdown',outside)}},[])
 return <header ref={host} className={'filmNav '+(floating?'atTop':'compact')} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);(host.current?.querySelector<HTMLButtonElement>('[data-active="true"]')||toggle.current)?.focus()}}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
 <a href="/" className="filmBrand" aria-label="Энергосервис ЦС — главная"><img src={logo} alt="Энергосервис"/></a>
 <div className="navDock" onMouseLeave={()=>setOpen(false)}><div className="navLine"><a href="/" className="dockMark" aria-label="На главную" aria-hidden={floating} tabIndex={floating?-1:0}><span><img src={logo} alt=""/></span></a>
 <nav aria-label="Основное меню">{links.map(([text,url])=><button key={url} data-active={active===url} aria-expanded={open} aria-controls="sections-panel" onMouseEnter={()=>{if(matchMedia('(hover:hover)').matches){setActive(url);setOpen(true)}}} onClick={()=>{setActive(url);setOpen(true)}}>{text}</button>)}</nav>
 <button className="sectionToggle" ref={toggle} aria-expanded={open} aria-controls="sections-panel" onClick={()=>setOpen(!open)}>{open?'Закрыть ×':'Разделы +'}</button></div>
 <div id="sections-panel" className="sectionPanel" hidden={!open}><div className="navColumns">{links.map(([text,url])=><div key={url} onMouseEnter={()=>setActive(url)} className={active===url?'current':''}><a href={url}>{text}</a>{children[url]?.map(([t,h])=><a href={h} key={h}>{t}</a>)}</div>)}</div><div className="navActions"><a href="/request">Обсудить проект →</a><a href="/search">Поиск по сайту →</a></div></div></div></header>
}
