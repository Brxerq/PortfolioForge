'use client';
import { useState } from 'react';
import { earthMask } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import type { ClientsContent } from '../../clients/schema';
import { fill } from '../../fill';

/** Degrees per dot of the flat map: chunky on purpose. */
const STEP = 6;
const W = 360 / STEP;
const H = 180 / STEP;
/** A place on the map, in dot units (x east from -180°, y south from 90°). */
const at = (lon: number, lat: number) => ({ x: (lon + 180) / STEP, y: (90 - lat) / STEP });

let land: { x: number; y: number }[] | undefined;
/** The land dots, sampled once from the shared coarse map at each dot's centre. */
function landDots() {
  if (!land) {
    const { data, width, height } = earthMask();
    land = [];
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const px = Math.min(width - 1, Math.floor((x + 0.5) * STEP));
        const py = Math.min(height - 1, Math.floor((y + 0.5) * STEP));
        if (data[(py * width + px) * 4]) land.push({ x: x + 0.5, y: y + 0.5 });
      }
  }
  return land;
}

/**
 * The flat dot map tile with a pin per place, and one small tile per place. A place tile picks its place: its pin
 * grows and the map tile's caption shows the work there.
 */
export function ClientsTiles({ home, places, tones, t }: ClientsContent & { tones: number[]; t: SectionStrings }) {
  const [active, setActive] = useState<number | null>(null);
  const chosen = active === null ? null : places[active];
  const base = at(home.lon, home.lat);
  return (
    <>
      <figure data-tile="l" className="sb-map">
        {/* A map is drawn west to east in every language. */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="sb-flat"
          role="img"
          aria-label={fill(places.length === 1 ? t.globeOne : t.globe, { count: places.length, home: home.label })}
        >
          {landDots().map((d) => (
            <circle key={`${d.x},${d.y}`} cx={d.x} cy={d.y} r={0.36} className="sb-land" />
          ))}
          <circle cx={base.x} cy={base.y} r={0.9} className="sb-home" />
          {places.map((p, i) => {
            const pin = at(p.lon, p.lat);
            return (
              <circle
                key={p.name}
                cx={pin.x}
                cy={pin.y}
                r={active === i ? 1.3 : 0.8}
                className="sb-pin"
                data-tone={tones[i]}
                data-on={active === i ? '' : undefined}
              />
            );
          })}
        </svg>
        <figcaption aria-live="polite">
          {chosen ? chosen.description : fill(t.basedIn, { home: home.label })}
        </figcaption>
      </figure>
      <ol className="sb-items" aria-label={t.clientPlaces}>
        {places.map((c, i) => (
          <li key={c.name} data-pf-item={i} data-tile="s" data-tone={tones[i]} className="sb-place-tile">
            <button
              type="button"
              className="st-cover-link sb-place"
              aria-pressed={active === i}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setActive(i);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') setActive(null);
              }}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <span className="sb-num" aria-hidden>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="sb-place-name">{c.name}</span>
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}
