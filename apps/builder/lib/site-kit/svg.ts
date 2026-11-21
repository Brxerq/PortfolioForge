// An SVG from an AI reply is rebuilt from an allow-list: only the elements and attributes below, with
// their values checked, are written out again. Nothing of the input is passed through as it is.
// No DOM here, so the unit tests run it in Node.

const ELEMENTS = new Set([
  'svg',
  'g',
  'defs',
  'title',
  'desc',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'path',
  'text',
  'tspan',
  'linearGradient',
  'radialGradient',
  'stop',
  'clipPath',
  'mask',
  'pattern',
  'use',
  'symbol',
  'filter',
  'feGaussianBlur',
  'feOffset',
  'feBlend',
  'feColorMatrix',
  'feFlood',
  'feComposite',
  'feMerge',
  'feMergeNode',
  'feDropShadow'
]);

const ATTRIBUTES = new Set(
  (
    'id x y x1 y1 x2 y2 cx cy r rx ry fx fy width height d points viewBox preserveAspectRatio transform ' +
    'fill fill-opacity fill-rule clip-rule stroke stroke-width stroke-linecap stroke-linejoin stroke-dasharray ' +
    'stroke-dashoffset stroke-opacity stroke-miterlimit opacity paint-order visibility display ' +
    'font-family font-size font-weight font-style letter-spacing word-spacing text-anchor dominant-baseline ' +
    'textLength lengthAdjust rotate dx dy offset stop-color stop-opacity gradientUnits gradientTransform ' +
    'spreadMethod clip-path clipPathUnits mask maskUnits maskContentUnits filter filterUnits primitiveUnits ' +
    'patternUnits patternContentUnits patternTransform stdDeviation in in2 result mode values type operator ' +
    'k1 k2 k3 k4 flood-color flood-opacity href xlink:href style xmlns xmlns:xlink'
  ).split(' ')
);

const NS = { xmlns: 'http://www.w3.org/2000/svg', 'xmlns:xlink': 'http://www.w3.org/1999/xlink' } as const;

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

/**
 * Reads character references. `bad` is set for a named one outside the five XML ones (it could hide
 * anything) or a code point out of range; such a reference reads as nothing.
 */
