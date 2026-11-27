'use client';
import { useState } from 'react';
import { cn, GLOBE_SIZE, Panel, PanelHeading, useGlobe } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { fill } from '../fill';
import { marks } from '../hero/rich';
import type { ClientsContent } from './schema';

export function ClientsView({
  id,
  title,
  home,
  places,
  t
}: ClientsContent & { id: string; title: string; t: SectionStrings }) {
  const { canvas, aim } = useGlobe(home, places);
  const [active, setActive] = useState<number | null>(null);

  const choose = (i: number | null) => {
    setActive(i);
    aim(i === null ? null : (places[i] ?? null));
  };

  const chosen = active === null ? null : places[active];

  return (
    <Panel>
      <PanelHeading
        id={id}
        title={title}
        sup={fill(places.length === 1 ? t.placesOne : t.places, { count: places.length })}
      />

      <div className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-[16rem_minmax(0,1fr)]">
        <figure className="flex flex-col items-center justify-center gap-3 border-b border-line p-6 sm:border-r sm:border-b-0">
          <canvas
            ref={canvas}
            width={GLOBE_SIZE}
            height={GLOBE_SIZE}
            role="img"
            aria-label={fill(places.length === 1 ? t.globeOne : t.globe, { count: places.length, home: home.label })}
            className="aspect-square w-48 [image-rendering:pixelated]"
            data-globe
          />
          <figcaption
            className="min-h-[2.5rem] text-center text-xs [overflow-wrap:anywhere] text-pretty text-muted-foreground"
            aria-live="polite"
          >
            {chosen ? marks(chosen.description) : fill(t.basedIn, { home: home.label })}
          </figcaption>
        </figure>

        {/* The rows share the height of the globe column, so the list ends where the globe does. */}
        <ol className="grid auto-rows-fr grid-cols-[repeat(2,minmax(0,1fr))]" aria-label={t.clientPlaces}>
          {places.map((c, i) => (
            <li
              key={i}
              data-pf-item={i}
              className="border-b border-line [&:nth-child(odd)]:border-r [&:nth-last-child(-n+2)]:border-b-0"
            >
              <button
                type="button"
                aria-pressed={active === i}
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
                className={cn(
                  'flex h-full w-full items-center gap-3 [overflow-wrap:anywhere] px-4 py-2.5 text-left text-sm transition-[background-color] duration-150 hover:bg-accent-muted',
                  active === i && 'bg-muted'
                )}
              >
                <span className="font-mono text-xs text-muted-foreground" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {marks(c.name)}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </Panel>
  );
}
