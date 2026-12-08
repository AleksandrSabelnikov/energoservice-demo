import type {Material} from '@/lib/content'
export function Contacts({m}:{m:Material}){
  const pick=(pattern:RegExp)=>m.body.split('\n').find(x=>pattern.test(x))?.replace(/^.*?адрес\s*:\s*/i,'')
  const addresses=[['Юридический адрес',pick(/197349/)],['Фактический адрес',pick(/105005/)]]
  return <section className="contactGrid"><div><small>01 / Вопросы по оборудованию</small><a className="contactBig" href="mailto:info@ens-cs.ru">info@ens-cs.ru ↗</a><a className="contactBig" href="tel:+79819039279">+7 981 903-92-79</a></div><div>{addresses.map(([label,value])=>value&&<div key={label} className="address"><small>{label}</small><p>{value}</p></div>)}<a className="textlink" href="/request">Отправить обращение ↗</a></div></section>
}
