"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { List, LocateFixed, Map as MapIcon, Search, X } from "lucide-react";
import BusinessCard from "./BusinessCard";
import CategoryIcon from "./CategoryIcon";
import MapLoader from "./MapLoader";
import { isOpen, useMinute } from "./OpenBadge";
import type { Content } from "@/data/content";
import type { AreaInfo, CardListing, CategoryInfo } from "@/lib/directory";
import { byName } from "@/lib/sort";
import { readArea, saveArea } from "@/lib/area-pref";
import { track } from "@/lib/track";
import { matchesQuery } from "@/lib/search";
import { useCards } from "@/lib/cards-client";
import { metres } from "@/lib/geo";
import { localeHref } from "@/lib/href";
import Link from "next/link";

function matches(l: CardListing, q: string) {
  return matchesQuery(`${l.name} ${l.category.name} ${l.area?.name ?? ""} ${l.landmark ?? ""} ${l.address ?? ""} ${l.description ?? ""}`, q);
}


const chip = (on: boolean) =>
  `chip ${on ? "is-on" : ""}`;

/**
 * Search, filters and the list + map view. Patterns from Google Maps, Yelp and
 * Airbnb: an "Open now" filter, "Near me" sorting, a sticky map beside the list
 * that shows exactly the filtered places (hovering a card lights its pin), and
 * a Map/List switch on phones. Query, area, category and "open now" live in the URL
 * (?q=&a=&c=&open=1) so a filtered view can be shared.
 * The page sends only its first cards (`initial`); every place arrives once from /{locale}/cards.json.
 */
