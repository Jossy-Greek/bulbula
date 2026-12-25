import { isLocale, locales } from "@/data/content";
import { getListings, toCard } from "@/lib/directory";

/**
 * Every published place as a card, for the website's search, filters and map: /en/cards.json.
 * Pages send only their first cards in the HTML and the browser loads this once (compressed and
 * cached by the CDN), instead of every page carrying thousands of places. Refreshed like
 * directory.json: by admin edits (lib/revalidate.ts) and daily as a fallback.
 */
export const dynamic = "force-static";
export const revalidate = 86400;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });
  return Response.json({ cards: (await getListings(locale)).map(toCard) });
}
