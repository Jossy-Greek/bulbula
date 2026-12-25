import { Suspense } from "react";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import DirectoryBrowser from "@/components/DirectoryBrowser";
import BusinessCard from "@/components/BusinessCard";
import CategoryLinks from "@/components/CategoryLinks";
import { alternates, ogImages } from "@/lib/seo";
import { getContent, isLocale } from "@/data/content";
import { getAreas, getCategories, getListings, toCard } from "@/lib/directory";

// Admin edits refresh this at once (lib/revalidate.ts); the daily refresh is only a fallback,
// kept long so the database (billed while awake) can sleep between edits.
export const revalidate = 86400;

export async function generateMetadata({ params }: PageProps<"/[locale]/businesses">) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const c = getContent(locale);
  return {
    title: c.listPage.title,
    description: c.meta.businesses,
    alternates: alternates(locale, "/businesses"),
    openGraph: { images: ogImages(locale), title: c.listPage.title, description: c.meta.businesses },
  };
}

export default async function BusinessesPage({ params }: PageProps<"/[locale]/businesses">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const c = getContent(locale);
  const listings = await getListings(locale);
  const categories = await getCategories(locale, listings);
  const areas = await getAreas(locale, listings);
  // The page carries the first cards; the browser loads every place from /{locale}/cards.json.
  const cards = listings.slice(0, 24).map(toCard);
  return (
    <>
      <Nav c={c} />
      <PageHero eyebrow={c.listPage.eyebrow} title={c.listPage.title} intro={c.listPage.intro} />
      <main id="main" tabIndex={-1} className="py-10 sm:py-14">
        <div className="container-x">
          {/* The browser reads ?q= and ?c= from the URL, which needs a Suspense boundary on a static page. */}
          {/* Until the browser takes over, the first places are plain HTML: search engines and slow phones see them. */}
          <Suspense
            fallback={
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cards.slice(0, 24).map((l) => (
                  <BusinessCard key={l.slug} l={l} c={{ locale, ui: c.ui }} />
                ))}
              </ul>
            }
          >
            <DirectoryBrowser initial={cards} total={listings.length} categories={categories} areas={areas} c={{ locale, ui: c.ui }} />
          </Suspense>
          <CategoryLinks locale={locale} categories={categories} title={c.categoryPage.browse} />
        </div>
      </main>
      <Footer c={c} />
    </>
  );
}
