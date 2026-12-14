const { chromium } = require('playwright')
const fs = require('node:fs/promises')
const root = 'artifacts/screenshots/reference'
const endpoints = {
  home: 'https://t1energy.com/', pixlpin: 'https://pixlpin.com/d/t1-energy',
  mouthwash: 'https://mouthwash.studio/project/t1-energy/',
  technology: 'https://t1energy.com/technology/', storage: 'https://t1energy.com/storage/',
  manufacturing: 'https://t1energy.com/manufacturing/', company: 'https://t1energy.com/company/',
  solutions: 'https://t1energy.com/solutions/', articles: 'https://t1energy.com/articles/',
  dallas: 'https://t1energy.com/factory/g1-dallas/', austin: 'https://t1energy.com/factory/g2-austin/',
  careers: 'https://t1energy.com/careers/', p4tf: 'https://t1energy.com/p4tf/',
}
;(async () => {
  await fs.mkdir(root, { recursive: true })
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined })
  const jobs = [...Object.entries(endpoints).map(([name,url])=>[name,url,1440,1000]),
    ...[[1920,1080],[768,1024],[390,844]].map(([w,h])=>['home',endpoints.home,w,h])]
  const data = {}
  async function run([name,url,width,height]) {
    const key = `${name}-${width}`
    const page = await browser.newPage({ viewport: { width,height } })
    try {
      let response
      for(let attempt=0;attempt<3;attempt++) {
        try { response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});break }
        catch(e){if(attempt===2)throw e}
      }
      await page.evaluate(() => Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2000))]))
      const measure = () => {
        const info = e => {
          const r=e.getBoundingClientRect(), s=getComputedStyle(e)
          return { tag:e.tagName,text:e.matches('h1,h2,h3')?e.textContent.trim().slice(0,120):null,
            x:Math.round(r.x), y:Math.round(r.y), width:Math.round(r.width), height:Math.round(r.height),
            font:s.fontFamily,size:s.fontSize, weight:s.fontWeight,leading:s.lineHeight, tracking:s.letterSpacing,
            position:s.position, background:s.backgroundColor, color:s.color, columns:s.gridTemplateColumns,
            padding:s.padding, transition:s.transition, opacity:s.opacity }
        }
        return { headers:[...document.querySelectorAll('header,nav')].slice(0,7).map(info),
          mains:[...document.querySelectorAll('main,main section, main > div')].slice(0,35).map(info),
          headings:[...document.querySelectorAll('h1,h2,h3')].slice(0,35).map(info),
          motion:document.getAnimations().slice(0,15).map(a=>a.effect?.getTiming()) }
      }
      const initial=await page.evaluate(measure)
      const pixels=await page.locator('body').evaluate(e=>e.scrollHeight)
      for(let y=0;y<Math.min(pixels,14000);y+=height*.8) {
        await page.evaluate(y=>window.scrollTo(0,y),y)
        await page.waitForTimeout(100)
      }
      const scrolled=await page.evaluate(measure)
      await page.evaluate(()=>window.scrollTo(0,0))
      await page.waitForTimeout(600)
      await page.screenshot({path:`${root}/${key}.jpg`,fullPage:true,type:'jpeg',quality:76,timeout:25000})
      data[key]={url:page.url(),status:response?.status(),title:await page.title(),initial,scrolled}
    } catch (e) { data[key]={url,error:e.message} }
    finally { await page.close() }
  }
  await Promise.all(Array.from({length:3},async()=>{while(jobs.length) await run(jobs.shift())}))
  await browser.close()
  await fs.writeFile(`${root}/measurements.json`,JSON.stringify(data,null,2))
})().catch(e=>{console.error(e);process.exitCode=1})
