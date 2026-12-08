'use client'
import {useState,useRef,useEffect} from 'react'
type Sample={title:string,path:string,image:string,description:string,document:string,category:string}
export function Showcase({items}:{items:Sample[]}){const [selected,set]=useState(0),frame=useRef<HTMLImageElement>(null);const active=items[selected]
  useEffect(()=>{let alive=true;let stop:(()=>void)|undefined
    if(frame.current&&frame.current.getBoundingClientRect().top<innerHeight&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)import('gsap').then(({gsap})=>{if(alive&&frame.current){const tween=gsap.fromTo(frame.current,{opacity:.55,y:7},{opacity:1,y:0,duration:.32,clearProps:'transform,opacity'});stop=()=>{tween.kill()}}})
    return()=>{alive=false;stop?.()}
  },[selected])
  if(!active)return null
  return <section className="showcase section" id="equipment"><div className="ruler"><span>02 / Экспозиция оборудования</span><span>Технический атлас</span></div>
    <div className="exhibit"><div className="plate"><span className="coordinate">РИС. {String(selected+1).padStart(2,'0')} / ОБЩИЙ ВИД</span><img ref={frame} loading="lazy" src={active.image} alt={active.title}/><span className="plateScale">┝━━━━┿━━━━┥</span></div>
    <div className="exhibitText"><small>{active.category}</small><h2>{active.title}</h2><p>{active.description}</p><div className="actions"><a href={active.path}>Карточка прибора ↗</a><a href={active.document}>Каталог PDF ↓</a></div>
    <div className="selector" aria-label="Выбор прибора">{items.map((m,i)=><button aria-pressed={i===selected} key={m.path} onClick={()=>set(i)}>{m.title}</button>)}</div></div></div></section>}
