import "server-only";
import { byName } from "@/lib/sort";
import { cleanAddress, formatPhone } from "@/lib/format";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { getPayload } from "payload";
import config from "@payload-config";
import type { Locale } from "@/data/content";
import type { Service } from "@/data/services";
import type { Area, Business, Category, Media } from "@/payload-types";
import { activeUntil } from "./featured";

/** What the public pages need about a listing — serialisable, so client components can take it. */
export type Listing = {
  id: number;
  slug: string;
  name: string;
  category: { slug: string; name: string; group: "business" | "community"; icon: string };
  /** The neighbourhood (Bole Bulbula, Tulu Dimtu, …). */
  area: { slug: string; name: string } | null;
  description: string | null;
  /** True when `description` was built from the listing's own fields, not written by the owner. */
  generated: boolean;
  landmark: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  phone: string | null;
  phone2: string | null;
  website: string | null;
  mapsLink: string | null;
  /** Google Maps link to show (see googleMapsUrl). */
  mapsUrl: string;
  /** Google place ID from the stored Google Maps link (IDs may be stored; Google's content may not). */
  googlePlaceId: string | null;
  /** Hours as stored (OSM syntax when parseable), for the live open/closed badge. */
  hoursSpec: string | null;
  facebook: string | null;
  instagram: string | null;
  telegram: string | null;
  hours: string | null;
  photo: { url: string; alt: string } | null;
  /** More photos below the main one (food, rooms…), in the admin's order. */
  gallery: { url: string; alt: string }[];
  claimed: boolean;
  /** Published from research, not yet checked by phone or visit. */
  unconfirmed: boolean;
  source: "osm" | "owner" | "admin";
  /** Paid (or given) top placement, still within its end date; labelled Featured. */
  featured: boolean;
  /** A short offer line ("10% off coffee this week") while it runs. */
  offer: string | null;
  services: Service[];
  priceRange: string | null;
  menuLink: string | null;
  menu: { title: string; items: { name: string; nameAm: string | null; price: number | null }[] }[];
  menuSource: string | null;
};

/**
 * The part of a listing that a card, the directory search and its map use. The directory page
 * sends every place to the browser, so it sends only this (about a fifth of a full Listing):
 * no menu, gallery, services or social links, and only a short description.
 */
export type CardListing = Pick<
  Listing,
  "id" | "slug" | "name" | "category" | "area" | "description" | "generated" | "landmark" | "address" | "lat" | "lng" | "phone" | "mapsUrl" | "hoursSpec" | "hours" | "photo" | "claimed" | "unconfirmed" | "featured" | "offer"
>;

/** A card's share of a listing. Auto-written descriptions are dropped (cards hide them anyway). */
export function toCard(l: Listing): CardListing {
  const description = l.description && !l.generated ? (l.description.length > 240 ? `${l.description.slice(0, 239).trimEnd()}…` : l.description) : null;
  return {
    id: l.id,
    slug: l.slug,
    name: l.name,
    category: l.category,
    area: l.area,
    description,
    generated: l.generated,
    landmark: l.landmark,
    address: l.address,
    lat: l.lat,
    lng: l.lng,
    phone: l.phone,
    mapsUrl: l.mapsUrl,
    hoursSpec: l.hoursSpec,
    hours: l.hours,
    photo: l.photo,
    claimed: l.claimed,
    unconfirmed: l.unconfirmed,
    // Featured places show their badge and offer line on cards too.
    featured: l.featured,
    offer: l.offer,
  };
}

/** A neighbourhood the directory covers, with its map view and how many places it has. */
export type AreaInfo = { id: number; slug: string; name: string; subCity: string | null; lat: number; lng: number; zoom: number; landmarkHint: string | null; count: number };

export type CategoryInfo = { id: number; slug: string; name: string; group: "business" | "community"; icon: string; count: number };

