import {test,expect} from '@playwright/test'
import data from '../../src/data/materials.json' with {type:'json'}
import assets from '../../src/data/assets.json' with {type:'json'}
import fs from 'node:fs'
test('опубликованные маршруты, документы и старые адреса',async({request})=>{
  for(const path of ['/',...data.map(m=>m.path),'/products','/documents','/projects','/news','/request','/search','/sitemap.xml','/robots.txt']){
    const r=await request.get(path);expect(r.status(),path).toBe(200)
  }
  for(const [path,a] of Object.entries(assets)){const r=await request.head(encodeURI(path));expect(r.status(),path).toBe(200);expect(new URL(r.url()).pathname,path).toBe(a.url)}
  for(let i=1;i<=52;i++)expect((await request.get('/catalog/'+i)).status()).toBe(200)
  expect((await request.get('/napravleniya/',{maxRedirects:0})).status()).toBe(308)
  expect((await request.get('/unpublished-unknown')).status()).toBe(404)
})
test('экспозиция, поиск, фильтр, сравнение',async({page})=>{
 await page.goto('/');await expect(page.locator('#equipment')).toHaveCount(0);await page.locator('.solutionFeature a[href="/products"]').click();await page.getByRole('button',{name:'ENMU',exact:true}).click()
 await expect(page.locator('.exhibit h2')).toHaveText('ENMU')
 await page.goto('/search?q=ЭНИП');await expect(page.locator('.rows a[href="/products/enip-2"]')).toBeVisible()
 await page.goto('/products?cat=Измерения');await expect(page.locator('.gallery>div')).toHaveCount(3)
 await page.locator('.gallery input').nth(0).check();await page.locator('.gallery input').nth(1).check();await page.getByRole('button',{name:/Сравнить выбранные/}).click();await expect(page.getByRole('table')).toBeVisible()
})
test('запись запроса и закрытый доступ к вложению',async({page,request})=>{
 await page.goto('/request');await page.getByLabel('Организация').fill('QA · локальный стенд');await page.getByLabel('Контактное лицо').fill('Тестовый контакт');await page.getByLabel('Электронная почта').fill('qa@example.invalid');await page.getByLabel('Опишите задачу').fill('Проверка фактического сохранения запроса')
 await page.getByLabel(/Техническое задание/).setInputFiles({name:'qa.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\n% synthetic QA attachment\n%%EOF')})
 await page.getByRole('checkbox').check();await page.getByRole('button',{name:/Отправить обращение/}).click();await expect(page.getByRole('status')).toHaveText('Обращение сохранено.')
 expect((await request.get('/staff/attachments/1')).status()).toBe(403)
 expect((await request.get('/api/inquiries')).status()).toBe(403)
 const login=JSON.parse(fs.readFileSync('.local/staging-login.json','utf8'));expect((await request.post('/api/users/login',{data:login})).ok()).toBeTruthy()
 const found=await (await request.get('/api/inquiries?where[email][equals]=qa@example.invalid&sort=-id')).json();const entry=found.docs[0];expect(entry.organization).toBe('QA · локальный стенд')
 const file=await request.get('/staff/attachments/'+entry.id);expect(file.status()).toBe(200);expect(await file.text()).toContain('%PDF-')
 expect((await request.delete('/api/inquiries/'+entry.id)).ok()).toBeTruthy()
})
