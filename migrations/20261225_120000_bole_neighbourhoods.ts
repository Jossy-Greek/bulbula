import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Bole split into the neighbourhood names people use (2026-12-25): Bole Medhanialem, Atlas,
// Rwanda & Friendship, Bole Michael and Gerji. All inside Bole sub-city on the official map. Data only.
const AREAS: [string, number, number, number, number, string, string, string, string, string, string][] = [
  ['bole-medhanialem', 8.9975, 38.7865, 16, 3, 'Bole Medhanialem', 'Bole', 'around Edna Mall and Medhanialem Church', 'ቦሌ መድኃኔዓለም', 'ቦሌ', 'ኤድና ሞልና መድኃኔዓለም ቤተ ክርስቲያን አካባቢ'],
  ['bole-atlas', 9.004, 38.78, 16, 4, 'Atlas', 'Bole', 'around the Atlas junction', 'አትላስ', 'ቦሌ', 'አትላስ መገናኛ አካባቢ'],
  ['bole-rwanda', 8.9905, 38.781, 16, 5, 'Rwanda & Friendship', 'Bole', 'between Bole Rwanda and Friendship', 'ሩዋንዳና ፍሬንድሺፕ', 'ቦሌ', 'በቦሌ ሩዋንዳና በፍሬንድሺፕ መካከል'],
  ['bole-michael', 8.979, 38.775, 16, 6, 'Bole Michael', 'Bole', 'near Bole Michael Church', 'ቦሌ ሚካኤል', 'ቦሌ', 'ቦሌ ሚካኤል ቤተ ክርስቲያን አካባቢ'],
  ['gerji', 8.999, 38.811, 15, 7, 'Gerji', 'Bole', 'around Gerji, Mebrat Hail and Imperial', 'ገርጂ', 'ቦሌ', 'ገርጂ፣ መብራት ኃይልና ኢምፔሪያል አካባቢ'],
]

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const [slug, lat, lng, zoom, order, en, enSub, enHint, am, amSub, amHint] of AREAS) {
    // One statement per call: Postgres can't prepare several commands with parameters.
    await db.execute(sql`
    INSERT INTO "areas" ("slug", "lat", "lng", "zoom", "order")
      SELECT ${slug}, ${lat}, ${lng}, ${zoom}, ${order}
      WHERE NOT EXISTS (SELECT 1 FROM "areas" WHERE slug = ${slug})`)
    await db.execute(sql`
    INSERT INTO "areas_locales" ("name", "sub_city", "landmark_hint", "_locale", "_parent_id")
      SELECT v.name, v.sub_city, v.hint, v.locale::"_locales", a.id
      FROM (VALUES ('en', ${en}, ${enSub}, ${enHint}), ('am', ${am}, ${amSub}, ${amHint})) AS v(locale, name, sub_city, hint)
      JOIN "areas" a ON a.slug = ${slug}
      WHERE NOT EXISTS (SELECT 1 FROM "areas_locales" l WHERE l._parent_id = a.id AND l._locale = v.locale::"_locales")`)
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const [slug] of AREAS) {
    await db.execute(sql`UPDATE "businesses" SET "area_id" = NULL WHERE "area_id" = (SELECT id FROM "areas" WHERE slug = ${slug})`)
    await db.execute(sql`DELETE FROM "areas" WHERE slug = ${slug}`)
  }
}
