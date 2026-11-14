import type { VariantProps } from '@portfolioforge/engine';
import type { ClientsContent } from '../../clients/schema';
import { fill } from '../../fill';
import { PaperHeading, words } from './tier2-kit';

// Equirectangular: one map unit per degree, 360 wide and 180 high, north up.
const x = (lon: number) => lon + 180;
const y = (lat: number) => 90 - lat;
const MERIDIANS = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];
const PARALLELS = [-60, -30, 0, 30, 60];

/**
 * An atlas plate: a flat hairline graticule with a numbered pin per place and a square for home, and a numbered
 * key beside it. shortcut: no coastlines; the land map (classic/earth.ts) is not exported from the kit yet.
 */
export default function PaperClients({ content, ctx }: VariantProps<ClientsContent>) {
  const { home, places } = content;
  const w = words(ctx);
  return (
    <div data-slot="panel" className="p2 p2-atlas">
      <PaperHeading ctx={ctx} kind="clients" />
      <div className="p2-atlas-grid">
        <figure className="p2-atlas-plate">
          {/* A map reads left to right, west to east, in every language. */}
          <svg
            viewBox="0 0 360 180"
            direction="ltr"
            role="img"
            aria-label={fill(w.clientsMap, { count: places.length, home: home.label })}
            className="p2-map"
          >
            <rect x="0" y="0" width="360" height="180" className="p2-map-frame" />
            {MERIDIANS.map((lon) => (
              <line key={`m${lon}`} x1={x(lon)} x2={x(lon)} y1="0" y2="180" className="p2-map-line" />
            ))}
            {PARALLELS.map((lat) => (
              <line
                key={`p${lat}`}
                x1="0"
                x2="360"
                y1={y(lat)}
                y2={y(lat)}
                className={lat === 0 ? 'p2-map-line p2-map-equator' : 'p2-map-line'}
              />
            ))}
            <rect x={x(home.lon) - 3} y={y(home.lat) - 3} width="6" height="6" className="p2-map-home" />
            {places.map((p, i) => (
              <g key={i} className="p2-map-pin">
                <circle cx={x(p.lon)} cy={y(p.lat)} r="2.5" />
                <text x={x(p.lon) + 4} y={y(p.lat) - 3}>
                  {i + 1}
                </text>
              </g>
            ))}
          </svg>
          <figcaption className="p2-label p2-caption">
            <span className="p2-map-home-key" aria-hidden />
            {fill(w.clientsHome, { home: home.label })}
          </figcaption>
        </figure>
        <ol className="p2-key" aria-label={ctx.strings.section.clientPlaces}>
          {places.map((p, i) => (
            <li key={i} data-pf-item={i} className="p2-entry p2-key-entry">
              <bdi dir="ltr" className="p2-key-n" aria-hidden>
                {i + 1}
              </bdi>
              <div>
                <h3 className="p2-sc">{p.name}</h3>
                {p.description ? <p className="p2-label p2-note">{p.description}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
