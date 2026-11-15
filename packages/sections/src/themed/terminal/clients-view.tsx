'use client';
import { useState } from 'react';
import { earthMask } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import type { ClientsContent } from '../../clients/schema';
import { fill } from '../../fill';

const deg = (lat: number, lon: number) => `${lat.toFixed(2)},${lon.toFixed(2)}`;
/** The map: one character per 5 degrees of longitude and 10 of latitude, so a cell of mono type keeps it 2:1. */
const COLS = 72;
const ROWS = 18;
const col = (lon: number) => Math.min(COLS - 1, Math.floor((lon + 180) / 5));
const row = (lat: number) => Math.min(ROWS - 1, Math.floor((90 - lat) / 10));

/** Land as true per cell, sampled at each cell's middle from the shared hand-drawn map. */
function land(): boolean[][] {
  const { data, width } = earthMask();
  return Array.from({ length: ROWS }, (_, y) =>
    Array.from({ length: COLS }, (_, x) => data[((y * 10 + 5) * width + x * 5 + 2) * 4]! > 0)
  );
}

/**
 * `traceroute clients`: a flat dotted map (land `·`, home and each place `@`), then one hop per line from home.
 * Picking a hop lights its `@` and shows its description under the map (the spec puts it on the hop line; one line
 * under the map keeps the hops short at phone width).
 */
export function ClientsHops({ home, places, t, label }: ClientsContent & { t: SectionStrings; label: string }) {
  const [pinned, setPinned] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const active = hover ?? pinned;
  const chosen = active === null ? null : places[active];
  const cell = (lat: number, lon: number) => `${row(lat)},${col(lon)}`;
  const picked = chosen ? cell(chosen.lat, chosen.lon) : null;
  const homeKey = cell(home.lat, home.lon);
  const marked = new Set(places.map((p) => cell(p.lat, p.lon)));
  const map = land();

  return (
    <div className="term2-hops">
      <figure className="term2-map-box">
        {/* West to east in every language, as a map is drawn. */}
        <div role="img" aria-label={label} className="term2-map" dir="ltr">
          {map.map((cells, y) => (
            <div key={y}>
              {cells.map((isLand, x) => {
                const key = `${y},${x}`;
                if (key === picked || key === homeKey || marked.has(key))
                  return (
                    <span
                      key={x}
                      className="term2-at"
                      data-on={key === picked ? '' : undefined}
                      data-home={key === homeKey ? '' : undefined}
                    >
                      @
                    </span>
                  );
                return isLand ? '·' : ' ';
              })}
            </div>
          ))}
        </div>
        <figcaption className="term-dim" aria-live="polite">
          {chosen ? <bdi>{chosen.description}</bdi> : fill(t.basedIn, { home: home.label })}
        </figcaption>
      </figure>

      <div className="term2-list-tight">
        <p className="term2-row term2-hop" aria-hidden>
          <bdi dir="ltr" className="term2-num">
            0
          </bdi>
          <bdi>{home.label}</bdi>
          <bdi dir="ltr" className="term-dim">
            {deg(home.lat, home.lon)}
          </bdi>
        </p>
        <ol className="term2-list-tight" aria-label={t.clientPlaces}>
          {places.map((place, i) => (
            <li key={i} data-pf-item={i}>
              <button
                type="button"
                aria-pressed={pinned === i}
                className="term2-row term2-hop"
                // A mouse over a hop previews it; a click, a tap or a key pins it (again: unpins).
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setHover(i);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse') setHover(null);
                }}
                onClick={() => setPinned(pinned === i ? null : i)}
              >
                <bdi dir="ltr" className="term2-num" aria-hidden>
                  {i + 1}
                </bdi>
                <bdi>{place.name}</bdi>
                <bdi dir="ltr" className="term-dim" aria-hidden>
                  {deg(place.lat, place.lon)}
                </bdi>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
