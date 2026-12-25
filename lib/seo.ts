import type { Metadata } from "next";
import { site } from "@/data/site";
import type { Locale } from "@/data/content";

/** The public address (also the base for relative image and canonical URLs). */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bulbula-directory.vercel.app";

export const brand = (locale: Locale) => (locale === "am" ? site.nameAm : site.nameEn);

/**
 * Canonical and language links for a page (`path` after the locale, "" for home). A child
 * page's `alternates` replaces the layout's, so every page passes its own.
 */
export function alternates(locale: Locale, path: string): Metadata["alternates"] {
  return {
    canonical: `/${locale}${path}`,
    languages: { en: `/en${path}`, am: `/am${path}`, "x-default": `/en${path}` },
  };
}

/** The site's share card, for pages that set their own Open Graph title (and so lose the inherited one). */
export function ogImages(locale: Locale) {
  return [{ url: `/${locale}/og.png`, width: 1200, height: 630, alt: brand(locale) }];
}

/**
 * Where a place is, without saying the area twice: landmarks often already end in the area's
 * name ("93 Mazoria, Bole Bulbula").
 */
export function placeLine(where: string | null | undefined, locale: Locale, areaName?: string | null) {
  const city = locale === "am" ? "አዲስ አበባ" : "Addis Ababa";
  const sep = locale === "am" ? "፣ " : ", ";
  const area = areaName ? `${areaName}${sep}${city}` : city;
  if (!where) return area;
  const named = areaName && where.toLowerCase().includes(areaName.toLowerCase().split(" ").pop()!);
  return named ? `${where}${sep}${city}` : `${where}${sep}${area}`;
}

/** Search-result and link-preview text, trimmed to what Google shows (~160 characters). */
export function clip(text: string, max = 158) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).replace(/[\s,;:—–-]+\S*$/, "")}…`;
}
