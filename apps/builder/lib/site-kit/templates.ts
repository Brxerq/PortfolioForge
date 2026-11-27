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

// Han, kana, Hangul and full-width forms: about 1 em a character, twice an average letter.
const WIDE = /[ᄀ-ᅟ⺀-〿぀-ヿ㄀-ㇿ㈀-䶿一-鿿ꀀ-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]|[\u{20000}-\u{3fffd}]/u;

/** Width of one character in average letters: CJK 2, wide letters and "…" more, narrow ones less; mono 1 but CJK. */
const units = (ch: string, mono: boolean) => {
  if (WIDE.test(ch)) return 2;
  if (mono) return 1;
  if (/[MW]/.test(ch) || ch === '…') return 1.8;
  if (/[mw@%]/.test(ch)) return 1.5;
  if (/[\sijlI.,:;'!|ftr]/.test(ch)) return 0.55;
  return /\p{Lu}/u.test(ch) ? 1.25 : 1;
};

/** Estimated width of `text` in average letters (see `units`). */
export const textWidth = (text: string, mono = false) => [...text].reduce((n, ch) => n + units(ch, mono), 0);

/** A word cut into the pieces a line may break between: each CJK character, and each run of other characters. */
const pieces = (word: string) => word.match(new RegExp(`${WIDE.source}|(?:(?!${WIDE.source}).)+`, 'gu')) ?? [];

/**
 * Cuts text to lines of at most `max` average letters (`textWidth`), at most `lines` lines, and marks cut text.
 * It breaks at spaces and between CJK characters; a word longer than a line breaks where the line ends.
 */
export function wrap(text: string, max: number, lines: number, mono = false) {
  const fits = (s: string) => textWidth(s, mono) <= max;
  const out: string[] = [];
  let line = '';
  let cut = false;
  words: for (const word of text.trim().split(/\s+/).filter(Boolean)) {
    let gap = ' ';
    for (const piece of pieces(word)) {
      const joined = line ? line + gap + piece : piece;
      gap = '';
      if (fits(joined)) {
        line = joined;
        continue;
      }
      if (line) out.push(line);
      line = '';
      if (out.length === lines) {
        cut = true;
        break words;
      }
      for (const ch of piece) {
        if (line && !fits(line + ch)) {
          out.push(line);
          line = '';
          if (out.length === lines) {
            cut = true;
            break words;
          }
        }
        line += ch;
      }
    }
  }
  if (!cut && line) out.push(line);
  if (cut) {
    let last = out[lines - 1] ?? '';
    while (last && !fits(`${last}…`)) last = [...last].slice(0, -1).join('');
    out[lines - 1] = `${last.trimEnd()}…`;
  }
  return out;
}

/** Average letters that fit `room` px of text `size` px high, when an average letter is `em` of the size. */
const room = (px: number, size: number, em: number) => px / (size * em);

// Text whose first letter is Hebrew, Arabic or the like: it ends at the right edge of its box, `box` px right of x.
const RTL = /^\P{L}*[֐-ࣿיִ-﷿ﹰ-ﻼ]/u;

const lines = (x: number, y: number, step: number, rows: string[], attrs: string, box = 0) => {
  const rtl = box > 0 && RTL.test(rows.join(' '));
  // The closing right-to-left mark keeps a cut line's "…" at its left end.
  return rows
    .map(
      (row, i) =>
        `<text x="${rtl ? x + box : x}" y="${y + i * step}" ${rtl ? 'text-anchor="end" ' : ''}${attrs}>${xml(rtl ? `${row}‏` : row)}</text>`
    )
    .join('');
};

type Share = { label: string; draw: (p: SharePeople, c: Colors) => { svg: string; photo?: PhotoSlot } };
type SharePeople = { name: string; headline: string; photo: boolean; site: string };

const { width: W, height: H } = SHARE;

export const SHARE_TEMPLATES = {
  band: {
    label: 'Band',
    draw: (p, c) => {
      const photo = p.photo ? { cx: W - 250, cy: H / 2 - 30, r: 150 } : undefined;
      // The text ends 30px before the photo's ring, or 80px before the edge.
      const box = photo ? photo.cx - photo.r - 10 - 30 - 80 : W - 160;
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
              wrap(p.name, room(box, 76, 0.6), 2),
              `font-family="${FONT}" font-weight="700" font-size="76" fill="${c.fg}"`,
              box
            ) +
            lines(
              80,
              390,
              52,
              wrap(p.headline, room(box, 40, 0.55), 2),
              `font-family="${FONT}" font-size="40" fill="${c.muted}"`,
              box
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
              wrap(p.name, room(W - 160, 72, 0.6), 1),
              `${attrs} font-weight="700" font-size="72" fill="${c.accentFg}"`
            ) +
            lines(
              W / 2,
              top + 80,
              50,
              wrap(p.headline, room(W - 160, 38, 0.55), 2),
              `${attrs} font-size="38" fill="${c.accentFg}"`
            )
        )
      };
    }
  },
  split: {
    label: 'Split',
    draw: (p, c) => {
      const photo = p.photo ? { cx: 240, cy: H / 2, r: 150 } : undefined;
      const x = 480;
      const box = W - 60 - (x + 20);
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
              wrap(p.name, room(box, 68, 0.6), 2),
              `font-family="${FONT}" font-weight="700" font-size="68" fill="${c.fg}"`,
              box
            ) +
            lines(
              x + 20,
              410,
              48,
              wrap(p.headline, room(box, 36, 0.55), 3),
              `font-family="${FONT}" font-size="36" fill="${c.muted}"`,
              box
            )
        )
      };
    }
  },
  editorial: {
    label: 'Editorial',
    draw: (p, c) => {
      const photo = p.photo ? { cx: 970, cy: 285, r: 140 } : undefined;
      // To the rules' end, or 30px before the photo's ring.
      const box = (photo ? 820 - 30 : 1128) - 112;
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
              wrap(p.name, room(box, 78, 0.56), 2),
              `font-family="Georgia, serif" font-size="78" fill="${c.fg}"`,
              box
            ) +
            lines(
              112,
              398,
              46,
              wrap(p.headline, room(box, 34, 0.55), 2),
              `font-family="${FONT}" font-size="34" fill="${c.muted}"`,
              box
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
      // Inside the window's frame, or 30px before the photo's ring.
      const box = (photo ? 844 - 30 : 1140) - 132;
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
              wrap(p.name, room(box, 64, 0.6), 2, true),
              `${font} font-weight="700" font-size="64" fill="${c.fg}"`,
              box
            ) +
            lines(
              132,
              406,
              46,
              wrap(p.headline, room(box, 32, 0.6), 2, true),
              `${font} font-size="32" fill="${c.muted}"`,
              box
            ) +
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
      // Up to 10px before the outer ring.
      const box = 960 - 238 - 10 - 72;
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
              wrap(p.name, room(box, 72, 0.6), 2),
              `font-family="${FONT}" font-weight="700" font-size="72" fill="${c.fg}"`,
              box
            ) +
            lines(
              72,
              406,
              46,
              wrap(p.headline, room(box, 34, 0.55), 2),
              `font-family="${FONT}" font-size="34" fill="${c.muted}"`,
              box
            ) +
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
      const longest = Math.max(...name.map((row) => textWidth(row)), 4);
      // About 0.6 em a letter in a heavy sans: the longest row spans the room left of the photo, at most 240px.
      const span = p.photo ? 760 : W - 144;
      const size = Math.min(name.length > 1 ? 150 : 240, Math.floor(span / (longest * 0.6)));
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
              `font-family="${FONT}" font-weight="800" font-size="${size}" letter-spacing="-4" fill="${c.accentFg}"`,
              span
            ) +
            `<rect x="72" y="${H - 130}" width="${W - 144}" height="72" fill="${c.fg}"/>` +
            lines(
              96,
              H - 82,
              0,
              wrap(p.headline, room(W - 192, 32, 0.6), 1),
              `font-family="${FONT}" font-weight="700" font-size="32" fill="${c.bg}"`,
              W - 192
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
      // One line, down to 40px high; about 0.62 em a letter in a bold serif, so the nameplate stays inside the rules.
      const name = wrap(p.name, room(1060, 40, 0.62), 1)[0] ?? '';
      const size = Math.min(130, Math.floor(1060 / Math.max(textWidth(name), 4) / 0.62));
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
              wrap(p.headline, room(1060, 34, 0.56), 1),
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
