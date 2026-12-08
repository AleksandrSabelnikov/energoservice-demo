'use client'
import {useEffect,useRef,useState} from 'react'
export function Film({poster}:{poster:string}){
 const ref=useRef<HTMLVideoElement>(null),[playing,setPlaying]=useState(false)
 useEffect(()=>{const video=ref.current!,motion=matchMedia('(prefers-reduced-motion: reduce)')
 let visible=true,manualPause=false
 const sync=()=>{if(!visible||document.hidden||motion.matches||manualPause)video.pause();else void video.play().catch(()=>{})}
 const pref=()=>sync(),intent=()=>{manualPause=!video.paused;if(manualPause)video.pause();else void video.play().catch(()=>{})}
 video.addEventListener('film-toggle',intent);const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});observer.observe(video);motion.addEventListener('change',pref);document.addEventListener('visibilitychange',sync)
 return()=>{observer.disconnect();video.removeEventListener('film-toggle',intent);motion.removeEventListener('change',pref);document.removeEventListener('visibilitychange',sync)}
 },[])
 return <><video ref={ref} className="filmBackdrop" muted playsInline loop preload="none" poster={poster} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} aria-label="Энергетическая инфраструктура — кадры из опубликованных материалов компании" src="/video/engineering-hd.mp4"/><button className="filmToggle" onClick={()=>ref.current?.dispatchEvent(new Event('film-toggle'))} aria-label={playing?'Приостановить видеоряд':'Воспроизвести видеоряд'}>{playing?'Ⅱ':'▷'}</button></>
}
