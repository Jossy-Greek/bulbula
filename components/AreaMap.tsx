"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { Locale } from "@/data/content";
import { site } from "@/data/site";

export type MapPoint = {
  slug: string;
  name: string;
  category: string;
  group: "business" | "community";
  claimed: boolean;
  lat: number;
  lng: number;
  /** Google Maps link for the place (see googleMapsUrl). */
  mapsUrl: string;
  /** Area slug: the first view keeps each area's core in frame. */
  area?: string | null;
};

function pin(p: MapPoint, active: boolean) {
  return L.divIcon({
    className: "",
    html: `<div class="bb-pin ${p.group === "community" ? "community" : ""} ${p.claimed ? "claimed" : ""} ${active ? "active" : ""}"><span></span></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -28],
  });
}

/** Places further than this from the middle don't widen the first view; they're a pan away. */
const CORE_KM = 1.5;

function fitTo(map: L.Map, points: MapPoint[]) {
  if (!points.length) return;
  if (points.length === 1) return void map.setView([points[0].lat, points[0].lng], 16);
  map.fitBounds(L.latLngBounds(cores(points).map((p) => [p.lat, p.lng])), { padding: [36, 36], maxZoom: 16 });
}

/** The core of each area: with several areas on the map, every one stays in the first view. */
function cores(points: MapPoint[]) {
  const byArea = new Map<string, MapPoint[]>();
  for (const p of points) byArea.set(p.area ?? "", [...(byArea.get(p.area ?? "") ?? []), p]);
  return [...byArea.values()].flatMap(core);
}

/** With many pins, the ones near the median: a few far places (2–3 km out) made the map zoom out over the airport. */
function core(points: MapPoint[]) {
  if (points.length < 10) return points;
  const mid = (xs: number[]) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  const lat = mid(points.map((p) => p.lat));
  const lng = mid(points.map((p) => p.lng));
  const km = (p: MapPoint) => Math.hypot(p.lat - lat, (p.lng - lng) * Math.cos((lat * Math.PI) / 180)) * 111;
  const near = points.filter((p) => km(p) <= CORE_KM);
  return near.length >= 2 ? near : points;
}

/**
 * Leaflet measures its box once. Re-measure when it is resized or un-hidden
 * (the phone Map/List switch) — and, when fitting to points, refit after
 * coming out of a hidden (0×0) state, where any earlier fit was meaningless.
 */
function AutoResize({ points, fit }: { points: MapPoint[]; fit: boolean }) {
  const map = useMap();
  const latest = useRef(points);
  useEffect(() => {
    latest.current = points;
  }, [points]);
  useEffect(() => {
    let wasHidden = map.getContainer().clientWidth === 0;
    const ro = new ResizeObserver(() => {
      map.invalidateSize();
      const hidden = map.getContainer().clientWidth === 0;
      if (fit && wasHidden && !hidden) fitTo(map, latest.current);
      wasHidden = hidden;
    });
    ro.observe(map.getContainer());
    return () => ro.disconnect();
  }, [map, fit]);
  return null;
}

/** Zooms the map to the given points whenever the set changes (the list+map view). */
function FitToPoints({ points }: { points: MapPoint[] }) {
  const map = useMap();
  const key = points.map((p) => p.slug).join(",");
  useEffect(() => {
    if (map.getContainer().clientWidth > 0) fitTo(map, points);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refit only when the set of places changes
  }, [key, map]);
  return null;
}

function bubble(count: number) {
  const size = count < 10 ? 34 : count < 50 ? 40 : 46;
  return L.divIcon({
    className: "",
    html: `<div class="bb-cluster" style="width:${size}px;height:${size}px">${count}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

const CELL = 56; // px: pins closer than this on screen share a bubble
const SPREAD_ZOOM = 18; // from here every pin shows on its own

/**
 * Groups nearby pins into numbered bubbles at the current zoom (no plugin:
 * project to pixels, bucket into a grid). Tapping a bubble zooms to its places.
 * The highlighted pin is never hidden inside a bubble.
 */
function Pins({ points, activeSlug, render }: { points: MapPoint[]; activeSlug: string | null; render: (p: MapPoint) => React.ReactNode }) {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });

  const groups = useMemo(() => {
    if (zoom >= SPREAD_ZOOM || points.length < 12) return points.map((p) => [p]);
    const cells = new Map<string, MapPoint[]>();
    const out: MapPoint[][] = [];
    for (const p of points) {
      if (p.slug === activeSlug) {
        out.push([p]);
        continue;
      }
      const px = map.project([p.lat, p.lng], zoom);
      const key = `${Math.floor(px.x / CELL)}:${Math.floor(px.y / CELL)}`;
      const g = cells.get(key);
      if (g) g.push(p);
      else cells.set(key, [p]);
    }
    return [...out, ...cells.values()];
  }, [points, zoom, activeSlug, map]);

  return (
    <>
      {groups.map((g) =>
        g.length === 1 ? (
          render(g[0])
        ) : (
          <Marker
            key={`c:${g.map((p) => p.slug).join("|")}`}
            position={[g.reduce((s, p) => s + p.lat, 0) / g.length, g.reduce((s, p) => s + p.lng, 0) / g.length]}
            icon={bubble(g.length)}
            title={`${g.length} places`}
            eventHandlers={{
              click: () => map.fitBounds(L.latLngBounds(g.map((p) => [p.lat, p.lng])), { padding: [48, 48], maxZoom: SPREAD_ZOOM }),
            }}
          />
        ),
      )}
    </>
  );
}

/**
 * OpenStreetMap tiles with one pin per listing. Light use of the public tile
 * server with attribution follows its usage policy; switch providers if
 * traffic grows (see README).
 */
export default function AreaMap({
  points,
  locale,
  detailsLabel,
  mapsLabel,
  showDetails = true,
  fit = false,
  activeSlug = null,
  height = 460,
  center,
  zoom,
}: {
  points: MapPoint[];
  locale: Locale;
  detailsLabel: string;
  mapsLabel: string;
  /** Off on a business page, where the popup would link to the page itself. */
  showDetails?: boolean;
  /** Zoom to the points instead of the fixed area view. */
  fit?: boolean;
  /** The pin to highlight (the card under the pointer). */
  activeSlug?: string | null;
  height?: number | string;
  center?: { lat: number; lng: number };
  zoom?: number;
}) {
  const c = center ?? site.center;
  return (
    <div className="relative isolate overflow-hidden rounded-2xl border border-border" style={{ height }}>
      <MapContainer center={[c.lat, c.lng]} zoom={zoom ?? site.zoom} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <AutoResize points={points} fit={fit} />
        {fit ? <FitToPoints points={points} /> : null}
        <Pins
          points={points}
          activeSlug={activeSlug}
          render={(p) => (
          <Marker key={p.slug} position={[p.lat, p.lng]} icon={pin(p, p.slug === activeSlug)} zIndexOffset={p.slug === activeSlug ? 1000 : 0} title={p.name}>
            <Popup>
              <p style={{ fontWeight: 700, color: "#0e3d47", margin: 0 }}>{p.name}</p>
              <p style={{ color: "#4b5f63", margin: "2px 0 8px" }}>{p.category}</p>
              <span style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px" }}>
                {showDetails ? (
                  <a href={`/${locale}/b/${p.slug}`} style={{ color: "#17646d", fontWeight: 700 }}>
                    {detailsLabel} →
                  </a>
                ) : null}
                <a href={p.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#17646d", fontWeight: 700 }}>
                  {mapsLabel} ↗
                </a>
              </span>
            </Popup>
          </Marker>
          )}
        />
      </MapContainer>
    </div>
  );
}
