"use client";

import { useSyncExternalStore } from "react";

/**
 * The visitor's area, remembered in this browser (like the apps' Settings.area): a slug, "all"
 * for "every area", or null when they haven't chosen. Nothing leaves the device.
 */
const KEY = "area";
const EVENT = "area-change";

export function readArea(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function saveArea(value: string) {
  try {
    if (localStorage.getItem(KEY) === value) return;
    localStorage.setItem(KEY, value);
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // Private mode or storage off: the site still works, it just won't remember.
  }
}

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};

/** The remembered area; null on the server and before the visitor has chosen. */
export function useSavedArea(): string | null {
  return useSyncExternalStore(subscribe, readArea, () => null);
}

/** The area whose centre is closest to a point (straight-line distance is plenty at city scale). */
export function nearestArea<T extends { lat: number; lng: number }>(areas: T[], me: { lat: number; lng: number }): T | null {
  let best: T | null = null;
  let bestD = Infinity;
  const k = Math.cos((me.lat * Math.PI) / 180);
  for (const a of areas) {
    const d = (a.lat - me.lat) ** 2 + ((a.lng - me.lng) * k) ** 2;
    if (d < bestD) { best = a; bestD = d; }
  }
  return best;
}
