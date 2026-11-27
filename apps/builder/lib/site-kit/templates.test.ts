import { describe, expect, it } from 'vitest';
import { sanitizeSvg } from './svg';
import { initials, SHARE_TEMPLATES, textWidth, type Colors, type ShareTemplate } from './templates';

const C: Colors = { bg: '#ffffff', fg: '#111111', muted: '#555555', accent: '#2d6a4f', accentFg: '#ffffff' };

// The room each template's text has: inside its frame, rules or strip, and left of the orbit's rings.
const BOX: Record<ShareTemplate, [number, number]> = {
  band: [40, 1160],
  centered: [40, 1160],
  split: [480, 1160],
  editorial: [72, 1128],
  terminal: [60, 1140],
  orbit: [60, 712],
  poster: [72, 1128],
  broadsheet: [60, 1140]
};

const CASES = {
  'a 40-letter word': { name: 'Pneumonoultramicroscopicsilicovolcanocon', headline: 'Full-stack developer' },
  'Japanese text': {
    name: '山田太郎ハッサン',
    headline: 'フルスタック開発者として、速くて使いやすいウェブ製品を小さなチームと大きな非営利団体のために作っています'
  },
  'an 18-character name': { name: 'Hassaan Studio Lab', headline: 'Designer and front-end developer' },
  'a long headline': {
    name: 'Hassaan',
    headline:
      'Full-stack developer building accessible, fast, and friendly web products for small teams and large nonprofits since 2012'
  }
};

const decode = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
const attr = (attrs: string, name: string) => new RegExp(`(?:^| )${name}="([^"]*)"`).exec(attrs)?.[1];

/** Every text of the SVG with its estimated box: an average letter about 0.6 em, a bit less in a light weight. */
function texts(svg: string) {
  return [...svg.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)].map(([, attrs = '', raw = '']) => {
    const text = decode(raw);
    const size = Number(attr(attrs, 'font-size'));
    const family = attr(attrs, 'font-family') ?? '';
    const mono = family.includes('monospace');
    const bold = Number(attr(attrs, 'font-weight') ?? 400) >= 700;
    const em = mono
      ? 0.6
      : family.includes('serif') && !family.includes('sans')
        ? bold
          ? 0.62
          : 0.56
        : bold
          ? 0.6
          : 0.55;
    const width = textWidth(text, mono) * size * em + Number(attr(attrs, 'letter-spacing') ?? 0) * [...text].length;
    const x = Number(attr(attrs, 'x'));
    const y = Number(attr(attrs, 'y'));
    const anchor = attr(attrs, 'text-anchor') ?? 'start';
    const x0 = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
    return { text, anchor, x0, x1: x0 + width, y0: y - size * 0.75, y1: y + size * 0.2 };
  });
}

describe('share templates fit their text', () => {
  for (const [label, people] of Object.entries(CASES)) {
    it.each(Object.keys(SHARE_TEMPLATES) as ShareTemplate[])(
      `%s keeps ${label} inside its box and off the photo`,
      (t) => {
        for (const photo of [false, true]) {
          const { svg, photo: slot } = SHARE_TEMPLATES[t].draw({ ...people, photo, site: 'example.com' }, C);
          const [left, right] = BOX[t];
          // The initials sit in their own panel or disc.
          for (const box of texts(svg).filter((b) => b.text !== initials(people.name))) {
            const where = `${t}${photo ? ' with photo' : ''}: "${box.text}" spans ${Math.round(box.x0)} to ${Math.round(box.x1)}`;
            expect(box.x0, where).toBeGreaterThanOrEqual(left);
            expect(box.x1, where).toBeLessThanOrEqual(right);
            if (!slot) continue;
            // The nearest point of the text to the photo's centre stays clear of its ring (r + 10) by a gap.
            const nx = Math.max(box.x0, Math.min(slot.cx, box.x1));
            const ny = Math.max(box.y0, Math.min(slot.cy, box.y1));
            expect(Math.hypot(nx - slot.cx, ny - slot.cy), `${where}, photo at ${slot.cx}`).toBeGreaterThanOrEqual(
              slot.r + 18
            );
          }
        }
      }
    );
  }

  it.each(Object.keys(SHARE_TEMPLATES) as ShareTemplate[])(
    '%s sets Arabic from the right where it sets text left',
    (t) => {
      const people = { name: 'حسان عبد الرحمن', headline: 'مطور برمجيات متكامل يبني منتجات ويب', site: 'example.com' };
      const { svg } = SHARE_TEMPLATES[t].draw({ ...people, photo: false }, C);
      expect(sanitizeSvg(svg, 1200, 630).removed).toEqual([]);
      const arabic = texts(svg).filter((b) => /[؀-ۿ]/.test(b.text) && b.text !== initials(people.name));
      expect(arabic.length).toBeGreaterThan(0);
      for (const box of arabic) {
        expect(box.anchor, `${t}: "${box.text}"`).toBe(t === 'centered' || t === 'broadsheet' ? 'middle' : 'end');
      }
    }
  );
});
