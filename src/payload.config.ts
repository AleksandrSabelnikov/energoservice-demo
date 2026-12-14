import { buildConfig, type Access, type CollectionConfig,type GlobalConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { ru } from '@payloadcms/translations/languages/ru'
import path from 'node:path'
import {audit,logChange,logDelete} from './collections/audit'

const staff=({req}:{req:{user?:unknown}})=>!!req.user
const admin:Access=({req})=>req.user?.role==='admin'
const editor:Access=({req})=>!!req.user&&['admin','editor'].includes(req.user.role as string)
const operator:Access=({req})=>!!req.user&&['admin','operator'].includes(req.user.role as string)
const users:CollectionConfig={slug:'users',auth:{maxLoginAttempts:5,lockTime:600000},admin:{useAsTitle:'email'},access:{admin:staff,create:admin,update:admin,delete:admin,read:({req})=>req.user?.role==='admin'||(req.user?{id:{equals:req.user.id}}:false)},fields:[{name:'role',type:'select',required:true,defaultValue:'operator',options:['admin','editor','operator']}]}
const materials:CollectionConfig={slug:'materials',labels:{singular:'Материал',plural:'Материалы сайта'},admin:{useAsTitle:'title',preview:doc=>`/preview/${doc.id}`,defaultColumns:['title','kind','path','_status']},versions:{drafts:true,maxPerDoc:20},access:{read:({req})=>req.user?true:{_status:{equals:'published'}},create:editor,update:editor,delete:admin},fields:[
  {name:'path',type:'text',required:true,unique:true,validate:(v:unknown)=>typeof v==='string'&&/^\/[a-z0-9][a-z0-9/-]*$/.test(v)||'Нужен локальный путь'},
  {name:'title',type:'text',required:true},{name:'kind',type:'select',required:true,options:['page','product','solution','project','service','news','document']},
  {name:'body',type:'textarea',required:true},{name:'description',type:'textarea'},{name:'category',type:'text'},
  {name:'image',type:'text',validate:(v:unknown)=>!v||typeof v==='string'&&/^\/media\/[\w.-]+$/.test(v)||'Локальный файл /media/'},
  {name:'photo',type:'upload',relationTo:'photos',label:'Новая фотография (заменяет импортированную)'},
  {name:'document',type:'text',validate:(v:unknown)=>!v||typeof v==='string'&&/^\/documents\/[\w.-]+\.pdf$/.test(v)||'Локальный PDF'},
  {name:'revisionFile',type:'upload',relationTo:'library',label:'Новая редакция PDF'},
  {name:'dateLabel',type:'text'},{name:'specifications',type:'array',fields:[{name:'label',type:'text',required:true},{name:'value',type:'text',required:true}]},
  {name:'seoTitle',type:'text'},{name:'reviewNote',type:'textarea',access:{read:({req})=>!!req.user}}]}
const inquiries:CollectionConfig={slug:'inquiries',labels:{singular:'Обращение',plural:'Обращения'},admin:{useAsTitle:'organization'},access:{create:()=>false,read:operator,update:operator,delete:admin},fields:[
  ...['organization','contact','email','kind','product','variant','quantity','message','consentVersion','filename'].map(name=>({name,type:'text' as const})),
  {name:'attachment',type:'textarea',admin:{hidden:true},access:{read:({req})=>req.user?.role==='admin'||req.user?.role==='operator'}},
  {name:'attachmentLink',type:'ui',admin:{components:{Field:'/components/attachment-link#AttachmentLink'}}},
  {name:'status',type:'select',defaultValue:'new',options:['new','in_progress','closed']},{name:'owner',type:'relationship',relationTo:'users'},{name:'notes',type:'textarea'}]}
const photos:CollectionConfig={slug:'photos',labels:{singular:'Фотография',plural:'Фотографии'},upload:{staticDir:'.local/photos',mimeTypes:['image/jpeg','image/webp','image/png']},access:{read:()=>true,create:editor,update:editor,delete:admin},fields:[{name:'alt',type:'text',required:true}]}
const library:CollectionConfig={slug:'library',labels:{singular:'Редакция PDF',plural:'Редакции документов'},upload:{staticDir:'.local/photos/library',mimeTypes:['application/pdf']},access:{read:()=>true,create:editor,update:admin,delete:()=>false},fields:[{name:'title',type:'text',required:true},{name:'versionLabel',type:'text',required:true}]}
for(const collection of [materials,users,inquiries,photos,library])collection.hooks={afterChange:[logChange],afterDelete:[logDelete]}
const settings:GlobalConfig={slug:'navigation',label:'Основная навигация',versions:{max:20},access:{read:()=>true,update:editor},fields:[{name:'links',type:'array',maxRows:6,fields:[{name:'title',type:'text',required:true},{name:'href',type:'text',required:true,validate:(v:unknown)=>typeof v==='string'&&/^\/[a-z][a-z0-9/-]*$/.test(v)||'Локальный путь'}]}]}
export default buildConfig({secret:process.env.PAYLOAD_SECRET||'',serverURL:process.env.SITE_URL,admin:{user:'users',importMap:{baseDir:path.resolve('src'),importMapFile:path.resolve('src/app/(cms)/admin/importMap.js')}},
  upload:{limits:{fileSize:25*1024*1024}},i18n:{supportedLanguages:{ru},fallbackLanguage:'ru'},collections:[users,materials,inquiries,photos,library,audit],globals:[settings],csrf:[process.env.SITE_URL||'http://127.0.0.1:3137'],
  db:postgresAdapter({push:false,pool:{connectionString:process.env.DATABASE_URL},migrationDir:'src/migrations'}),typescript:{outputFile:path.resolve('src/payload-types.ts')}})