function decode(value: string): { out: string; bad: boolean } {
  let bad = false;
  const out = value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);?/gi, (_, ref: string) => {
    if (ref[0] !== '#') return NAMED[ref] ?? ((bad = true), '');
    const code = ref[1] === 'x' || ref[1] === 'X' ? parseInt(ref.slice(2), 16) : parseInt(ref.slice(1), 10);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ((bad = true), '');
  });
  return { out, bad };
}

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Every url(...) in the value points inside the picture (#id). */
const localUrls = (v: string) =>
  [...v.matchAll(/url\s*\(\s*['"]?\s*([^)'"\s]*)/gi)].every((m) => /^#[\w-]+$/.test(m[1]!));

/** A checked attribute value, or null to drop it. */
function attribute(name: string, value: string): string | null {
  if (name in NS) return value === NS[name as keyof typeof NS] ? value : null;
  // Control characters (other than tab and line ends) and CSS escapes can hide a word from the checks below.
  // eslint-disable-next-line no-control-regex -- finding control characters is the point
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\\]/.test(value)) return null;
  if (name === 'href' || name === 'xlink:href') return /^#[\w-]+$/.test(value.trim()) ? value.trim() : null;
  if (/@import|expression\s*\(|image-set|image\s*\(|src\s*\(|javascript:|<|>/i.test(value)) return null;
  if (/url\s*\(/i.test(value) && !localUrls(value)) return null;
  return value;
}

export type Cleaned = { svg: string; removed: string[] };

const [MAX_ELEMENTS, MAX_USE] = [200, 20];
/** In `removed` when the whole picture is refused for its size. */
export const TOO_MANY = `more than ${MAX_ELEMENTS} elements or ${MAX_USE} <use>`;

/**
 * The SVG with only allowed elements and attributes, with the root forced to `<svg>` of the given size
 * (so the browser can draw it to that canvas), and the names of what was removed, for the screen.
 */
export function sanitizeSvg(input: string, width: number, height: number): Cleaned {
  const removed = new Set<string>();
  const out: string[] = [];
  const open: string[] = [];
  let skip = 0;
  let rooted = false;
  let done = false;
  // A tag stops at the next `<`, so a `<` with no `>` costs one step, not a scan to the end each time.
  const token =
    /<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[[\s\S]*?(?:\]\]>|$)|<[!?][^>]*>?|<\/?([A-Za-z][\w:.-]*)((?:[^<>"']|"[^"<]*"|'[^'<]*')*)>|[^<]+|</g;
  for (const m of input.matchAll(token)) {
    const [all, name, rest = ''] = m;
    if (done) break;
    if (!name) {
      if (all.startsWith('<!--') || all.startsWith('<?') || all.startsWith('<!DOCTYPE') || all.startsWith('<!doctype'))
        continue;
      if (all.startsWith('<')) {
        removed.add(all.startsWith('<![CDATA[') ? 'CDATA' : 'markup');
        continue;
      }
      if (!skip && rooted) {
        // An unknown entity is dropped alone; the rest of the text stays.
        const text = decode(all);
        if (text.bad) removed.add('entity');
        if (text.out.trim()) out.push(escape(text.out));
      }
      continue;
    }
    const closing = all[1] === '/';
    const selfClosing = /\/\s*$/.test(rest);
    if (closing) {
      if (skip) {
        if (open.at(-1) === name) open.pop();
        if (open.length < skip) skip = 0;
        continue;
      }
      const at = open.lastIndexOf(name);
      if (at < 0) continue;
      while (open.length > at) out.push(`</${open.pop()}>`);
      if (!open.length) done = true;
      continue;
    }
    if (skip) {
      if (!selfClosing) open.push(name);
      continue;
    }
    const allowed = rooted ? ELEMENTS.has(name) && name !== 'svg' : name === 'svg';
    if (!allowed) {
      removed.add(name);
      if (!selfClosing) {
        open.push(name);
        skip = open.length;
      }
      continue;
    }
    const attrs: string[] = [];
    const seen = new Set<string>();
    for (const a of rest.matchAll(/([^\s=/"'<>]+)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
      const attrName = a[1]!;
      // A name twice makes the XML unreadable, so only the first counts.
      if (seen.has(attrName)) continue;
      seen.add(attrName);
      const raw = decode(a[2] ?? a[3] ?? a[4] ?? '');
      const value = raw.bad || !ATTRIBUTES.has(attrName) ? null : attribute(attrName, raw.out);
      if (!rooted && ['width', 'height', 'xmlns', 'xmlns:xlink'].includes(attrName)) continue;
      if (value === null) removed.add(/^on/i.test(attrName) ? 'on* attribute' : `${attrName} attribute`);
      else attrs.push(` ${attrName}="${escape(value)}"`);
    }
    if (!rooted) {
      rooted = true;
      if (!attrs.some((a) => a.startsWith(' viewBox='))) attrs.push(` viewBox="0 0 ${width} ${height}"`);
      attrs.unshift(` xmlns="${NS.xmlns}" xmlns:xlink="${NS['xmlns:xlink']}" width="${width}" height="${height}"`);
    }
    out.push(`<${name}${attrs.join('')}${selfClosing ? '/>' : '>'}`);
    if (!selfClosing) open.push(name);
    else if (open.length === 0) done = true;
  }
  // Elements left open are closed; those inside a dropped one were never written.
  if (skip) open.length = skip - 1;
  while (open.length) out.push(`</${open.pop()}>`);
  // `<use>` and `<pattern>` point at other parts by #id, so a small file can nest them into a draw that never ends.
  const tags = out.filter((t) => /^<[A-Za-z]/.test(t));
  if (tags.length > MAX_ELEMENTS || tags.filter((t) => t.startsWith('<use')).length > MAX_USE)
    return { svg: '', removed: [...removed, TOO_MANY] };
  return { svg: rooted ? out.join('') : '', removed: [...removed] };
}
