import {z} from 'zod'
export const inquirySchema=z.object({
  organization:z.string().trim().min(2).max(180),contact:z.string().trim().min(2).max(120),email:z.email().max(254),
  kind:z.enum(['Запрос КП','Техническая поддержка','Консультация']),product:z.string().max(150),variant:z.string().max(120),
  quantity:z.coerce.number().int().min(1).max(100000),message:z.string().trim().min(5).max(4000),consent:z.literal('on'),website:z.literal('')
})
