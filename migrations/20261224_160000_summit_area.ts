import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// The third area: Summit (Bole sub-city), around the Summit roundabout and condominiums. Data only.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  INSERT INTO "areas" ("slug", "lat", "lng", "zoom", "order")
    SELECT 'summit', 9.001, 38.853, 15, 2
    WHERE NOT EXISTS (SELECT 1 FROM "areas" WHERE slug = 'summit');
  INSERT INTO "areas_locales" ("name", "sub_city", "landmark_hint", "_locale", "_parent_id")
    SELECT v.name, v.sub_city, v.hint, v.locale::"_locales", a.id
    FROM (VALUES
      ('en', 'Summit', 'Bole', 'near Summit roundabout'),
      ('am', 'ሰሚት', 'ቦሌ', 'ሰሚት አደባባይ አጠገብ')
    ) AS v(locale, name, sub_city, hint)
    JOIN "areas" a ON a.slug = 'summit'
    WHERE NOT EXISTS (SELECT 1 FROM "areas_locales" l WHERE l._parent_id = a.id AND l._locale = v.locale::"_locales");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  UPDATE "businesses" SET "area_id" = NULL WHERE "area_id" = (SELECT id FROM "areas" WHERE slug = 'summit');
  DELETE FROM "areas" WHERE slug = 'summit';`)
}
