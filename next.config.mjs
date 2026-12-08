import {withPayload} from '@payloadcms/next/withPayload'
import {readFileSync} from 'node:fs'
const files=JSON.parse(readFileSync(new URL('./src/data/assets.json',import.meta.url),'utf8'))
const legacy={about:'company/competencies',napravleniya:'services',resheniya:'solutions',podderzhka:'support',litsenzii:'company/certificates','politika-konfidentsialnosti':'privacy','search/map.php':'search'}
export default withPayload({
  poweredByHeader:false,experimental:{serverActions:{bodySizeLimit:'3mb'}},
  async redirects(){return [...Object.entries(legacy).map(([a,b])=>({source:'/'+a,destination:'/'+b,permanent:true})),...Object.entries(files).filter(([,v])=>v.url).map(([p,v])=>({source:encodeURI(p).replace(/[()]/g,ch=>'%'+ch.charCodeAt(0).toString(16).toUpperCase()),destination:v.url,permanent:true}))]},
  async headers(){return [{source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},{key:'X-Frame-Options',value:'SAMEORIGIN'},...(process.env.INDEX_SITE==='true'?[]:[{key:'X-Robots-Tag',value:'noindex, nofollow'}])]}]}
})
