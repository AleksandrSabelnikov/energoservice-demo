import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "library" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"version_label" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "audit" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"action" varchar NOT NULL,
  	"entity" varchar NOT NULL,
  	"record_i_d" varchar NOT NULL,
  	"actor" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "materials" ADD COLUMN "revision_file_id" integer;
  ALTER TABLE "_materials_v" ADD COLUMN "version_revision_file_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "library_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "audit_id" integer;
  CREATE INDEX "library_updated_at_idx" ON "library" USING btree ("updated_at");
  CREATE INDEX "library_created_at_idx" ON "library" USING btree ("created_at");
  CREATE UNIQUE INDEX "library_filename_idx" ON "library" USING btree ("filename");
  CREATE INDEX "audit_updated_at_idx" ON "audit" USING btree ("updated_at");
  CREATE INDEX "audit_created_at_idx" ON "audit" USING btree ("created_at");
  ALTER TABLE "materials" ADD CONSTRAINT "materials_revision_file_id_library_id_fk" FOREIGN KEY ("revision_file_id") REFERENCES "public"."library"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_materials_v" ADD CONSTRAINT "_materials_v_version_revision_file_id_library_id_fk" FOREIGN KEY ("version_revision_file_id") REFERENCES "public"."library"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_library_fk" FOREIGN KEY ("library_id") REFERENCES "public"."library"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_audit_fk" FOREIGN KEY ("audit_id") REFERENCES "public"."audit"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "materials_revision_file_idx" ON "materials" USING btree ("revision_file_id");
  CREATE INDEX "_materials_v_version_version_revision_file_idx" ON "_materials_v" USING btree ("version_revision_file_id");
  CREATE INDEX "payload_locked_documents_rels_library_id_idx" ON "payload_locked_documents_rels" USING btree ("library_id");
  CREATE INDEX "payload_locked_documents_rels_audit_id_idx" ON "payload_locked_documents_rels" USING btree ("audit_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "library" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "audit" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "library" CASCADE;
  DROP TABLE "audit" CASCADE;
  ALTER TABLE "materials" DROP CONSTRAINT "materials_revision_file_id_library_id_fk";
  
  ALTER TABLE "_materials_v" DROP CONSTRAINT "_materials_v_version_revision_file_id_library_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_library_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_audit_fk";
  
  DROP INDEX "materials_revision_file_idx";
  DROP INDEX "_materials_v_version_version_revision_file_idx";
  DROP INDEX "payload_locked_documents_rels_library_id_idx";
  DROP INDEX "payload_locked_documents_rels_audit_id_idx";
  ALTER TABLE "materials" DROP COLUMN "revision_file_id";
  ALTER TABLE "_materials_v" DROP COLUMN "version_revision_file_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "library_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "audit_id";`)
}
