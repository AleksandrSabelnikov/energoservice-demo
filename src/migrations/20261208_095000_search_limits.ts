import {sql,type MigrateUpArgs,type MigrateDownArgs} from '@payloadcms/db-postgres'
export async function up({db}:MigrateUpArgs){await db.execute(sql`
  CREATE EXTENSION IF NOT EXISTS pg_trgm;
  CREATE INDEX astra_title_trgm ON materials USING gin(title gin_trgm_ops);
  CREATE INDEX astra_material_fts ON materials USING gin(to_tsvector('russian',coalesce(title,'') || ' ' || coalesce(body,'')));
  CREATE TABLE astra_request_limits (key text primary key,window_start timestamptz not null,n integer not null);
`)}
export async function down({db}:MigrateDownArgs){await db.execute(sql`DROP TABLE astra_request_limits; DROP INDEX astra_title_trgm; DROP INDEX astra_material_fts;`)}
