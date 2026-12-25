import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import AreaCards from "@/components/AreaCards";
import { alternates, ogImages } from "@/lib/seo";
import { getContent, isLocale } from "@/data/content";
import { getAreas, getListings } from "@/lib/directory";

export const revalidate = 86400;

export async function generateMetadata({ params }: PageProps<"/[locale]/areas">) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getContent(locale).areasPage;
  return { title: t.title, description: t.description, alternates: alternates(locale, "/areas"), openGraph: { images: ogImages(locale), title: t.title, description: t.description } };
}

/** Every area of Addis Ababa on the directory; each card opens /areas/[slug]. */
export default async function AreasPage({ params }: PageProps<"/[locale]/areas">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const c = getContent(locale);
  const listings = await getListings(locale);
  const areas = (await getAreas(locale, listings)).filter((a) => a.count > 0);
  return (
    <>
      <Nav c={c} />
      <PageHero eyebrow={c.areasSection.eyebrow} title={c.areasPage.title} intro={c.areasPage.intro} />
      <main id="main" tabIndex={-1} className="py-12 sm:py-16">
        <div className="container-x">
          <AreaCards areas={areas} listings={listings} c={c} locale={locale} />
        </div>
      </main>
      <Footer c={c} />
    </>
  );
}
