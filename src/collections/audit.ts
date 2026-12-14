import type {CollectionConfig,CollectionAfterChangeHook,CollectionAfterDeleteHook} from 'payload'
export const audit:CollectionConfig={slug:'audit',labels:{singular:'Событие',plural:'Журнал действий'},admin:{useAsTitle:'action',defaultColumns:['createdAt','actor','action','entity','recordID']},access:{read:({req})=>req.user?.role==='admin',create:()=>false,update:()=>false,delete:()=>false},fields:[{name:'action',type:'text',required:true},{name:'entity',type:'text',required:true},{name:'recordID',type:'text',required:true},{name:'actor',type:'text',required:true}]}
export const logChange:CollectionAfterChangeHook=async({doc,previousDoc,operation,collection,req})=>{
  const status=doc._status&&doc._status!==previousDoc?._status?':'+doc._status:''
  await req.payload.create({collection:'audit',req,overrideAccess:true,data:{action:operation+status,entity:collection.slug,recordID:String(doc.id),actor:req.user?String(req.user.id):'system'}})
}
export const logDelete:CollectionAfterDeleteHook=async({id,collection,req})=>{
  await req.payload.create({collection:'audit',req,overrideAccess:true,data:{action:'delete',entity:collection.slug,recordID:String(id),actor:req.user?String(req.user.id):'system'}})
}
