'use client';
import { useState } from 'react';
import { GLOBE_SIZE, useGlobe } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import type { ClientsContent } from '../../clients/schema';
import { fill } from '../../fill';

const deg = (lat: number, lon: number) => `${lat.toFixed(2)},${lon.toFixed(2)}`;

/**
 * `traceroute clients`: the shared dotted globe in a pane, then one hop per line from home. Picking a hop turns the
 * globe to it and shows its description, as the Classic list does.
 */
export function ClientsHops({ home, places, t }: ClientsContent & { t: SectionStrings }) {
  const { canvas, aim } = useGlobe(home, places);
  const [active, setActive] = useState<number | null>(null);
  const choose = (i: number | null) => {
    setActive(i);
    aim(i === null ? null : (places[i] ?? null));
  };
  const chosen = active === null ? null : places[active];

  return (
    <div className="term2-hops">
      <figure className="term2-pane">
        <canvas
          ref={canvas}
          width={GLOBE_SIZE}
          height={GLOBE_SIZE}
          role="img"
          aria-label={fill(places.length === 1 ? t.globeOne : t.globe, { count: places.length, home: home.label })}
          className="term2-globe"
          data-globe
        />
        <figcaption className="term-dim" aria-live="polite">
          {chosen ? chosen.description : fill(t.basedIn, { home: home.label })}
        </figcaption>
      </figure>

      <div className="term2-list-tight">
        <p className="term2-row term2-hop" aria-hidden>
          <bdi dir="ltr" className="term2-num">
            0
          </bdi>
          <span>{home.label}</span>
          <bdi dir="ltr" className="term-dim">
            {deg(home.lat, home.lon)}
          </bdi>
        </p>
        <ol className="term2-list-tight" aria-label={t.clientPlaces}>
          {places.map((place, i) => (
            <li key={place.name} data-pf-item={i}>
              <button
                type="button"
                aria-pressed={active === i}
                className="term2-row term2-hop"
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') choose(i);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse') choose(null);
                }}
                // a mouse already chose this row on hover, so its click keeps it; a tap or a key toggles it
                onClick={(e) =>
                  choose(active === i && (e.nativeEvent as PointerEvent).pointerType !== 'mouse' ? null : i)
                }
              >
                <bdi dir="ltr" className="term2-num" aria-hidden>
                  {active === i ? '@' : i + 1}
                </bdi>
                <span>{place.name}</span>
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
