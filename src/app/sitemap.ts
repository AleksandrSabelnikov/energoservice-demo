import {content,indexTitles} from '@/lib/content'
export const dynamic='force-dynamic'
export default async function sitemap(){return [...new Set(['/',...Object.keys(indexTitles),...(await content()).map(m=>m.path)])].map(path=>({url:process.env.SITE_URL+path}))}
