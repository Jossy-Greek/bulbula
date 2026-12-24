"use client";

import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Clock, Map as MapIcon, MapPin, Navigation2, Phone, Plus, Sparkles, Tag } from "lucide-react";
import OpenBadge from "./OpenBadge";
import { parseHours } from "@/lib/hours";
import { telHref } from "@/lib/links";
import { formatDistance } from "@/lib/geo";
import CategoryIcon from "./CategoryIcon";
import type { Content } from "@/data/content";
import type { CardListing } from "@/lib/directory";
import { localeHref } from "@/lib/href";


/**
 * One listing in a grid. The name is a stretched link, so the whole card opens
 * the detail page; the Call / Google Maps buttons sit above it (z-10), as on
 * Google Maps result cards. In the list+map view, hovering a card highlights
 * its pin (onActive).
 */
export default function BusinessCard({
  l,
  c,
  distance,
  active = false,
  onActive,
}: {
  l: CardListing;
  c: Pick<Content, "locale" | "ui">;
  distance?: number | null;
  active?: boolean;
  onActive?: (slug: string | null) => void;
}) {
  const parseable = Boolean(parseHours(l.hoursSpec));
  return (
    <li
      data-slug={l.slug}
      onMouseEnter={onActive ? () => onActive(l.slug) : undefined}
      onMouseLeave={onActive ? () => onActive(null) : undefined}
      className={`tile group relative flex flex-col overflow-hidden ${active ? "border-teal! ring-2 ring-teal/30" : ""}`}
    >
      {l.photo ? (
        <div className="photo-shimmer relative aspect-[16/9]">
          <Image src={l.photo.url} alt={l.photo.alt} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3">
          <span className={`icon-badge ${l.category.group === "community" ? "bg-river text-white" : "bg-tint text-teal-text"}`}>
            <CategoryIcon name={l.category.icon} />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-[17px] font-extrabold leading-snug text-river">
              <Link href={localeHref(c.locale, `/b/${l.slug}`)} className="after:absolute after:inset-0">
                {l.name}
              </Link>
            </h3>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[13px] text-muted">
              {l.category.name}
            </p>
          </div>
          {l.claimed ? (
            <BadgeCheck className="ml-auto h-5 w-5 flex-none text-teal" aria-label={c.ui.verified} />
          ) : null}
        </div>
        {l.featured ? (
          <p className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-marigold px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-river">
            <Sparkles className="h-3 w-3" aria-hidden="true" /> {c.ui.featured}
          </p>
        ) : null}
        {l.offer ? (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-marigold-soft/60 px-3 py-2 text-[13px] font-semibold text-ink">
            <Tag className="mt-0.5 h-3.5 w-3.5 flex-none text-river" aria-hidden="true" />
            <span>
              <span className="sr-only">{c.ui.offerLabel}: </span>
              {l.offer}
            </span>
          </p>
        ) : null}
        {/* An auto-written line ("Banks — Bulbula.") only repeats the card; show the place's own words only. */}
        {l.description && !l.generated ? <p className="mt-3 line-clamp-2 text-[14px] leading-relaxed text-ink/85">{l.description}</p> : null}
        <ul className="mt-auto space-y-1.5 pt-4 text-[13px] text-muted">
          {l.landmark || l.area ? (
            <li className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 flex-none text-teal" aria-hidden="true" /> <span className="truncate">{whereLine(l.landmark, l.area?.name)}</span>
            </li>
          ) : null}
          {l.hours ? (
            <li className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 flex-none text-teal" aria-hidden="true" />
              {parseable ? <OpenBadge spec={l.hoursSpec} ui={c.ui} /> : <span className="truncate">{l.hours}</span>}
            </li>
          ) : null}
          {distance != null ? (
            <li className="flex items-center gap-2">
              <Navigation2 className="h-3.5 w-3.5 flex-none text-teal" aria-hidden="true" /> {c.ui.away.replace("{d}", formatDistance(distance))}
            </li>
          ) : null}
          {l.phone ? (
            <li className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 flex-none text-teal" aria-hidden="true" /> {l.phone}
            </li>
          ) : null}
        </ul>
        {/* Few details yet (most research leads): ask the owner, instead of leaving the card bare. */}
        {!l.claimed && !l.phone && !l.hours && l.category.group === "business" ? (
          <Link href={`${localeHref(c.locale, "/add")}?claim=${l.slug}`} className="relative z-10 mt-4 inline-flex min-h-11 w-fit items-center gap-1.5 rounded-full bg-marigold-soft/70 px-3.5 text-[13px] font-semibold text-river transition-colors hover:bg-marigold">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> {c.ui.addPhone}
          </Link>
        ) : null}
        <div className="relative z-10 mt-4 flex flex-wrap items-center gap-2 border-t-2 border-border pt-3">
          {l.phone ? (
            <a href={telHref(l.phone)} className="btn btn-soft">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" /> {c.ui.call}
            </a>
          ) : null}
          <a href={l.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-soft">
            <MapIcon className="h-3.5 w-3.5" aria-hidden="true" /> Google Maps
          </a>
          {/* One status only: the tick (claimed) above, or this. Unclaimed-but-checked places say nothing; their page invites a claim. */}
          {l.unconfirmed && !l.claimed ? (
            // Quiet on purpose: most research listings carry it, so a loud badge would be noise. The page explains it.
            <span className="ml-auto text-[11.5px] text-muted">{c.ui.unconfirmed}</span>
          ) : null}
        </div>
      </div>
    </li>
  );
}

/** "Near 93 Mazoriya · Bole Bulbula", without repeating an area the landmark already names. */
function whereLine(landmark: string | null, area: string | null | undefined) {
  if (!area) return landmark ?? "";
  if (!landmark) return area;
  return landmark.toLowerCase().includes(area.toLowerCase().split(" ").pop()!) ? landmark : `${landmark} · ${area}`;
}
