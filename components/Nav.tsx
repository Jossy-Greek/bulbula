import type { Content } from "@/data/content";
import { getAreas } from "@/lib/directory";
import NavClient from "./NavClient";
import { navText } from "./nav-text";

/**
 * The site header. A server component on purpose: it hands the browser only the strings the
 * nav uses, not the whole page dictionary, and the areas for the header's area switch.
 * (The 404 page runs in the browser and uses NavClient with navText directly, without areas.)
 */
export default async function Nav({ c }: { c: Content }) {
  const areas = (await getAreas(c.locale)).filter((a) => a.count > 0).map((a) => ({ slug: a.slug, name: a.name }));
  return <NavClient c={navText(c)} areas={areas} />;
}
