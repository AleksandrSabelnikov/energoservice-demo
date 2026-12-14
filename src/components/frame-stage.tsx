'use client'
import {useEffect,useRef,type ReactNode} from 'react'
/** The page scrolls normally. Native scroll timelines drive the frame where supported. */
export function FrameStage({children}:{children:ReactNode}){
 const stage=useRef<HTMLDivElement>(null)
 useEffect(()=>{
   if(CSS.supports('animation-timeline: scroll(root block)'))return
   const el=stage.current!,motion=matchMedia('(prefers-reduced-motion: reduce)')
   let frame=0
   const paint=()=>{frame=0;const progress=motion.matches?0:Math.min(1,Math.max(0,scrollY/(innerHeight*.32)));el.style.setProperty('--frame-scale',String(1-.045*progress));el.style.setProperty('--frame-radius',`${progress*Math.min(innerWidth*.05,84)}px`)}
   const schedule=()=>{if(!frame)frame=requestAnimationFrame(paint)}
   paint();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);motion.addEventListener('change',schedule)
   return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);motion.removeEventListener('change',schedule)}
 },[])
 return <div ref={stage} className="frameStage">{children}</div>
}
