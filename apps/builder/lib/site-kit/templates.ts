import type { PortfolioConfig } from '@portfolioforge/schema';

// Favicon and share image designs as SVG text, drawn to PNG in the browser (draw.ts). No DOM here.

export const FAVICON_SIZE = 256;
export const SHARE = { width: 1200, height: 630 } as const;

/** The colours a design uses: hex values from the current palette (`colorsNow`). */
export type Colors = { bg: string; fg: string; muted: string; accent: string; accentFg: string };

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Up to two initials: of the first and last word of the name. */
export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = (w?: string) => (w ? [...w][0]!.toLocaleUpperCase() : '');
  return words.length > 1 ? first(words[0]) + first(words.at(-1)) : first(words[0]);
}

const FONT = "system-ui, -apple-system, 'Segoe UI', sans-serif";
const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

const S = FAVICON_SIZE;
const hexagon = [0, 1, 2, 3, 4, 5]
  .map((i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${Math.round(S / 2 + (S / 2) * Math.cos(a))},${Math.round(S / 2 + (S / 2) * Math.sin(a))}`;
  })
  .join(' ');

export const FAVICON_SHAPES = {
  circle: {
    label: 'Circle',
    shape: (fill: string) => `<circle cx="${S / 2}" cy="${S / 2}" r="${S / 2}" fill="${fill}"/>`
  },
  rounded: {
    label: 'Rounded square',
    shape: (fill: string) => `<rect width="${S}" height="${S}" rx="${S * 0.22}" fill="${fill}"/>`
  },
  square: { label: 'Square', shape: (fill: string) => `<rect width="${S}" height="${S}" fill="${fill}"/>` },
  hexagon: { label: 'Hexagon', shape: (fill: string) => `<polygon points="${hexagon}" fill="${fill}"/>` }
} as const;
export type FaviconShape = keyof typeof FAVICON_SHAPES;

/** The initials on the shape, in the accent colour with its own text colour (they pass WCAG AA together). */
export function faviconSvg(shape: FaviconShape, name: string, c: Colors) {
  const text = initials(name);
  const size = text.length > 1 ? S * 0.42 : S * 0.56;
  return svg(
    S,
    S,
    FAVICON_SHAPES[shape].shape(c.accent) +
      `<text x="50%" y="50%" dy="0.35em" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${size}" fill="${c.accentFg}">${xml(text)}</text>`
  );
}

/** Where a template puts the photo: the browser draws it there after the SVG (an SVG image loads no files). */
export type PhotoSlot = { cx: number; cy: number; r: number };

/** Cuts text to whole words under `max` characters per line, at most `lines` lines. */
export function wrap(text: string, max: number, lines: number) {
  const out: string[] = [];
  let line = '';
  for (const word of text.trim().split(/\s+/).filter(Boolean)) {
    if (line && (line + ' ' + word).length > max) {
      out.push(line);
      line = '';
      if (out.length === lines) break;
    }
    line = line ? `${line} ${word}` : word;
  }
  if (line && out.length < lines) out.push(line);
  if (out.length === lines && out.join(' ').length < text.trim().length) out[lines - 1] = `${out[lines - 1]}…`;
  return out;
}

const lines = (x: number, y: number, step: number, rows: string[], attrs: string) =>
  rows.map((row, i) => `<text x="${x}" y="${y + i * step}" ${attrs}>${xml(row)}</text>`).join('');

type Share = { label: string; draw: (p: SharePeople, c: Colors) => { svg: string; photo?: PhotoSlot } };
type SharePeople = { name: string; headline: string; photo: boolean; site: string };

const { width: W, height: H } = SHARE;

export const SHARE_TEMPLATES = {
  band: {
    label: 'Band',
    draw: (p, c) => {
      const photo = p.photo ? { cx: W - 250, cy: H / 2 - 30, r: 150 } : undefined;
      const max = p.photo ? 22 : 34;
      return {
        photo,
        svg: svg(
          W,
          H,
          `<rect width="${W}" height="${H}" fill="${c.bg}"/><rect y="${H - 90}" width="${W}" height="90" fill="${c.accent}"/>` +
            (photo ? `<circle cx="${photo.cx}" cy="${photo.cy}" r="${photo.r + 10}" fill="${c.accent}"/>` : '') +
            lines(
              80,
              200,
              84,
              wrap(p.name, max, 2),
              `font-family="${FONT}" font-weight="700" font-size="76" fill="${c.fg}"`
            ) +
            lines(
              80,
              390,
              52,
              wrap(p.headline, max + 10, 2),
              `font-family="${FONT}" font-size="40" fill="${c.muted}"`
            ) +
            lines(80, H - 32, 0, [p.site], `font-family="${FONT}" font-size="32" fill="${c.accentFg}"`)
        )
      };
    }
  },
  centered: {
    label: 'Centered',
    draw: (p, c) => {
      const photo = p.photo ? { cx: W / 2, cy: 175, r: 105 } : undefined;
      const top = p.photo ? 365 : 260;
      const attrs = `text-anchor="middle" font-family="${FONT}"`;
      return {
        photo,
        svg: svg(
          W,
          H,
          `<rect width="${W}" height="${H}" fill="${c.accent}"/>` +
            (photo ? `<circle cx="${photo.cx}" cy="${photo.cy}" r="${photo.r + 8}" fill="${c.accentFg}"/>` : '') +
            lines(
              W / 2,
              top,
              80,
              wrap(p.name, 28, 1),
              `${attrs} font-weight="700" font-size="72" fill="${c.accentFg}"`
            ) +
            lines(W / 2, top + 80, 50, wrap(p.headline, 48, 2), `${attrs} font-size="38" fill="${c.accentFg}"`)
        )
      };
    }
  },
  split: {
    label: 'Split',
    draw: (p, c) => {
      const photo = p.photo ? { cx: 240, cy: H / 2, r: 150 } : undefined;
      const x = 480;
      return {
        photo,
        svg: svg(
          W,
          H,
          `<rect width="${W}" height="${H}" fill="${c.bg}"/><rect width="${x - 40}" height="${H}" fill="${c.accent}"/>` +
            (photo
              ? ''
              : `<text x="${(x - 40) / 2}" y="${H / 2}" dy="0.35em" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="150" fill="${c.accentFg}">${xml(initials(p.name))}</text>`) +
            lines(
              x + 20,
              230,
              76,
              wrap(p.name, 18, 2),
              `font-family="${FONT}" font-weight="700" font-size="68" fill="${c.fg}"`
            ) +
            lines(x + 20, 410, 48, wrap(p.headline, 30, 3), `font-family="${FONT}" font-size="36" fill="${c.muted}"`)
        )
      };
    }
  }
} satisfies Record<string, Share>;
export type ShareTemplate = keyof typeof SHARE_TEMPLATES;

/** The site's host for the band, or nothing without a site address. */
const host = (url?: string) => {
  try {
    return url ? new URL(url).host : '';
  } catch {
    return '';
  }
};

export const shareSvg = (template: ShareTemplate, config: PortfolioConfig, c: Colors, photo: boolean) =>
  SHARE_TEMPLATES[template].draw(
    { name: config.profile.name, headline: config.profile.headline, photo, site: host(config.site.url) },
    c
  );
