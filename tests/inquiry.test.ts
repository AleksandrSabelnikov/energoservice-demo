import {expect,test} from 'vitest'
import {inquirySchema} from '../src/lib/inquiry'
const input={organization:'Учебный стенд',contact:'Тестовый контакт',email:'qa@example.invalid',kind:'Запрос КП',product:'ЭНИП-2',variant:'Стандарт',quantity:'2',message:'Тест сохранения',consent:'on',website:''}
test('валидный запрос принимает целое количество',()=>expect(inquirySchema.parse(input).quantity).toBe(2))
test.each([{quantity:0},{quantity:1.5},{email:'@'},{website:'spam'},{consent:''},{message:' '}])('невалидные поля не сохраняются: %j',delta=>expect(inquirySchema.safeParse({...input,...delta}).success).toBe(false))
