'use client';
import { useRef, useState } from 'react';
import { GLOBE_SIZE, useGlobe } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { fill } from '../../fill';
import type { ClientsContent } from '../../clients/schema';
import { Scene, SceneTitle } from './tier2-scene';

export function Planet({
  id,
  title,
  home,
  places,
  t
}: ClientsContent & { id: string; title: string; t: SectionStrings }) {
  const { canvas, aim } = useGlobe(home, places);
  const [active, setActive] = useState<number | null>(null);
  // The pointer of the last pointerdown on a place: 'mouse', 'touch' or 'pen'.
  const pointer = useRef('');
  const choose = (i: number | null) => {
    setActive(i);
    aim(i === null ? null : (places[i] ?? null));
  };
  const chosen = active === null ? null : places[active];
  const one = places.length === 1;

  return (
    <Scene layout="clients">
      <SceneTitle id={id} title={title} />
      <figure className="fg-planet">
        <div className="fg-orb">
          <canvas
            ref={canvas}
            width={GLOBE_SIZE}
            height={GLOBE_SIZE}
            role="img"
            aria-label={fill(one ? t.globeOne : t.globe, { count: places.length, home: home.label })}
            data-globe
          />
        </div>
        <figcaption className="fg-caption forge-plinth" aria-live="polite">
          {chosen ? (
            <>
              <span className="fg-item-title">{chosen.name}</span>
              <span className="fg-body">{chosen.description}</span>
            </>
          ) : (
            <span className="fg-body">{fill(t.basedIn, { home: home.label })}</span>
          )}
        </figcaption>
      </figure>
      <ol className="fg-places" aria-label={t.clientPlaces}>
        {places.map((c, i) => (
          <li key={i} data-pf-item={i}>
            <button
              type="button"
              aria-pressed={active === i}
              onPointerDown={(e) => {
                pointer.current = e.pointerType;
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') choose(i);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') choose(null);
              }}
              // a mouse already chose this place on hover, so its click keeps it; a tap or a key toggles it.
              // The type comes from pointerdown: some browsers fire click as a MouseEvent with no pointerType.
              onClick={(e) => {
                const mouse = e.detail > 0 && pointer.current === 'mouse';
                pointer.current = '';
                choose(active === i && !mouse ? null : i);
              }}
            >
              <span className="fg-dot" aria-hidden />
              {c.name}
            </button>
          </li>
        ))}
      </ol>
    </Scene>
  );
}
