import './site.css'
import '../../design-system/film.css'
import '../../design-system/atlas.css'
import '@fontsource/ibm-plex-mono/cyrillic-400.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import {Header} from '@/components/navigation'
import {Footer} from '@/components/editorial'
import {logo,menu} from '@/lib/content'
export const metadata={metadataBase:new URL(process.env.SITE_URL||'http://127.0.0.1:3137'),title:{template:'%s — Энергосервис ЦС',default:'Энергосервис ЦС — инженерные системы'},description:'Строительство и реконструкция объектов энергетики, измерительное оборудование, автоматизация и техническая документация.'}
export const dynamic='force-dynamic'
export default async function Layout({children}:{children:React.ReactNode}){return <html lang="ru"><head><link rel="preload" href="/fonts/manrope-cyrillic.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/><link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/></head><body><a className="skip" href="#main">К содержанию</a><Header logo={logo} links={await menu()}/><main id="main">{children}</main><Footer/></body></html>}
