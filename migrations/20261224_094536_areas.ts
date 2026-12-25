import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "areas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"lat" numeric NOT NULL,
  	"lng" numeric NOT NULL,
  	"zoom" numeric DEFAULT 15 NOT NULL,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "areas_locales" (
  	"name" varchar NOT NULL,
  	"sub_city" varchar,
  	"landmark_hint" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "businesses" ADD COLUMN "area_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "areas_id" integer;
  ALTER TABLE "areas_locales" ADD CONSTRAINT "areas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "areas_slug_idx" ON "areas" USING btree ("slug");
  CREATE INDEX "areas_updated_at_idx" ON "areas" USING btree ("updated_at");
  CREATE INDEX "areas_created_at_idx" ON "areas" USING btree ("created_at");
  CREATE UNIQUE INDEX "areas_locales_locale_parent_id_unique" ON "areas_locales" USING btree ("_locale","_parent_id");
  ALTER TABLE "businesses" ADD CONSTRAINT "businesses_area_id_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_areas_fk" FOREIGN KEY ("areas_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "businesses_area_idx" ON "businesses" USING btree ("area_id");
  CREATE INDEX "payload_locked_documents_rels_areas_id_idx" ON "payload_locked_documents_rels" USING btree ("areas_id");`)

  // The two areas the directory covers today; every existing place is in Bole Bulbula.
  await db.execute(sql`
  INSERT INTO "areas" ("slug", "lat", "lng", "zoom", "order") VALUES
    ('bole-bulbula', 8.955, 38.787, 14, 0),
    ('tulu-dimtu', 8.8705, 38.817, 15, 1);
  INSERT INTO "areas_locales" ("name", "sub_city", "landmark_hint", "_locale", "_parent_id")
    SELECT v.name, v.sub_city, v.hint, v.locale::"_locales", a.id
    FROM (VALUES
      ('bole-bulbula', 'en', 'Bole Bulbula', 'Bole', 'near 93 Mazoriya'),
      ('bole-bulbula', 'am', 'ቦሌ ቡልቡላ', 'ቦሌ', '93 ማዞሪያ አጠገብ'),
      ('tulu-dimtu', 'en', 'Tulu Dimtu', 'Akaki Kaliti', 'near Tulu Dimtu roundabout'),
      ('tulu-dimtu', 'am', 'ቱሉ ዲምቱ', 'አቃቂ ቃሊቲ', 'ቱሉ ዲምቱ አደባባይ አጠገብ')
    ) AS v(slug, locale, name, sub_city, hint)
    JOIN "areas" a ON a.slug = v.slug;
  UPDATE "businesses" SET "area_id" = (SELECT id FROM "areas" WHERE slug = 'bole-bulbula') WHERE "area_id" IS NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "areas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "areas_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "areas" CASCADE;
  DROP TABLE "areas_locales" CASCADE;
  ALTER TABLE "businesses" DROP CONSTRAINT "businesses_area_id_areas_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_areas_fk";
  
  DROP INDEX "businesses_area_idx";
  DROP INDEX "payload_locked_documents_rels_areas_id_idx";
  ALTER TABLE "businesses" DROP COLUMN "area_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "areas_id";`)
}
