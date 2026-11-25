import type { PortfolioConfig } from '@portfolioforge/schema';
import { initials, svgDoc as svg, SVG_FONT as FONT, xmlText as xml } from '@portfolioforge/engine';

// Favicon and share image designs as SVG text, drawn to PNG in the browser (draw.ts). No DOM here.
// The favicon designs live in the engine: the site ships one as its default favicon.
export { FAVICON_SHAPES, FAVICON_SIZE, faviconSvg, initials, type FaviconShape } from '@portfolioforge/engine';

export const SHARE = { width: 1200, height: 630 } as const;

/** The colours a design uses: hex values from the current palette (`colorsNow`). */
export type Colors = { bg: string; fg: string; muted: string; accent: string; accentFg: string };

/** Where a template puts the photo: the browser draws it there after the SVG (an SVG image loads no files). */
export type PhotoSlot = { cx: number; cy: number; r: number };

/** Cuts text to whole words under `max` characters per line, at most `lines` lines. */
export function wrap(text: string, max: number, lines: number) {
  const out: string[] = [];
  let line = '';
  const words = text.trim().split(/\s+/).filter(Boolean);
  for (const word of words) {
    if (line && (line + ' ' + word).length > max) {
      out.push(line);
      line = '';
      if (out.length === lines) break;
    }
    line = line ? `${line} ${word}` : word;
  }
  if (line && out.length < lines) out.push(line);
  if (out.length === lines && out.join(' ').length < words.join(' ').length) out[lines - 1] = `${out[lines - 1]}…`;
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
  },
  editorial: {
    label: 'Editorial',
    draw: (p, c) => {
      const photo = p.photo ? { cx: 970, cy: 285, r: 140 } : undefined;
      return {
        photo,
        svg: svg(
          W,
          H,
          `<rect width="${W}" height="${H}" fill="${c.bg}"/>` +
            `<path d="M72 88H1128M72 530H1128" stroke="${c.accent}" stroke-width="4"/>` +
            `<rect x="72" y="126" width="12" height="330" fill="${c.accent}"/>` +
            (photo ? `<circle cx="970" cy="285" r="150" fill="${c.accent}"/>` : '') +
            lines(
              112,
              224,
              86,
              wrap(p.name, p.photo ? 18 : 28, 2),
              `font-family="Georgia, serif" font-size="78" fill="${c.fg}"`
            ) +
            lines(
              112,
              398,
              46,
              wrap(p.headline, p.photo ? 30 : 48, 2),
              `font-family="${FONT}" font-size="34" fill="${c.muted}"`
            ) +
            lines(72, 580, 0, [p.site], `font-family="${FONT}" font-size="26" fill="${c.muted}"`)
        )
      };
    }
  },
  terminal: {
    label: 'Terminal',
    draw: (p, c) => {
      const photo = p.photo ? { cx: 970, cy: 322, r: 118 } : undefined;
      const font = `font-family="'Courier New', monospace"`;
      return {
        photo,
        svg: svg(
          W,
          H,
          `<rect width="${W}" height="${H}" fill="${c.bg}"/>` +
            `<rect x="40" y="40" width="1120" height="550" rx="20" fill="none" stroke="${c.accent}" stroke-width="3"/>` +
            `<path d="M40 112H1160" stroke="${c.accent}" stroke-width="3"/>` +
            [76, 104, 132].map((x) => `<circle cx="${x}" cy="76" r="7" fill="${c.accent}"/>`).join('') +
            `<path d="M80 204 102 224 80 244" fill="none" stroke="${c.accent}" stroke-width="6"/>` +
            (photo ? `<circle cx="970" cy="322" r="126" fill="${c.accent}"/>` : '') +
            lines(
              132,
              248,
              76,
              wrap(p.name, p.photo ? 16 : 24, 2),
              `${font} font-weight="700" font-size="64" fill="${c.fg}"`
            ) +
            lines(132, 406, 46, wrap(p.headline, p.photo ? 27 : 40, 2), `${font} font-size="32" fill="${c.muted}"`) +
            lines(80, 550, 0, [p.site], `${font} font-size="26" fill="${c.muted}"`) +
            `<rect x="1074" y="528" width="24" height="28" fill="${c.accent}"/>`
        )
      };
    }
  },
  orbit: {
    label: 'Orbit',
    draw: (p, c) => {
      const photo = p.photo ? { cx: 960, cy: 280, r: 132 } : undefined;
      return {
        photo,
        svg: svg(
          W,
          H,
          `<rect width="${W}" height="${H}" fill="${c.bg}"/>` +
            `<circle cx="960" cy="280" r="238" fill="none" stroke="${c.accent}" stroke-width="2"/>` +
            `<circle cx="960" cy="280" r="185" fill="none" stroke="${c.accent}" stroke-width="2"/>` +
            `<circle cx="960" cy="280" r="142" fill="${c.accent}"/>` +
            `<circle cx="772" cy="134" r="16" fill="${c.accent}"/>` +
            (photo
              ? ''
              : lines(
                  960,
                  318,
                  0,
                  [initials(p.name)],
                  `text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="110" fill="${c.accentFg}"`
                )) +
            lines(
              72,
              234,
              82,
              wrap(p.name, 18, 2),
              `font-family="${FONT}" font-weight="700" font-size="72" fill="${c.fg}"`
            ) +
            lines(72, 406, 46, wrap(p.headline, 30, 2), `font-family="${FONT}" font-size="34" fill="${c.muted}"`) +
            `<rect x="72" y="520" width="64" height="6" fill="${c.accent}"/>` +
            lines(72, 578, 0, [p.site], `font-family="${FONT}" font-size="26" fill="${c.muted}"`)
        )
      };
    }
  },
  // Studio's poster: the first ink as the sheet, crop marks at the corners, the name in heavy type across the width,
  // the headline on a dark strip at the foot (docs: studio-paper-design.md, 8).
  poster: {
    label: 'Poster',
    draw: (p, c) => {
      const photo = p.photo ? { cx: W - 190, cy: 190, r: 110 } : undefined;
      const name = wrap(p.name, p.photo ? 12 : 16, 2);
      const longest = Math.max(...name.map((row) => [...row].length), 4);
      // About 0.62 em a letter in a heavy sans: the longest row spans the room left of the photo, at most 240px.
      const room = p.photo ? 760 : W - 144;
      const size = Math.min(name.length > 1 ? 150 : 240, Math.floor(room / (longest * 0.62)));
      const top = 470 - (name.length - 1) * size * 0.95;
      const mark = (x: number, y: number, dx: number, dy: number) =>
        `<path d="M${x + dx * 36} ${y}H${x}V${y + dy * 36}" fill="none" stroke="${c.accentFg}" stroke-width="3"/>`;
      return {
        photo,
        svg: svg(
          W,
          H,
          `<rect width="${W}" height="${H}" fill="${c.accent}"/>` +
            mark(28, 28, 1, 1) +
            mark(W - 28, 28, -1, 1) +
            mark(28, H - 28, 1, -1) +
            mark(W - 28, H - 28, -1, -1) +
            (photo ? `<circle cx="${photo.cx}" cy="${photo.cy}" r="${photo.r + 8}" fill="${c.fg}"/>` : '') +
            lines(
              72,
              top,
              size * 0.95,
              name,
              `font-family="${FONT}" font-weight="800" font-size="${size}" letter-spacing="-4" fill="${c.accentFg}"`
            ) +
            `<rect x="72" y="${H - 130}" width="${W - 144}" height="72" fill="${c.fg}"/>` +
            lines(
              96,
              H - 82,
              0,
              wrap(p.headline, 52, 1),
              `font-family="${FONT}" font-weight="700" font-size="32" fill="${c.bg}"`
            )
        )
      };
    }
  },
  // Paper's front page: grain on the paper, the nameplate centred over a heavy rule, the edition strip with the
  // headline in italic, then a double rule (docs: studio-paper-design.md, 8).
  broadsheet: {
    label: 'Broadsheet',
    draw: (p, c) => {
      const photo = p.photo ? { cx: W / 2, cy: 530, r: 62 } : undefined;
      const name = wrap(p.name, 24, 1)[0] ?? '';
      // About 0.6 em a letter in a bold serif, so the nameplate stays inside the rules.
      const size = Math.min(130, Math.floor(1060 / Math.max([...name].length, 4) / 0.6));
      const serif = `font-family="Georgia, 'Times New Roman', serif"`;
      return {
        photo,
        svg: svg(
          W,
          H,
          `<defs><pattern id="grain" width="7" height="7" patternUnits="userSpaceOnUse">` +
            `<rect x="1" y="2" width="1" height="1" fill="${c.fg}" opacity="0.08"/>` +
            `<rect x="5" y="5" width="1" height="1" fill="${c.fg}" opacity="0.06"/></pattern></defs>` +
            `<rect width="${W}" height="${H}" fill="${c.bg}"/><rect width="${W}" height="${H}" fill="url(#grain)"/>` +
            lines(
              W / 2,
              270,
              0,
              [name],
              `text-anchor="middle" ${serif} font-weight="700" font-size="${size}" letter-spacing="-2" fill="${c.fg}"`
            ) +
            `<rect x="60" y="306" width="${W - 120}" height="8" fill="${c.fg}"/>` +
            lines(
              W / 2,
              366,
              0,
              wrap(p.headline, 64, 1),
              `text-anchor="middle" ${serif} font-style="italic" font-size="34" fill="${c.fg}"`
            ) +
            `<path d="M60 402H${W - 60}M60 410H${W - 60}" stroke="${c.fg}" stroke-width="2"/>` +
            (photo
              ? ''
              : lines(
                  W / 2,
                  540,
                  0,
                  [p.site],
                  `text-anchor="middle" font-family="${FONT}" font-size="24" fill="${c.muted}"`
                ))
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