const DAYS: Record<Locale, Record<string, string>> = {
  en: { Mo: "Mon", Tu: "Tue", We: "Wed", Th: "Thu", Fr: "Fri", Sa: "Sat", Su: "Sun" },
  am: { Mo: "ሰኞ", Tu: "ማክሰኞ", We: "ረቡዕ", Th: "ሐሙስ", Fr: "ዓርብ", Sa: "ቅዳሜ", Su: "እሑድ" },
};

/** Makes OpenStreetMap-style hours ("Mo-Sa 08:00-18:00; Su off", "24/7") readable; other text passes through. */
export function readableHours(raw: string | null | undefined, locale: Locale): string | null {
  if (!raw) return null;
  const s = raw.trim();
  if (s === "24/7") return locale === "am" ? "24 ሰዓት ክፍት" : "Open 24 hours";
  if (!/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/.test(s)) return s;
  return s
    .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, (d) => DAYS[locale][d])
    .replace(/(\d{2}:\d{2})-(\d{2}:\d{2})/g, "$1–$2")
    .replace(/(\S)-(\S)/g, "$1–$2")
    .replace(/;\s*/g, " · ")
    .replace(/\boff\b/g, locale === "am" ? "ዝግ" : "closed");
}

/** A one-line summary from facts we hold — never invented. */
function factSummary(b: { categoryName: string; landmark: string | null; hours: string | null; area: string | null }, locale: Locale) {
  // Landmarks that already name the area ("Bole Bulbula, 93 Mazoriya") are not suffixed again.
  const area = b.area ?? (locale === "am" ? "አዲስ አበባ" : "Addis Ababa");
  const named = b.landmark && b.area && b.landmark.toLowerCase().includes(b.area.toLowerCase().split(" ").pop()!);
  const where = b.landmark
    ? named
      ? b.landmark
      : locale === "am"
        ? `${b.landmark}፣ ${area}`
        : `${b.landmark}, ${area}`
    : locale === "am"
      ? `በ${area}`
      : `in ${area}`;
  const first = locale === "am" ? `${b.categoryName} — ${where}።` : `${b.categoryName} ${b.landmark ? "—" : ""} ${where}.`.replace(/\s+/g, " ");
  const hours = b.hours ? (locale === "am" ? ` የስራ ሰዓት፦ ${b.hours}።` : /^open/i.test(b.hours) ? ` ${b.hours}.` : ` Open ${b.hours}.`) : "";
  return (first + hours).trim();
}

/**
 * Photos are in Cloudflare R2. The local test copy (BULBULA_LOCAL_DB=1) has no storage of its
 * own, so its "/api/media/file/x.jpg" addresses would fail; point them at the live bucket
 * instead (read-only).
 */
function photoUrl(url: string) {
  const bucket = process.env.R2_PUBLIC_URL?.replace(/\/+$/, "");
  if (process.env.BULBULA_LOCAL_DB !== "1" || !bucket) return url;
  const file = url.match(/^\/api\/media\/file\/([^?]+)/)?.[1];
  return file ? `${bucket}/media/${file}` : url;
}

