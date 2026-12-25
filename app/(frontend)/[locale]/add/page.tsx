import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import AddForm from "@/components/AddForm";
import { alternates, ogImages } from "@/lib/seo";
import { getContent, isLocale } from "@/data/content";
import OwnerProof from "@/components/OwnerProof";
import { getProof } from "@/lib/proof";
import { getAreas, getCategories, getListing, getListings } from "@/lib/directory";

// Reads ?claim=, so it renders per request.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/add">) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const c = getContent(locale);
  return {
    title: c.addPage.title,
    description: c.meta.add,
    alternates: alternates(locale, "/add"),
    openGraph: { images: ogImages(locale), title: c.addPage.title, description: c.meta.add },
  };
}

export default async function AddPage({ params, searchParams }: PageProps<"/[locale]/add">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const c = getContent(locale);
  const sp = await searchParams;
  const claimSlug = typeof sp.claim === "string" ? sp.claim : undefined;
  const listings = await getListings(locale);
  const categories = await getCategories(locale, listings);
  const areas = await getAreas(locale, listings);
  const proof = await getProof();
  const claimed = claimSlug ? await getListing(claimSlug, locale) : null;
  const claim = claimed
    ? { slug: claimed.slug, name: claimed.name, categoryId: categories.find((x) => x.slug === claimed.category.slug)?.id, areaId: areas.find((x) => x.slug === claimed.area?.slug)?.id }
    : undefined;
  return (
    <>
      <Nav c={c} />
      <PageHero eyebrow={c.addPage.eyebrow} title={c.addPage.title} intro={c.addPage.intro} />
      <main id="main" tabIndex={-1} className="py-10 sm:py-14">
        <div className="container-x max-w-3xl">
          <OwnerProof c={c} proof={proof} className="mb-8 rounded-2xl bg-tint px-5 py-4 text-teal-text" />
          <AddForm t={c.addPage} locale={locale} categories={categories} areas={areas} claim={claim} />
        </div>
      </main>
      <Footer c={c} />
    </>
  );
}
