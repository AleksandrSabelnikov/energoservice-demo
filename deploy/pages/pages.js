// Standalone interactions for the read-only GitHub Pages edition (no Next server).
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)]
const route=document.body.dataset.route,root=new URL(document.body.dataset.root,location.href)
const href=path=>new URL(path.replace(/^\//,''),root).href
const nav=$('.filmNav'),panel=$('#sections-panel'),toggle=$('.sectionToggle')
function menu(open){panel.hidden=!open;toggle.textContent=open?'Закрыть ×':'Разделы +';$$('[aria-controls="sections-panel"]').forEach(b=>b.setAttribute('aria-expanded',String(open)))}
function scroll(){const compact=route!=='/'||scrollY>64;nav.classList.toggle('compact',compact);nav.classList.toggle('atTop',!compact);const mark=$('.dockMark');mark.tabIndex=compact?0:-1;mark.setAttribute('aria-hidden',String(!compact))}
scroll();addEventListener('scroll',scroll,{passive:true})
toggle.onclick=()=>menu(panel.hidden)
$$('.navLine nav button').forEach(b=>{b.onclick=()=>menu(true);b.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches)menu(true)}})
$('.navDock').onmouseleave=()=>menu(false)
document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))menu(false)})
nav.onfocusout=e=>{if(!nav.contains(e.relatedTarget))menu(false)}
nav.onkeydown=e=>{if(e.key==='Escape'){menu(false);(toggle.offsetWidth?toggle:$('.navLine nav button')).focus()}}
const v=$('.filmBackdrop')
if(v){
 let visible=true,paused=false
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),sync=()=>{if(document.hidden||!visible||paused||motion.matches)v.pause();else v.play().catch(()=>{})}
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(v)
 motion.onchange=sync;document.addEventListener('visibilitychange',sync)
 v.parentElement.onclick=()=>{paused=!v.paused;if(paused)v.pause();else v.play().catch(()=>{})}
 for(const event of ['play','pause'])v.addEventListener(event,()=>v.parentElement.setAttribute('aria-label',v.paused?'Воспроизвести фоновое видео':'Приостановить фоновое видео'))
}
async function listings(){
 const filter=$('.filters'),gallery=$('.gallery'),ex=$('#equipment')
 if(!filter&&!ex)return
 const items=await (await fetch(href('/assets/content.json'))).json(),q=new URLSearchParams(location.search)
 const norm=s=>(s||'').trim().toLocaleLowerCase('ru'),term=norm(q.get('q')),cat=q.get('cat')||'',sort=q.get('sort')
 if(filter){for(const k of ['q','cat','sort'])if(filter.elements[k]&&q.has(k))filter.elements[k].value=q.get(k)}
 const byPath=new Map(items.map(m=>[m.path,m]))
 function match(m){return m&&(!term||norm([m.title,m.category,m.description,m.body].join(' ')).includes(term))&&(!cat||cat===m.category)}
 const decodePath=a=>'/'+new URL(a.href).pathname.slice(root.pathname.length).replace(/\/$/,'')
 const list=gallery||$('.rows')
 if(list){
   const nodes=[...list.children],hits=[]
   for(const node of nodes){const a=node.matches('a')?node:$('a',node),m=byPath.get(decodePath(a));if(!match(m))node.remove();else hits.push([node,m])}
   if(sort==='az')hits.sort((a,b)=>a[1].title.localeCompare(b[1].title,'ru')).forEach(([n])=>list.append(n))
   if(!hits.length){const p=document.createElement('p');p.className='intro';p.textContent='Материалы не найдены. Измените условия поиска.';list.after(p)}
 }
 if(ex){
  if(term||cat||q.has('compare'))ex.hidden=true
  const buttons=$$('.selector button',ex)
  buttons.forEach(b=>b.onclick=()=>{const m=items.find(m=>m.kind==='product'&&m.title===b.textContent);if(!m)return
   buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)))
   const img=$('.plate img',ex);img.src=href(m.image);img.alt=m.title
   $('.exhibitText h2',ex).textContent=m.title;$('.exhibitText small',ex).textContent=m.category;$('.exhibitText p',ex).textContent=m.description
   const [card,doc]=$$('.actions a',ex);card.href=href(m.path)+'/';doc.href=href(m.document)
  })
 }
 if(gallery&&q.has('compare')){
   const selected=[...new Set(q.getAll('compare'))].map(p=>byPath.get(p)).filter(m=>m?.kind==='product').slice(0,3)
   $$('.comparison input').forEach(i=>i.checked=selected.some(m=>m.path===i.value))
   const wrap=document.createElement('div');wrap.className='tableWrap';$('.comparison').after(wrap)
   if(selected.length<2||new Set(selected.map(m=>m.category)).size!==1){wrap.textContent='Выберите два или три изделия одной группы.';return}
   const table=document.createElement('table');wrap.append(table);table.createCaption().textContent='Сравнение одной группы'
   function row(values){const r=table.insertRow();values.forEach(v=>r.insertCell().textContent=v)}
   row(['Параметр',...selected.map(m=>m.title)]);row(['Назначение',...selected.map(m=>m.description||m.title)])
   for(const label of new Set(selected.flatMap(m=>(m.specifications||[]).map(s=>s.label))))row([label,...selected.map(m=>(m.specifications||[]).find(s=>s.label===label)?.value||'Не указано')])
 }
}
listings().catch(()=>{const p=document.createElement('p');p.setAttribute('role','status');p.textContent='Не удалось загрузить индекс. Обновите страницу.';$('.filters')?.after(p)})
