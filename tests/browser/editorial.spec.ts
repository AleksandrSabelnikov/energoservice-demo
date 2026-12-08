import {test,expect} from '@playwright/test'
import fs from 'node:fs'
test('редакторский цикл, роли и защита черновика',async({request,playwright,baseURL})=>{
 const creds=JSON.parse(fs.readFileSync('.local/staging-login.json','utf8')),origin=baseURL!
 await request.post('/api/users/login',{data:creds})
 const id=Date.now(),path='/news/qa-'+id, material={path,title:'Тест публикации',body:'Проверка редакционного цикла.',kind:'news',_status:'draft'}
 const editor=await playwright.request.newContext({baseURL,extraHTTPHeaders:{Origin:origin}})
 const visitor=await playwright.request.newContext({baseURL})
 const password=crypto.randomUUID()+crypto.randomUUID()
 const email=`editor-${id}@example.invalid`
 const u=await request.post('/api/users',{data:{email,password,role:'editor'}});expect(u.status()).toBe(201)
 const uid=(await u.json()).doc.id;let mid
 try{
   expect((await editor.post('/api/users/login',{data:{email,password}})).status()).toBe(200)
   expect((await editor.get('/api/inquiries')).status()).toBe(403)
   const create=await editor.post('/api/materials?draft=true',{data:material});expect(create.status()).toBe(201)
   mid=(await create.json()).doc.id
   expect((await visitor.get(path)).status()).toBe(404)
   expect((await visitor.get(`/preview/${mid}`)).status()).toBe(404)
   expect((await editor.get(`/preview/${mid}`)).status()).toBe(200)
   expect((await editor.patch('/api/materials/'+mid,{data:{_status:'published'}})).status()).toBe(200)
   expect((await visitor.get(path)).status()).toBe(200)
 }finally{
   if(mid)await request.delete('/api/materials/'+mid)
   await request.delete('/api/users/'+uid);await editor.dispose();await visitor.dispose()
 }
})