function toListing(b: Business, locale: Locale): Listing {
  const cat = b.category as Category;
  const media = b.photo && typeof b.photo === "object" ? (b.photo as Media) : null;
  const hours = readableHours(b.hours, locale);
  const own = b.description?.trim() || null;
  const ar = b.area && typeof b.area === "object" ? (b.area as Area) : null;
  const area = ar ? { slug: ar.slug, name: ar.name } : null;
  return {
    id: b.id,
    slug: b.slug ?? String(b.id),
    name: b.name,
    category: { slug: cat?.slug ?? "other", name: cat?.name ?? "", group: (cat?.group as "business" | "community") ?? "business", icon: cat?.icon ?? "store" },
    area,
    description: own ?? factSummary({ categoryName: cat?.name ?? "", landmark: cleanAddress(b.landmark), hours, area: area?.name ?? null }, locale),
    generated: !own,
    landmark: cleanAddress(b.landmark),
    address: cleanAddress(b.address),
    lat: b.lat ?? null,
    lng: b.lng ?? null,
    phone: formatPhone(b.phone),
    phone2: formatPhone(b.phone2),
    website: b.website ?? null,
    mapsLink: b.mapsLink ?? null,
    googlePlaceId: b.mapsLink?.match(/[?&]query_place_id=([A-Za-z0-9_-]+)/)?.[1] ?? null,
    mapsUrl: googleMapsUrl({ lat: b.lat ?? null, lng: b.lng ?? null, name: b.name, mapsLink: b.mapsLink ?? null, area }),
    hoursSpec: b.hours ?? null,
    facebook: b.facebook ?? null,
    instagram: b.instagram ?? null,
    telegram: b.telegram ?? null,
    hours,
    photo: media?.url ? { url: photoUrl(media.sizes?.card?.url || media.url), alt: media.alt || b.name } : null,
    gallery: (b.gallery ?? [])
      .filter((m): m is Media => typeof m === "object" && m !== null && Boolean(m.url))
      .map((m) => ({ url: photoUrl(m.sizes?.card?.url || m.url!), alt: m.alt || b.name })),
    claimed: Boolean(b.claimed),
    unconfirmed: Boolean(b.unconfirmed),
    source: (b.source as Listing["source"]) ?? "admin",
    featured: activeUntil(Boolean(b.featured), b.featuredUntil),
    offer: activeUntil(Boolean(b.offer?.trim()), b.offerUntil) ? b.offer!.trim() : null,
    services: (b.services ?? []) as Service[],
    priceRange: b.priceRange ?? null,
    menuLink: b.menuLink ?? null,
    // Google's rating, review count, star breakdown and topics stay in the admin only:
    // republishing them breaks Google Maps' terms (site review, 2026-11-24). Our own
    // reviews are what the site and the apps show.
    // Hidden menus stay in the admin; the site gets none.
    menu: (b.showMenu === false ? [] : (b.menu ?? [])).map((s) => ({
      title: s.title,
      items: (s.items ?? []).map((i) => ({ name: i.name, nameAm: i.nameAm ?? null, price: i.price ?? null })),
    })),
    menuSource: b.menuSource ?? null,
  };
}

/**
 * Reads from the database are cached and shared by every page (tag "directory"): the database is
 * billed for the data it sends, and each page used to read all listings on every 5-minute refresh.
 * Admin edits clear the cache at once (lib/revalidate.ts); otherwise it lasts a day.
 */
export const DIRECTORY_TAG = "directory";
const cached = <A extends unknown[], R>(name: string, fn: (...args: A) => Promise<R>) =>
  unstable_cache(fn, [name], { tags: [DIRECTORY_TAG], revalidate: 86400 });

/**
 * All published listings, featured and claimed first, then by name.
 * Next's data cache refuses entries over 2 MB, and the whole list passed that in Dec 2026 (about
 * 2,500 places): it then silently re-read Neon on every request. So each area is cached on its
 * own (the largest is well under 1 MB) and merged here; React's cache() reuses the result within
 * one request.
 */
