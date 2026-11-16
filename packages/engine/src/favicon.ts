// The favicon designs as SVG text: the builder's Search and share kit draws them to PNG, and the site ships the
// first one as its favicon when site.favicon is unset. No DOM here.

export const FAVICON_SIZE = 256;

/** Text for SVG: the five XML characters escaped. */
export const xmlText = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const SVG_FONT = "system-ui, -apple-system, 'Segoe UI', sans-serif";

export const svgDoc = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

/** Up to two initials: of the first and last word of the name. */
export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = (w?: string) => (w ? [...w][0]!.toLocaleUpperCase() : '');
  return words.length > 1 ? first(words[0]) + first(words.at(-1)) : first(words[0]);
}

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
  hexagon: { label: 'Hexagon', shape: (fill: string) => `<polygon points="${hexagon}" fill="${fill}"/>` },
  diamond: {
    label: 'Diamond',
    shape: (fill: string) => `<path d="M128 0 256 128 128 256 0 128Z" fill="${fill}"/>`
  },
  shield: {
    label: 'Shield',
    shape: (fill: string) => `<path d="M16 16H240V128Q240 206 128 256Q16 206 16 128Z" fill="${fill}"/>`
  },
  ticket: {
    label: 'Ticket',
    shape: (fill: string) =>
      `<path d="M24 16H232V96A32 32 0 0 0 232 160V240H24V160A32 32 0 0 0 24 96Z" fill="${fill}"/>`
  }
} as const;
export type FaviconShape = keyof typeof FAVICON_SHAPES;

/** The initials on the shape, in the accent colour with its own text colour (they pass WCAG AA together). */
export function faviconSvg(shape: FaviconShape, name: string, c: { accent: string; accentFg: string }) {
  const text = initials(name);
  const size = text.length > 1 ? S * 0.42 : S * 0.56;
  return svgDoc(
    S,
    S,
    FAVICON_SHAPES[shape].shape(c.accent) +
      `<text x="50%" y="50%" dy="0.35em" text-anchor="middle" font-family="${SVG_FONT}" font-weight="700" font-size="${size}" fill="${c.accentFg}">${xmlText(text)}</text>`
  );
}
