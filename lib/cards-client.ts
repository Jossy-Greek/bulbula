"use client";

import { useEffect, useState } from "react";
import type { CardListing } from "./directory";

// One download per language per visit, shared by every component that asks.
const loaded = new Map<string, CardListing[]>();
const pending = new Map<string, Promise<CardListing[]>>();

function load(locale: string) {
  let p = pending.get(locale);
  if (!p) {
    p = fetch(`/${locale}/cards.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { cards: CardListing[] }) => {
        loaded.set(locale, d.cards);
        return d.cards;
      });
    // A failed download can be tried again later.
    p.catch(() => pending.delete(locale));
    pending.set(locale, p);
  }
  return p;
}

/**
 * Every place as a card (/{locale}/cards.json), or null until it arrives. With `when` false nothing
 * is fetched yet (the home search waits for the first focus).
 */
export function useCards(locale: string, when = true): CardListing[] | null {
  const [cards, setCards] = useState<CardListing[] | null>(() => loaded.get(locale) ?? null);
  useEffect(() => {
    if (cards || !when) return;
    let live = true;
    load(locale).then(
      (c) => live && setCards(c),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [locale, when, cards]);
  return cards;
}
