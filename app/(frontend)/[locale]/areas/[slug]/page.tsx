import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import BusinessCard from "@/components/BusinessCard";
import CategoryLinks from "@/components/CategoryLinks";
import DirectoryBrowser from "@/components/DirectoryBrowser";
import RememberArea from "@/components/RememberArea";
import { SITE_URL, alternates, ogImages } from "@/lib/seo";
import { localeHref } from "@/lib/href";
import { getContent, isLocale, locales } from "@/data/content";
import { getAreas, getCategories, getListings, toCard } from "@/lib/directory";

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
  return { title: d.area.name, description, alternates: alternates(d.locale, `/areas/${d.area.slug}`), openGraph: { images: ogImages(d.locale), title: d.area.name, description } };
}

export default async function AreaPage({ params }: PageProps<"/[locale]/areas/[slug]">) {
  const { locale: rawLocale, slug } = await params;
  const d = await load(rawLocale, slug);
  if (!d) notFound();
  const { locale, area, areas, places, categories } = d;
  const c = getContent(locale);
  const t = c.areaPage;
  const f = (s: string) => fill(s, area, places.length);
  // The first cards in the HTML; the browser loads every place from /{locale}/cards.json.
  const cards = places.slice(0, 24).map(toCard);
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
      <RememberArea slug={area.slug} />
      <PageHero eyebrow={f(t.eyebrow)} title={area.name} intro={[f(t.intro), hint(area.landmarkHint, locale)].filter(Boolean).join(" ")} />
      <main id="main" tabIndex={-1}>
        {/* The businesses first, with category, open-now and near-me filters and the map, all inside this area. */}
        <section className="py-10 sm:py-14">
          <div className="container-x">
            <Suspense
              fallback={
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {cards.slice(0, 24).map((l) => (
                    <BusinessCard key={l.slug} l={l} c={{ locale, ui: c.ui }} />
                  ))}
                </ul>
              }
            >
              <DirectoryBrowser initial={cards} total={places.length} categories={categories} areas={areas} c={{ locale, ui: c.ui }} fixedArea={area.slug} />
            </Suspense>
            <CategoryLinks locale={locale} categories={categories} title={f(t.browse)} base={`/areas/${area.slug}`} />
          </div>
        </section>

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