export default function DirectoryBrowser({
  initial,
  total,
  categories,
  areas = [],
  c,
  fixedArea,
}: {
  /** The first cards of this view, in the page's HTML. */
  initial: CardListing[];
  /** How many places this view has in all (shown until the full list arrives). */
  total: number;
  categories: CategoryInfo[];
  areas?: AreaInfo[];
  c: Pick<Content, "locale" | "ui">;
  /** On an area's own page: always that area, and no area chips. */
  fixedArea?: string;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const all = useCards(c.locale);
  const ready = all !== null;
  const listings = useMemo(() => (all ? (fixedArea ? all.filter((l) => l.area?.slug === fixedArea) : all) : initial), [all, fixedArea, initial]);
  const [q, setQ] = useState(params.get("q") ?? "");
  const [cat, setCat] = useState(params.get("c") ?? "");
  const [area, setArea] = useState(fixedArea ?? params.get("a") ?? "");
  const [openOnly, setOpenOnly] = useState(params.get("open") === "1");
  const [me, setMe] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState<"idle" | "busy" | "failed">("idle");
  const [active, setActive] = useState<string | null>(null);
  const [view, setView] = useState<"list" | "map">("list");
  const [sort, setSort] = useState<"recommended" | "az">("recommended");
  const PAGE = 24;
  const minute = useMinute(); // re-filter "open now" as the clock moves
  const mapBox = useRef<HTMLDivElement>(null);

  const sync = (next: { q?: string; a?: string; c?: string; open?: boolean }) => {
    const v = { q, a: area, c: cat, open: openOnly, ...next };
    const sp = new URLSearchParams();
    if (v.q) sp.set("q", v.q);
    if (v.a && !fixedArea) sp.set("a", v.a);
    if (v.c) sp.set("c", v.c);
    if (v.open) sp.set("open", "1");
    router.replace(`?${sp.toString()}`, { scroll: false });
  };

  const locate = () => {
    if (me) return setMe(null);
    if (!("geolocation" in navigator)) return setLocating("failed");
    setLocating("busy");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMe({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating("idle");
      },
      () => setLocating("failed"),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  };

  const shown = useMemo(() => {
    const list = listings
      .filter((l) => (!area || l.area?.slug === area) && (!cat || l.category.slug === cat) && (!q.trim() || matches(l, q)) && (!openOnly || (minute !== null && isOpen(l.hoursSpec))))
      .map((l) => ({ l, d: me && l.lat != null && l.lng != null ? metres(me, { lat: l.lat, lng: l.lng }) : null }));
    if (me) list.sort((a, b) => (a.d ?? Infinity) - (b.d ?? Infinity));
    else if (sort === "az") list.sort((a, b) => byName(a.l.name, b.l.name));
    return list;
  }, [listings, q, area, cat, openOnly, me, minute, sort]);

  // Show the first page; any change of filters starts again from one page.
  const filterKey = `${q}|${area}|${cat}|${openOnly}|${Boolean(me)}|${sort}`;
  const [page, setPage] = useState({ key: filterKey, n: PAGE });
  const limit = page.key === filterKey ? page.n : PAGE;
  const visible = shown.slice(0, limit);

  // Analytics: a search counts once typing settles (with its result count, so
  // searches that find nothing show up as gaps); a category pick counts at once.
  const settledQ = q.trim();
  useEffect(() => {
    if (settledQ.length < 2) return;
    const t = setTimeout(() => track({ type: "search", query: settledQ, results: shown.length }), 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- count the result size at the time the query settles
  }, [settledQ]);
  useEffect(() => {
    if (cat) track({ type: "filter", query: cat });
  }, [cat]);
  useEffect(() => {
    if (area) track({ type: "filter", query: `area:${area}` });
  }, [area]);
  // The whole-city list opens on the visitor's remembered area, unless the link already says which.
  useEffect(() => {
    if (fixedArea || params.get("a") !== null) return;
    const saved = readArea();
    if (saved && saved !== "all" && areas.some((x) => x.slug === saved && x.count > 0)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
      setArea(saved);
      sync({ a: saved });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, []);

  const points = shown
    .filter(({ l }) => l.lat != null && l.lng != null)
    .map(({ l }) => ({ slug: l.slug, name: l.name, category: l.category.name, group: l.category.group, claimed: l.claimed, lat: l.lat!, lng: l.lng!, mapsUrl: l.mapsUrl, area: l.area?.slug }));
  // Category counts follow the chosen area.
  const inArea = area ? listings.filter((l) => l.area?.slug === area) : listings;
  const used = categories
    .map((x) => ({ ...x, count: area && ready && !fixedArea ? inArea.filter((l) => l.category.slug === x.slug).length : x.count }))
    .filter((x) => x.count > 0);
  const shownAreas = areas.filter((x) => x.count > 0);
  const chosenArea = areas.find((x) => x.slug === area);
  const filtered = Boolean((area && !fixedArea) || cat || q || openOnly || me);
  const clearAll = () => {
    setQ("");
    if (!fixedArea) setArea("");
    setCat("");
    setOpenOnly(false);
    setMe(null);
    sync({ q: "", a: "", c: "", open: false });
  };

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <label className="relative block flex-1 lg:max-w-xl">
          <span className="sr-only">{c.ui.search}</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              sync({ q: e.target.value });
            }}
            placeholder={c.ui.searchShort}
            className="field h-13 text-[16px]"
            style={{ paddingLeft: "3rem" }}
          />
        </label>
        {/* An h2 so the cards' h3 headings follow in order (h1 → h2 → h3). */}
        <h2 className="text-sm font-semibold text-muted" aria-live="polite">
          {shown.length === 1 && ready ? c.ui.resultOne : c.ui.results.replace("{n}", String(ready || filtered ? shown.length : total))}
        </h2>
      </div>

      <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        <button
          type="button"
          aria-pressed={openOnly}
          onClick={() => {
            setOpenOnly(!openOnly);
            sync({ open: !openOnly });
          }}
          className={chip(openOnly)}
        >
          <span className={`h-2 w-2 rounded-full ${openOnly ? "bg-[#7ee2a8]" : "bg-[#1e8a4c]"}`} aria-hidden="true" /> {c.ui.openNow}
        </button>
        <button type="button" aria-pressed={Boolean(me)} onClick={locate} className={chip(Boolean(me))}>
          <LocateFixed className="h-4 w-4" aria-hidden="true" /> {locating === "busy" ? c.ui.locating : c.ui.nearMe}
        </button>
        {locating === "failed" ? (
          <span role="status" className="self-center text-sm text-[#a3321f]">
            {c.ui.noLocation}
          </span>
        ) : null}
      </div>

      {shownAreas.length > 1 && !fixedArea ? (
        <ul className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0" aria-label={c.ui.area}>
          <li>
            <button
              type="button"
              onClick={() => {
                setArea("");
                saveArea("all");
                sync({ a: "" });
              }}
              aria-pressed={!area}
              className={chip(!area)}
            >
              {c.ui.allAreas}
            </button>
          </li>
          {shownAreas.map((x) => (
            <li key={x.slug}>
              <button
                type="button"
                onClick={() => {
                  const next = area === x.slug ? "" : x.slug;
                  setArea(next);
                  saveArea(next || "all");
                  // A category with no places in the new area would leave an empty list.
                  const keepCat = !cat || listings.some((l) => l.category.slug === cat && (!next || l.area?.slug === next));
                  if (!keepCat) setCat("");
                  sync({ a: next, ...(keepCat ? {} : { c: "" }) });
                }}
                aria-pressed={area === x.slug}
                className={chip(area === x.slug)}
              >
                {x.name}
                <span className={`text-xs ${area === x.slug ? "text-white/70" : "text-muted"}`}>{x.count}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <ul className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Categories">
        <li>
          <button
            type="button"
            onClick={() => {
              setCat("");
              sync({ c: "" });
            }}
            aria-pressed={!cat}
            className={chip(!cat)}
          >
            {c.ui.all}
          </button>
        </li>
        {used.map((x) => (
          <li key={x.slug}>
            <button
              type="button"
              onClick={() => {
                const next = cat === x.slug ? "" : x.slug;
                setCat(next);
                sync({ c: next });
              }}
              aria-pressed={cat === x.slug}
              className={chip(cat === x.slug)}
            >
              <CategoryIcon name={x.icon} className="h-4 w-4" /> {x.name}
              <span className={`text-xs ${cat === x.slug ? "text-white/70" : "text-muted"}`}>{x.count}</span>
            </button>
          </li>
        ))}
        {filtered ? (
          <li>
            <button
              type="button"
              aria-label="Clear filters"
              onClick={clearAll}
              className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-muted ring-1 ring-border hover:text-river"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        ) : null}
      </ul>

      <div className="mt-6 pb-20 lg:grid lg:pb-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-6">
        <div className={view === "map" ? "hidden lg:block" : ""}>
          {shown.length ? (
            <>
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-sm text-muted">{c.ui.showing.replace("{n}", String(visible.length)).replace("{t}", String(ready || filtered ? shown.length : total))}</p>
                {!me ? (
                  <div className="inline-flex rounded-2xl border-2 border-b-4 border-border bg-raised p-1" role="group" aria-label="Sort">
                    {(["recommended", "az"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={sort === k}
                        onClick={() => setSort(k)}
                        className={`h-9 rounded-lg px-3 text-[13px] font-semibold ${sort === k ? "bg-river text-white" : "text-muted hover:text-river"}`}
                      >
                        {k === "recommended" ? c.ui.sortRecommended : c.ui.sortAZ}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              {sort === "recommended" && !me ? <p className="-mt-1 mb-3 text-xs text-muted">{c.ui.sortHint}</p> : null}
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {visible.map(({ l, d }) => (
                  <BusinessCard key={l.id} l={l} c={c} distance={d} active={active === l.slug} onActive={setActive} />
                ))}
              </ul>
              {shown.length > limit ? (
                <button
                  type="button"
                  onClick={() => setPage({ key: filterKey, n: limit + PAGE })}
                  className="btn btn-outline mt-5 w-full justify-center"
                >
                  {c.ui.showMore} ({shown.length - limit})
                </button>
              ) : null}
            </>
          ) : (
            <div className="card border-dashed p-8 text-center">
              <p className="text-muted">{c.ui.noResults}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={clearAll}
                >
                  {c.ui.clearFilters}
                </button>
                <Link href={localeHref(c.locale, "/add")} className="btn btn-river">
                  {c.ui.addIt}
                </Link>
              </div>
            </div>
          )}
        </div>
        <div ref={mapBox} className={`${view === "map" ? "block" : "hidden"} scroll-mt-20 lg:block`}>
          <div className="lg:sticky lg:top-[88px]">
            <MapLoader
              points={points}
              locale={c.locale}
              detailsLabel={c.ui.details}
              mapsLabel={c.ui.openInMaps}
              activeSlug={active}
              fit
              center={chosenArea ? { lat: chosenArea.lat, lng: chosenArea.lng } : undefined}
              zoom={chosenArea?.zoom}
              height="calc(100svh - 120px)"
            />
            <p className="mt-2 text-xs text-muted">{c.ui.osmCredit}</p>
          </div>
        </div>
      </div>

      {/* Phones: one view at a time, switched by a floating pill (Airbnb / Google Maps pattern). */}
      <button
        type="button"
        onClick={() => {
          const next = view === "list" ? "map" : "list";
          setView(next);
          // Bring the map (or the top of the list) under the filters into view.
          requestAnimationFrame(() => (next === "map" ? mapBox.current : document.querySelector("main"))?.scrollIntoView({ behavior: "smooth", block: "start" }));
        }}
        className="btn btn-river fixed bottom-5 left-1/2 z-[900] -translate-x-1/2 rounded-full px-6 lg:hidden"
      >
        {view === "list" ? (
          <>
            <MapIcon className="h-4 w-4" aria-hidden="true" /> {c.ui.showMap}
          </>
        ) : (
          <>
            <List className="h-4 w-4" aria-hidden="true" /> {c.ui.showList}
          </>
        )}
      </button>
    </div>
  );
}
