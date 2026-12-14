import type {MetadataRoute} from 'next'
export default function robots():MetadataRoute.Robots{return process.env.INDEX_SITE==='true'?{rules:{userAgent:'*',disallow:['/admin','/api','/request','/search']},sitemap:process.env.SITE_URL+'/sitemap.xml'}:{rules:{userAgent:'*',disallow:'/'}}}
