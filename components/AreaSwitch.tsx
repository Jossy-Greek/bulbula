"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Globe2, MapPin } from "lucide-react";
import type { Locale } from "@/data/content";
import { localeHref } from "@/lib/href";
import { saveArea, useSavedArea } from "@/lib/area-pref";

export type SwitchText = { choose: string; everywhere: string; yourArea: string };

/** The header's "📍 Tulu Dimtu ▾": the remembered area, and a menu to change it. */
export default function AreaSwitch({ areas, locale, t, onPick }: { areas: { slug: string; name: string }[]; locale: Locale; t: SwitchText; onPick?: () => void }) {
  const saved = useSavedArea();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  if (areas.length < 2) return null;
  const current = areas.find((a) => a.slug === saved);
  const label = current ? current.name : saved === "all" ? t.everywhere : t.choose;
  const pick = (slug: string) => {
    saveArea(slug);
    setOpen(false);
    onPick?.();
  };
  const item = "flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-[15px] font-semibold text-river hover:bg-tint";
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        className="inline-flex h-10 max-w-[11rem] items-center gap-1.5 rounded-full border-2 border-border bg-raised px-3 text-[14px] font-bold text-river transition-colors hover:border-teal"
      >
        <MapPin className="h-4 w-4 flex-none text-teal-text" aria-hidden="true" />
        <span className="truncate">{label}</span>
        <ChevronDown className={`h-4 w-4 flex-none transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open ? (
        <ul className="card absolute left-0 top-[calc(100%+8px)] z-50 w-60 p-1.5 shadow-[0_24px_60px_-24px_rgba(14,61,71,0.55)]">
          {areas.map((a) => (
            <li key={a.slug}>
              <Link href={localeHref(locale, `/areas/${a.slug}`)} prefetch={false} onClick={() => pick(a.slug)} aria-current={a.slug === saved ? "true" : undefined} className={`${item} ${a.slug === saved ? "bg-tint" : ""}`}>
                <MapPin className="h-4 w-4 text-teal-text" aria-hidden="true" /> {a.name}
                {a.slug === saved ? <span className="ml-auto text-[11px] font-bold uppercase tracking-wide text-teal-text">{t.yourArea}</span> : null}
              </Link>
            </li>
          ))}
          <li className="mt-1 border-t border-border pt-1">
            <Link href={localeHref(locale, "/businesses")} prefetch={false} onClick={() => pick("all")} className={`${item} ${saved === "all" ? "bg-tint" : ""}`}>
              <Globe2 className="h-4 w-4 text-teal-text" aria-hidden="true" /> {t.everywhere}
            </Link>
          </li>
        </ul>
      ) : null}
    </div>
  );
}
