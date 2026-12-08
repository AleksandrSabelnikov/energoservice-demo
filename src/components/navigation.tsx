'use client'
import {useEffect,useRef,useState} from 'react'
import {usePathname} from 'next/navigation'
export function Header({logo,links}:{logo:string,links:readonly (readonly [string,string])[]}){
  const [open,set]=useState(false),[scrolled,scroll]=useState(false);const button=useRef<HTMLButtonElement>(null)
  const path=usePathname(),over=path==='/'&&!scrolled&&!open
  useEffect(()=>{const on=()=>scroll(window.scrollY>48);on();window.addEventListener('scroll',on,{passive:true});return()=>window.removeEventListener('scroll',on)},[])
  return <header className={'mast '+(over?'over ':'')+(open?'expanded':'')} onKeyDown={e=>{if(e.key==='Escape'){set(false);button.current?.focus()}}}>
    <a className="brand" href="/" aria-label="Энергосервис ЦС — главная"><img alt="Энергосервис" src={logo}/></a>
    <nav aria-label="Основное меню">{links.map(([t,h])=><a aria-current={path.startsWith(h)?'page':undefined} href={h} key={h}>{t}</a>)}</nav>
    <div className="tools"><a href="/search" aria-label="Поиск" className="searchIcon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="21" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg></a><a href="/contacts" className="contactlink">Контакты</a><a href="/request" className="pill">Обсудить проект ↗</a><button type="button" className="menuBtn" ref={button} aria-controls="mobile-nav" aria-expanded={open} onClick={()=>set(!open)}>{open?'Закрыть ×':'Меню +'}</button></div>
    {open&&<div id="mobile-nav" className="mobileNav">{[...links,['Документация','/documents'],['Контакты','/contacts'],['Обсудить проект','/request']].map(([t,h],i)=><a key={h} href={h}><small>{String(i+1).padStart(2,'0')}</small>{t} ↗</a>)}</div>}
  </header>
}
