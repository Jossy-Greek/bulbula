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
 * The home page's "Choose your area": a bold button per area (two to a row on phones), the
 * remembered one marked "Your area", and "Use my location", which opens the nearest area.
 */
export default function AreaPicker({ areas, locale, t, ui }: { areas: PickerArea[]; locale: Content["locale"]; t: Content["areasSection"]; ui: Pick<Content["ui"], "locating" | "noLocation"> }) {
  const router = useRouter();
  const saved = useSavedArea();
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
      <ul className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-1">
        {areas.map((a) => {
          const mine = saved === a.slug;
          return (
            <li key={a.slug}>
              <Link
                href={localeHref(locale, `/areas/${a.slug}`)}
                prefetch={false}
                onClick={() => saveArea(a.slug)}
                aria-current={mine ? "true" : undefined}
                className={`group flex h-full flex-col gap-3 rounded-[20px] border-2 border-b-[5px] p-4 backdrop-blur-sm transition-[transform,background-color,border-color] hover:-translate-y-0.5 hover:border-marigold hover:bg-white/15 active:translate-y-0 sm:flex-row sm:items-center sm:gap-4 sm:p-5 ${mine ? "border-marigold bg-white/15" : "border-white/25 bg-white/10"}`}
              >
                <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-marigold text-river transition-transform group-hover:-rotate-6 group-hover:scale-110 sm:h-14 sm:w-14">
                  <MapPin className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  {mine ? <span className="mb-1 inline-block rounded-full bg-marigold px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-river">{t.yourArea}</span> : null}
                  <span className="font-display block text-xl font-extrabold leading-tight sm:text-[1.7rem]">{a.name}</span>
                  <span className="mt-1 block text-[13px] text-white/70 sm:text-sm">
                    {[a.subCity, a.count === 1 ? t.one : t.places.replace("{n}", String(a.count))].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <ArrowRight className="hidden h-6 w-6 flex-none text-marigold transition-transform group-hover:translate-x-1 sm:block rtl:rotate-180" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-white/65">
        {t.soon.title}.{" "}
        <Link href={localeHref(locale, "/about")} className="font-semibold text-marigold underline-offset-4 hover:underline">
          {t.soon.link}
        </Link>
      </p>
    </div>
  );
}
