import {chromium} from 'playwright'
import fs from 'node:fs/promises'

const base=process.env.SITE_URL||'http://127.0.0.1:3137'
const out='artifacts/style-audit'
const content=JSON.parse(await fs.readFile('src/data/materials.json','utf8'))
const paths=[...new Set(['/',...content.map(m=>m.path),'/products','/documents','/projects','/news','/search','/request','/catalog/1','/products/category/measurement','/missing-style-audit'])]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const results=[]
await fs.mkdir(out,{recursive:true})
try{
 await Promise.all([390,1440].map(async width=>{
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'})
  const page=await context.newPage()
  for(const path of paths){
   const response=await page.goto(base+path,{waitUntil:'domcontentloaded'})
   await page.locator('main h1').first().waitFor({state:'visible'})
   await page.evaluate(()=>document.fonts.ready)
   const facts=await page.evaluate(()=>({
    overflow:document.documentElement.scrollWidth>innerWidth,
    family:getComputedStyle(document.body).fontFamily,
    background:getComputedStyle(document.body).backgroundColor,
    headingFont:document.querySelector('h1')&&getComputedStyle(document.querySelector('h1')).fontFamily
   }))
   results.push({path,width,status:response.status(),...facts})
   if(['/','/products','/contacts','/documents','/request','/products/enip-2'].includes(path)){
    await page.screenshot({path:`${out}/${path.slice(1).replaceAll('/','-')||'home'}-${width}.jpg`,type:'jpeg',quality:80})
   }
  }
  await context.close()
 }))
}finally{await browser.close();await fs.writeFile(`${out}/results.json`,JSON.stringify(results,null,2))}
const failures=results.filter(x=>x.overflow||!x.family.includes('Manrope')||x.background!=='rgb(255, 255, 255)'||x.status!==(x.path==='/missing-style-audit'?404:200))
console.log(`${results.length} views checked; ${failures.length} differences`,failures)
if(failures.length)process.exitCode=1
