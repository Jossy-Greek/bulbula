import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import BusinessCard from "@/components/BusinessCard";
import CategoryLinks from "@/components/CategoryLinks";
import { SITE_URL, alternates, ogImages } from "@/lib/seo";
import { localeHref } from "@/lib/href";
import { getContent, isLocale, locales } from "@/data/content";
import { getAreas, getCategories, getListings, toCard } from "@/lib/directory";

export const revalidate = 86400;

/**
 * "Pharmacies in Tulu Dimtu": one page per area and category with places, so that search has a
 * page with its own title and address to land on (the list's ?a=&c= filters share one title).
 */
export async function generateStaticParams() {
  const params = [];
  for (const locale of locales) {
    const listings = await getListings(locale);
    for (const a of await getAreas(locale, listings)) {
      const inArea = listings.filter((l) => l.area?.slug === a.slug);
      for (const x of await getCategories(locale, inArea)) if (x.count > 0) params.push({ locale, slug: a.slug, category: x.slug });
    }
  }
  return params;
}

async function load(locale: string, slug: string, catSlug: string) {
  if (!isLocale(locale)) return null;
  const listings = await getListings(locale);
  const area = (await getAreas(locale, listings)).find((a) => a.slug === slug && a.count > 0);
  if (!area) return null;
  const inArea = listings.filter((l) => l.area?.slug === slug);
  const categories = (await getCategories(locale, inArea)).filter((x) => x.count > 0);
  const category = categories.find((x) => x.slug === catSlug);
  if (!category) return null;
  return { locale, area, categories, category, places: inArea.filter((l) => l.category.slug === catSlug) };
}

type Loaded = NonNullable<Awaited<ReturnType<typeof load>>>;
const filler = (d: Loaded) => (s: string) => s.replace("{a}", d.area.name).replace("{c}", d.category.name).replace("{n}", String(d.places.length));

export async function generateMetadata({ params }: PageProps<"/[locale]/areas/[slug]/[category]">) {
  const { locale, slug, category } = await params;
  const d = await load(locale, slug, category);
  if (!d) return {};
  const t = getContent(d.locale).areaPage;
  const f = filler(d);
  const title = f(t.catTitle);
  const description = f(t.catDescription);
  return { title, description, alternates: alternates(d.locale, `/areas/${d.area.slug}/${d.category.slug}`), openGraph: { images: ogImages(d.locale), title, description } };
}

export default async function AreaCategoryPage({ params }: PageProps<"/[locale]/areas/[slug]/[category]">) {
  const { locale: raw, slug, category: catSlug } = await params;
  const d = await load(raw, slug, catSlug);
  if (!d) notFound();
  const { locale, area, categories, category, places } = d;
  const c = getContent(locale);
  const t = c.areaPage;
  const f = filler(d);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: f(t.catTitle),
    itemListElement: places.map((l, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/${locale}/b/${l.slug}`, name: l.name })),
  };
  return (
    <>
      <Nav c={c} />
      <PageHero eyebrow={area.name} title={f(t.catTitle)} intro={f(t.catIntro)} />
      <main id="main" tabIndex={-1} className="py-10 sm:py-14">
        <div className="container-x">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {places.map((l) => (
              <BusinessCard key={l.slug} l={toCard(l)} c={{ locale, ui: c.ui }} />
            ))}
          </ul>
          <p className="mt-8">
            <Link href={localeHref(locale, `/areas/${area.slug}`)} className="action-link">
              {f(t.catAll)}
            </Link>
          </p>
          <CategoryLinks locale={locale} categories={categories} title={f(t.browse)} current={category.slug} base={`/areas/${area.slug}`} />
        </div>
      </main>
      <Footer c={c} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
