import {sql} from '@payloadcms/db-postgres'
import {getPayload} from 'payload'
import config from '@payload-config'
export async function searchPaths(query:string){
  const db=await getPayload({config}),term=query.slice(0,200)
  const result=await db.db.drizzle.execute(sql`
    SELECT path FROM materials WHERE _status='published' AND (
      to_tsvector('russian',coalesce(title,'') || ' ' || coalesce(body,'')) @@ plainto_tsquery('russian',${term})
      OR strpos(lower(title||' '||coalesce(category,'')),lower(${term}))>0 OR title % ${term})
    ORDER BY similarity(title,${term}) DESC, id LIMIT 200`)
  return result.rows.map(row=>String(row.path))
}
