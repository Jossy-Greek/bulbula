"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, LocateFixed, MapPin } from "lucide-react";
import type { Content } from "@/data/content";
import { localeHref } from "@/lib/href";
import { nearestArea, saveArea, useSavedArea } from "@/lib/area-pref";

export type PickerArea = { slug: string; name: string; subCity: string | null; count: number; lat: number; lng: number };

/**
 * The home page's "Choose your area": a bold button per area, two to a row, grouped under their
 * sub-city (Bole, Akaki Kaliti…), the remembered one marked "Your area", and "Use my location",
 * which opens the nearest area.
 */
export default function AreaPicker({ areas, locale, t, ui }: { areas: PickerArea[]; locale: Content["locale"]; t: Content["areasSection"]; ui: Pick<Content["ui"], "locating" | "noLocation"> }) {
  const router = useRouter();
  const saved = useSavedArea();
  // Grouped by sub-city, in the order the admin set (Bole has most areas, so it leads).
  const groups = [...areas.reduce((m, a) => m.set(a.subCity ?? "", [...(m.get(a.subCity ?? "") ?? []), a]), new Map<string, PickerArea[]>())];
  const [locating, setLocating] = useState<"idle" | "busy" | "failed">("idle");
  const open = (slug: string) => {
    saveArea(slug);
    router.push(localeHref(locale, `/areas/${slug}`));
  };
  const locate = () => {
    if (!("geolocation" in navigator)) return setLocating("failed");
    setLocating("busy");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const a = nearestArea(areas, { lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating("idle");
        if (a) open(a.slug);
      },
      () => setLocating("failed"),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  };

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{t.title}</h2>
        <button type="button" onClick={locate} disabled={locating === "busy"} className="inline-flex min-h-11 items-center gap-2 rounded-full px-1 text-sm font-semibold text-marigold hover:underline disabled:opacity-70">
          <LocateFixed className="h-4 w-4" aria-hidden="true" /> {locating === "busy" ? ui.locating : t.useLocation}
        </button>
      </div>
      {locating === "failed" ? (
        <p role="status" className="mt-1 text-sm text-marigold-soft">
          {ui.noLocation}
        </p>
      ) : null}
      {groups.map(([sub, list]) => (
        <section key={sub || "other"} className="mt-4" aria-label={sub || undefined}>
          {groups.length > 1 && sub ? <h3 className="mb-2 text-[12px] font-bold uppercase tracking-[0.14em] text-white/60">{sub}</h3> : null}
          <ul className="grid grid-cols-2 gap-3">
            {list.map((a) => {
              const mine = saved === a.slug;
              return (
                <li key={a.slug}>
                  <Link
                    href={localeHref(locale, `/areas/${a.slug}`)}
                    prefetch={false}
                    onClick={() => saveArea(a.slug)}
                    aria-current={mine ? "true" : undefined}
                    className={`group flex h-full items-center gap-3 rounded-[18px] border-2 border-b-[4px] p-3 backdrop-blur-sm transition-[transform,background-color,border-color] hover:-translate-y-0.5 hover:border-marigold hover:bg-white/15 active:translate-y-0 sm:p-4 ${mine ? "border-marigold bg-white/15" : "border-white/25 bg-white/10"}`}
                  >
                    <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-marigold text-river transition-transform group-hover:-rotate-6 group-hover:scale-110 sm:h-12 sm:w-12">
                      <MapPin className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      {mine ? <span className="mb-0.5 inline-block rounded-full bg-marigold px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-river">{t.yourArea}</span> : null}
                      <span className="font-display block text-base font-extrabold leading-tight sm:text-xl">{a.name}</span>
                      <span className="mt-0.5 block text-[12px] text-white/70 sm:text-[13px]">
                        {[groups.length > 1 ? null : a.subCity, a.count === 1 ? t.one : t.places.replace("{n}", String(a.count))].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <ArrowRight className="hidden h-5 w-5 flex-none text-marigold transition-transform group-hover:translate-x-1 sm:block rtl:rotate-180" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <p className="mt-3 text-sm text-white/65">
        {t.soon.title}.{" "}
        <Link href={localeHref(locale, "/about")} className="font-semibold text-marigold underline-offset-4 hover:underline">
          {t.soon.link}
        </Link>
      </p>
    </div>
  );
}
