import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin } from "lucide-react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import SectionHeader from "@/components/SectionHeader";
import BusinessCard from "@/components/BusinessCard";
import CategoryIcon from "@/components/CategoryIcon";
import MapLoader from "@/components/MapLoader";
import { SITE_URL, alternates } from "@/lib/seo";
import { localeHref } from "@/lib/href";
import { getContent, isLocale, locales } from "@/data/content";
import { getAreas, getCategories, getListings, googleMapsUrl, toCard } from "@/lib/directory";

// Admin edits refresh this at once (lib/revalidate.ts); the daily refresh is only a fallback.
export const revalidate = 86400;

/** One page per area ("Tulu Dimtu"): its categories, its map and its places; the full list is /businesses?a=. */
export async function generateStaticParams() {
  const params = [];
  for (const locale of locales) {
    for (const a of await getAreas(locale)) if (a.count > 0) params.push({ locale, slug: a.slug });
  }
  return params;
}

async function load(locale: string, slug: string) {
  if (!isLocale(locale)) return null;
  const listings = await getListings(locale);
  const areas = (await getAreas(locale, listings)).filter((a) => a.count > 0);
  const area = areas.find((a) => a.slug === slug);
  if (!area) return null;
  const places = listings.filter((l) => l.area?.slug === slug);
  const categories = (await getCategories(locale, places)).filter((x) => x.count > 0);
  return { locale, area, areas, places, categories };
}

const fill = (s: string, a: { name: string; subCity: string | null }, n: number) =>
  s.replace("{a}", a.name).replace("{s}", a.subCity ?? "").replace("{n}", String(n)).replace(/^ · /, "");

/** The admin's landmark hint ("near Tulu Dimtu roundabout") as a sentence. */
function hint(raw: string | null, locale: string) {
  const h = raw?.trim();
  if (!h) return null;
  if (locale === "am") return /[።!?]$/.test(h) ? h : `${h}።`;
  return `${h[0].toUpperCase()}${h.slice(1)}${/[.!?]$/.test(h) ? "" : "."}`;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/areas/[slug]">) {
  const { locale, slug } = await params;
  const d = await load(locale, slug);
  if (!d) return {};
  const t = getContent(d.locale).areaPage;
  const description = fill(t.description, d.area, d.places.length);
  return { title: d.area.name, description, alternates: alternates(d.locale, `/areas/${d.area.slug}`), openGraph: { title: d.area.name, description } };
}

export default async function AreaPage({ params }: PageProps<"/[locale]/areas/[slug]">) {
  const { locale: rawLocale, slug } = await params;
  const d = await load(rawLocale, slug);
  if (!d) notFound();
  const { locale, area, areas, places, categories } = d;
  const c = getContent(locale);
  const t = c.areaPage;
  const f = (s: string) => fill(s, area, places.length);
  const listHref = `${localeHref(locale, "/businesses")}?a=${area.slug}`;
  const points = places
    .filter((l) => l.lat != null && l.lng != null)
    .map((l) => ({ slug: l.slug, name: l.name, category: l.category.name, group: l.category.group, claimed: l.claimed, lat: l.lat!, lng: l.lng!, mapsUrl: googleMapsUrl(l), area: l.area?.slug }));
  // A first look: places with a photo, a phone or hours first, one per category where possible.
  const score = (l: (typeof places)[number]) => (l.photo ? 0 : 2) + (l.phone || l.hours ? 0 : 1);
  const pool = [...places].sort((a, b) => score(a) - score(b));
  const showcase: typeof places = [];
  const seen = new Set<string>();
  for (const l of pool) if (showcase.length < 6 && !seen.has(l.category.slug)) { showcase.push(l); seen.add(l.category.slug); }
  for (const l of pool) if (showcase.length < 6 && !showcase.includes(l)) showcase.push(l);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: `${area.name}, Addis Ababa`,
    url: `${SITE_URL}/${locale}/areas/${area.slug}`,
    geo: { "@type": "GeoCoordinates", latitude: area.lat, longitude: area.lng },
    containedInPlace: { "@type": "City", name: "Addis Ababa" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Nav c={c} />
      <PageHero eyebrow={f(t.eyebrow)} title={area.name} intro={[f(t.intro), hint(area.landmarkHint, locale)].filter(Boolean).join(" ")}>
        <div className="rise rise-4 mt-7 flex flex-wrap gap-3">
          <Link href={listHref} prefetch={false} className="btn btn-marigold">
            {f(t.all)} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </PageHero>
      <main>
        <section className="py-14 sm:py-20">
          <div className="container-x">
            <SectionHeader eyebrow={c.categoriesSection.eyebrow} title={f(t.categories)} locale={locale} />
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {categories.map((x) => (
                <li key={x.slug}>
                  <Link href={`${listHref}&c=${x.slug}`} prefetch={false} className="tile group flex h-full flex-col gap-3 p-4">
                    <span className={`icon-badge transition-[transform,background-color] group-hover:-rotate-6 group-hover:scale-110 ${x.group === "community" ? "bg-river text-white" : "bg-tint text-teal-text group-hover:bg-marigold group-hover:text-ink"}`}>
                      <CategoryIcon name={x.icon} />
                    </span>
                    <span className="font-display text-[15px] font-extrabold leading-snug text-river">{x.name}</span>
                    <span className="mt-auto text-xs text-muted">{x.count === 1 ? c.ui.resultOne : c.ui.results.replace("{n}", String(x.count))}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>


        <section className="py-14 sm:py-20">
          <div className="container-x">
            <SectionHeader eyebrow={c.newest.eyebrow} title={f(t.places)} link={{ label: f(t.all), href: `/businesses?a=${area.slug}` }} locale={locale} />
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {showcase.map((l) => (
                <BusinessCard key={l.id} l={toCard(l)} c={{ locale, ui: c.ui }} />
              ))}
            </ul>
          </div>
        </section>

        {points.length ? (
          <section className="border-y border-border bg-raised py-14 sm:py-20">
            <div className="container-x">
              <SectionHeader eyebrow={c.mapSection.eyebrow} title={f(t.map)} locale={locale} />
              <MapLoader points={points} locale={locale} detailsLabel={c.ui.details} mapsLabel={c.ui.openInMaps} fit />
              <p className="mt-2 text-xs text-muted">{c.ui.osmCredit}</p>
            </div>
          </section>
        ) : null}

        {areas.length > 1 ? (
          <section className="border-t border-border py-12">
            <div className="container-x">
              <h2 className="font-display text-2xl font-extrabold text-river">{t.other}</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {areas
                  .filter((a) => a.slug !== area.slug)
                  .map((a) => (
                    <li key={a.slug}>
                      <Link href={localeHref(locale, `/areas/${a.slug}`)} prefetch={false} className="chip">
                        <MapPin className="h-4 w-4 text-teal-text" aria-hidden="true" /> {a.name} <span className="text-xs text-muted">{a.count}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          </section>
        ) : null}
      </main>
      <Footer c={c} />
    </>
  );
}
