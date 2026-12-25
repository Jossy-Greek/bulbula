import Link from "next/link";
import { ArrowRight, MapPin, Plus } from "lucide-react";
import CategoryIcon from "@/components/CategoryIcon";
import type { Content, Locale } from "@/data/content";
import type { AreaInfo, Listing } from "@/lib/directory";
import { localeHref } from "@/lib/href";

/** Each area's three biggest business categories, for the cards. */
export function topCategories(listings: Listing[], areaSlug: string, n = 3) {
  const counts = new Map<string, { name: string; icon: string; count: number }>();
  for (const l of listings) {
    if (l.area?.slug !== areaSlug || l.category.group !== "business") continue;
    const c = counts.get(l.category.slug) ?? { name: l.category.name, icon: l.category.icon, count: 0 };
    c.count++;
    counts.set(l.category.slug, c);
  }
  return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, n);
}

/** The areas, one card each (opens /areas/[slug]), then a card saying more are coming. */
export default function AreaCards({ areas, listings, c, locale }: { areas: AreaInfo[]; listings: Listing[]; c: Content; locale: Locale }) {
  const t = c.areasSection;
  // Grouped under their sub-city (Bole, Akaki Kaliti…), in the admin's order.
  const groups = [...areas.reduce((m, a) => m.set(a.subCity ?? "", [...(m.get(a.subCity ?? "") ?? []), a]), new Map<string, AreaInfo[]>())];
  return (
    <div className="space-y-10">
      {groups.map(([sub, list], gi) => (
        <section key={sub || "other"} aria-labelledby={groups.length > 1 && sub ? `sub-${gi}` : undefined}>
          {groups.length > 1 && sub ? (
            <h2 id={`sub-${gi}`} className="mb-4 flex items-baseline gap-3 font-display text-2xl font-extrabold text-river">
              {sub} <span className="text-sm font-semibold text-muted">{t.places.replace("{n}", String(list.reduce((n, a) => n + a.count, 0)))}</span>
            </h2>
          ) : null}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((a) => (
              <li key={a.slug}>
                <Link href={localeHref(locale, `/areas/${a.slug}`)} prefetch={false} className="tile group flex h-full flex-col gap-4 p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <span className="icon-badge bg-tint text-teal-text transition-[transform,background-color] group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-marigold group-hover:text-ink">
                      <MapPin aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-extrabold leading-snug text-river">{a.name}</h3>
                      <p className="text-sm text-muted">
                        {[a.subCity, a.count === 1 ? t.one : t.places.replace("{n}", String(a.count))].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>
                  {a.landmarkHint ? <p className="line-clamp-2 text-[15px] leading-relaxed text-ink/80">{a.landmarkHint}</p> : null}
                  <ul className="flex flex-wrap gap-1.5">
                    {topCategories(listings, a.slug).map((x) => (
                      <li key={x.name} className="inline-flex items-center gap-1.5 rounded-full bg-tint px-2.5 py-1 text-xs font-semibold text-river">
                        <CategoryIcon name={x.icon} className="h-3.5 w-3.5 text-teal-text" /> {x.name} <span className="font-normal text-muted">{x.count}</span>
                      </li>
                    ))}
                  </ul>
                  <span className="action-link mt-auto">
                    {t.explore} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
            {gi === groups.length - 1 ? (
              <>
                <li>
                  <Link href={localeHref(locale, "/about")} prefetch={false} className="flex h-full flex-col gap-3 rounded-[20px] border-2 border-dashed border-border p-5 text-muted transition-colors hover:border-teal-text hover:text-river sm:p-6">
                    <span className="icon-badge bg-raised text-teal-text">
                      <Plus aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-xl font-extrabold leading-snug text-river">{t.soon.title}</h3>
                    <p className="text-[15px] leading-relaxed">{t.soon.body}</p>
                    <span className="action-link mt-auto">
                      {t.soon.link} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              </>
            ) : null}
          </ul>
        </section>
      ))}
    </div>
  );
}
