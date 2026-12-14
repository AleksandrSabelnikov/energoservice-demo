import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs/promises'
const base=process.env.SITE_URL||'http://127.0.0.1:3137',root='artifacts/screenshots',stage=process.argv[2]||'3'
const b=await chromium.launch({executablePath:process.env.CHROMIUM})
const pages=JSON.parse(await fs.readFile('src/data/materials.json','utf8')),results=[]
async function shot(width,height,dir,path,name,full=true){
  await fs.mkdir(`${root}/${dir}`,{recursive:true})
  const context=await b.newContext({viewport:{width,height},reducedMotion:'reduce'}),p=await context.newPage()
  try{
    if(dir==='admin'){
      const login=JSON.parse(await fs.readFile('.local/staging-login.json','utf8'))
      await p.request.post(base+'/api/users/login',{data:login})
    }
    const r=await p.goto(base+path,{waitUntil:'networkidle',timeout:45000})
    await p.evaluate(()=>document.fonts.ready)
    if(full){await p.locator('img[loading=lazy]').evaluateAll(els=>els.forEach(e=>e.loading='eager'));await p.evaluate(()=>Promise.all(Array.from(document.images).map(i=>i.decode().catch(()=>{}))))}
    const size=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,h1:document.querySelector('h1')?.textContent,title:document.title,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)}))
    if(name==='equipment')await p.locator('#equipment').screenshot({path:`${root}/${dir}/${name}.jpg`,type:'jpeg',quality:80})
    else await p.screenshot({path:`${root}/${dir}/${name}.jpg`,fullPage:full,type:'jpeg',quality:78})
    let violations
    if(stage==='3'&&['home','products','request','detail'].includes(name)){const axe=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();violations=axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))}
    results.push({width,path,status:r.status(),...size,violations})
  }finally{await context.close()}
}
try{
 if(stage==='1')await shot(1440,900,'gate1','/','home')
 if(stage==='2'){await shot(390,844,'gate2','/','home');await shot(1440,900,'gate2','/products','equipment')}
 if(stage==='3'){
   for(const [path,name] of [['/','home'],['/company/about','company'],['/products','products'],['/products/enip-2','detail'],['/products','equipment'],[pages.find(m=>m.kind==='solution').path,'solution'],['/projects/milodezhskaya','project'],['/documents','documents'],['/news','news'],['/contacts','contacts'],['/request','request']])await shot(1440,900,'desktop',path,name)
   for(const width of [320,375,390,430,768,1024,1920,2560])for(const [path,name] of [['/','home'],['/products','products']])await shot(width,width<500?844:1024,width<=430?'mobile':width<=1024?'tablet':'desktop',path,name+'-'+width,width===390||width===768)
   await shot(1440,900,'admin','/admin','dashboard')
 }
}finally{await b.close();await fs.writeFile(`artifacts/gate-${stage}.json`,JSON.stringify(results,null,2))}