export const getListings = cache(async (locale: Locale): Promise<Listing[]> => {
  const areas = await readAreaDocs(locale);
  const parts = await Promise.all([...areas.map((a) => readAreaListings(locale, a.id)), readAreaListings(locale, null)]);
  return parts.flat().sort(
    // "Recommended": featured, then run by their owners, then confirmed, then reachable by phone, then by name.
    (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      Number(b.claimed) - Number(a.claimed) ||
      Number(a.unconfirmed) - Number(b.unconfirmed) ||
      Number(Boolean(b.phone)) - Number(Boolean(a.phone)) ||
      byName(a.name, b.name),
  );
});

/** One area's published listings (areaId null: places without an area). */
const readAreaListings = cached("listings-by-area", async (locale: Locale, areaId: number | null): Promise<Listing[]> => {
  const payload = await getPayload({ config });
  const res = await payload.find({
    collection: "businesses",
    locale,
    where: { and: [{ status: { equals: "published" } }, areaId === null ? { area: { exists: false } } : { area: { equals: areaId } }] },
    pagination: false,
    depth: 1,
    overrideAccess: false,
  });
  return res.docs.map((b) => toListing(b as Business, locale));
});

/** Site-wide switches from the admin's Site settings. Defaults apply until it is first saved. */
/** minVersionCode: older apps must update before they can be used (optional). */
export type AndroidRelease = { versionCode: number; versionName: string; url: string; minVersionCode?: number };

export const getSiteSettings = cached("site-settings", readSiteSettings);

async function readSiteSettings(): Promise<{ showMenus: boolean; android: AndroidRelease | null }> {
  const payload = await getPayload({ config });
  const s = await payload.findGlobal({ slug: "site-settings", depth: 0 }).catch(() => null);
  const a = s?.androidApp;
  // Only a complete entry is published: the app needs both the number and the link.
  const android = a?.latestVersionCode && a.downloadUrl ? { versionCode: a.latestVersionCode, versionName: a.latestVersionName ?? "", url: a.downloadUrl, ...(a.minVersionCode ? { minVersionCode: Math.min(a.minVersionCode, a.latestVersionCode) } : {}) } : null;
  return { showMenus: s?.showMenus !== false, android };
}

/** One published listing, from the shared cached list (no database read of its own). */
export async function getListing(slug: string, locale: Locale): Promise<Listing | null> {
  return (await getListings(locale)).find((l) => l.slug === slug) ?? null;
}

const readCategoryDocs = cached("categories", async (locale: Locale) => {
  const payload = await getPayload({ config });
  const res = await payload.find({ collection: "categories", locale, sort: "order", limit: 100, depth: 0 });
  return res.docs as Category[];
});

const readAreaDocs = cached("areas", async (locale: Locale) => {
  const payload = await getPayload({ config });
  const res = await payload.find({ collection: "areas", locale, sort: "order", limit: 100, depth: 0 });
  return res.docs as Area[];
});

/** The neighbourhoods, in the admin's order, with their place counts. */
export async function getAreas(locale: Locale, listings?: Listing[]): Promise<AreaInfo[]> {
  const docs = await readAreaDocs(locale);
  const all = listings ?? (await getListings(locale));
  return docs.map((a) => ({
    id: a.id,
    slug: a.slug,
    name: a.name,
    subCity: a.subCity ?? null,
    lat: a.lat,
    lng: a.lng,
    zoom: a.zoom,
    landmarkHint: a.landmarkHint ?? null,
    count: all.filter((l) => l.area?.slug === a.slug).length,
  }));
}

export async function getCategories(locale: Locale, listings?: Listing[]): Promise<CategoryInfo[]> {
  const docs = await readCategoryDocs(locale);
  const all = listings ?? (await getListings(locale));
  return docs.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    group: c.group as "business" | "community",
    icon: c.icon,
    count: all.filter((l) => l.category.slug === c.slug).length,
  }));
}

export { externalUrl, telHref } from "./links";

/**
 * The place in Google Maps: the owner's own Maps link when they gave one (it opens
 * their listing, with reviews and photos), otherwise a pin at the coordinates,
 * otherwise a search by name.
 */
/** A name search for a place without a pin: "<name> <area> Addis Ababa". */
const nameQuery = (l: { name: string; area?: { name: string } | null }) =>
  encodeURIComponent(`${l.name} ${l.area?.name ?? ""} Addis Ababa`.replace(/\s+/g, " "));

export function googleMapsUrl(l: Pick<Listing, "lat" | "lng" | "name" | "mapsLink"> & { area?: { name: string } | null }) {
  if (l.mapsLink && /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps)/i.test(l.mapsLink)) return l.mapsLink;
  return l.lat != null && l.lng != null
    ? `https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${nameQuery(l)}`;
}

export function directionsUrl(l: Pick<Listing, "lat" | "lng" | "name"> & { area?: { name: string } | null }) {
  return l.lat != null && l.lng != null
    ? `https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${nameQuery(l)}`;
}
