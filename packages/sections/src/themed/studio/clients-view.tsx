'use client';
import { useState } from 'react';
import { GLOBE_SIZE, useGlobe } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import type { ClientsContent } from '../../clients/schema';
import { fill } from '../../fill';

/**
 * The map tile and one small tile per place. The shared dotted globe sits in the map tile (a flat map needs the
 * land data, which the kit does not export). A place tile picks its place: the globe turns there and the map
 * tile's caption shows the work.
 */
export function ClientsTiles({ home, places, tones, t }: ClientsContent & { tones: number[]; t: SectionStrings }) {
  const { canvas, aim } = useGlobe(home, places);
  const [active, setActive] = useState<number | null>(null);
  const choose = (i: number | null) => {
    setActive(i);
    aim(i === null ? null : (places[i] ?? null));
  };
  const chosen = active === null ? null : places[active];
  return (
    <>
      <figure data-tile="t" className="sb-map">
        <canvas
          ref={canvas}
          width={GLOBE_SIZE}
          height={GLOBE_SIZE}
          role="img"
          aria-label={fill(places.length === 1 ? t.globeOne : t.globe, { count: places.length, home: home.label })}
          className="sb-globe"
          data-globe
        />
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
                if (e.pointerType === 'mouse') choose(i);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') choose(null);
              }}
              // a mouse already chose this place on hover, so its click keeps it; a tap or a key toggles it
              onClick={(e) =>
                choose(active === i && (e.nativeEvent as PointerEvent).pointerType !== 'mouse' ? null : i)
              }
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
