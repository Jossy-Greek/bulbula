/**
 * Applies a reviewed list of corrections to imported Google Maps leads, matched by the place ID
 * in each listing's Google link (2026-12-28 data check of Bole, Tulu Dimtu and Summit).
 *
 *   FIX_FILE=scripts/data/lead-fixes-2026-12-28.json DRY_RUN=1 npx payload run scripts/fix-lead-data.ts
 *
 * Each entry: { name: the Google name (for the log), drop?: true, en?, am?, cat? }.
 * - drop: status → Rejected, with a note saying why (reversible: set it back to Published).
 * - en / am: the English / Amharic name. All-caps or all-lowercase English is tidied like the import.
 * - cat: a category slug.
 * Listings an owner has claimed are never touched. Run Site settings → Save afterwards so the site refreshes.
 */
import { getPayload } from "payload";
import config from "@payload-config";
import { readFileSync } from "node:fs";
import path from "node:path";

type Fix = { name: string; drop?: true; en?: string; am?: string | null; cat?: string };
const DRY = process.env.DRY_RUN === "1";
const FIX_FILE = process.env.FIX_FILE ?? "scripts/data/lead-fixes-2026-12-28.json";
const fixes: Record<string, Fix> = JSON.parse(readFileSync(path.resolve(process.cwd(), FIX_FILE), "utf8"));
const DATE = path.basename(FIX_FILE).match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? "";

const SMALL = new Set(["and", "of", "the", "in", "at", "for", "to", "de", "da", "or", "on", "by", "a", "an"]);
function tidyName(name: string) {
  const letters = name.replace(/[^A-Za-z]/g, "");
  if (letters.length < 4 || (letters !== letters.toUpperCase() && letters !== letters.toLowerCase())) return name;
  return name
    .toLowerCase()
    .split(/(\s+)/)
    .map((w, i) => (i > 0 && SMALL.has(w) ? w : w.replace(/^[a-z]/, (c) => c.toUpperCase())))
    .join("")
    .replace(/\b(Plc|Kg|Atm|Noc|Cmc|Cbe)\b/g, (m) => m.toUpperCase());
}

const payload = await getPayload({ config });
const cats = new Map((await payload.find({ collection: "categories", limit: 100, depth: 0 })).docs.map((c) => [c.slug, c.id]));
const all = (await payload.find({ collection: "businesses", locale: "en", pagination: false, depth: 0 })).docs;
const byPlace = new Map<string, (typeof all)[number]>();
for (const b of all) {
  const id = b.mapsLink?.match(/query_place_id=([^&]+)/)?.[1];
  if (id) byPlace.set(decodeURIComponent(id), b);
}

const n = { rejected: 0, updated: 0, missing: 0, claimed: 0, unchanged: 0 };
for (const [placeId, f] of Object.entries(fixes)) {
  const b = byPlace.get(placeId);
  if (!b) {
    n.missing++;
    console.log(`Not found: ${f.name}`);
    continue;
  }
  if (b.claimed) {
    n.claimed++;
    payload.logger.warn(`Skipped (claimed by its owner): ${b.name}`);
    continue;
  }
  if (f.drop) {
    if (b.status === "rejected") {
      n.unchanged++;
      continue;
    }
    payload.logger.info(`Reject: ${b.name}`);
    if (!DRY)
      await payload.update({
        collection: "businesses",
        id: b.id,
        locale: "en",
        data: { status: "rejected", adminNotes: [b.adminNotes, `Rejected in the ${DATE} data check: not a business, a duplicate, or no real name ("${f.name}"). Set back to Published if that is wrong.`].filter(Boolean).join("\n") },
      });
    n.rejected++;
    continue;
  }
  const data: Record<string, unknown> = {};
  if (f.en && tidyName(f.en) !== b.name) data.name = tidyName(f.en);
  if (f.cat && cats.get(f.cat) && cats.get(f.cat) !== b.category) data.category = cats.get(f.cat);
  // Amharic: the given name, or (when a mixed-script name was cleared, or the English changed) the English one.
  let am: string | undefined;
  if (f.am !== undefined || data.name) {
    const want = f.am ?? ((data.name as string | undefined) ?? b.name);
    const cur = (await payload.findByID({ collection: "businesses", id: b.id, locale: "am", depth: 0 })).name;
    if (cur !== want) am = want;
  }
  if (!Object.keys(data).length && am === undefined) {
    n.unchanged++;
    continue;
  }
  payload.logger.info(`Update: ${b.name}${data.name ? ` → ${data.name}` : ""}${f.cat ? ` [${f.cat}]` : ""}${am ? ` / ${am}` : ""}`);
  if (!DRY) {
    if (Object.keys(data).length) await payload.update({ collection: "businesses", id: b.id, locale: "en", data });
    if (am !== undefined) await payload.update({ collection: "businesses", id: b.id, locale: "am", data: { name: am } });
  }
  n.updated++;
}
console.log(`${DRY ? "(dry run) " : ""}Rejected ${n.rejected}, updated ${n.updated}, unchanged ${n.unchanged}, claimed and skipped ${n.claimed}, not found ${n.missing}.`);
process.exit(0);
