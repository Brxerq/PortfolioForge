import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { namePlateSvg, namePlateUnknown, themes, type ColorTokens } from '@portfolioforge/themes';
import { BUILTINS } from './builtins';
import { builtinSvg } from './export-svg';
import { PIXEL_SCENES } from './pixel-scenes';
import { resolvePalette } from './tokens';

/** Fails unless the text is one well-formed element tree: every tag closed, in order, attributes quoted. */
function checkXml(xml: string) {
  const open: string[] = [];
  let roots = 0;
  let i = 0;
  while (i < xml.length) {
    const lt = xml.indexOf('<', i);
    const text = xml.slice(i, lt < 0 ? xml.length : lt);
    expect(text.includes('>'), `stray ">" in "${text}"`).toBe(false);
    for (const amp of text.matchAll(/&/g)) expect(text.slice(amp.index)).toMatch(/^&(amp|lt|gt|quot|apos);/);
    if (lt < 0) break;
    const gt = xml.indexOf('>', lt);
    expect(gt, 'tag not closed').toBeGreaterThan(lt);
    const tag = xml.slice(lt + 1, gt);
    if (tag.startsWith('/')) {
      expect(open.pop()).toBe(tag.slice(1));
    } else {
      const selfClosing = tag.endsWith('/');
      const [, name, attrs] = /^([a-z]+)((?: [a-zA-Z:-]+="[^"<&]*")*) ?\/?$/.exec(tag) ?? [];
      expect(name, `bad tag <${tag}>`).toBeTruthy();
      const names = [...attrs!.matchAll(/ ([a-zA-Z:-]+)=/g)].map((m) => m[1]);
      expect(new Set(names).size, `attribute twice in <${tag}>`).toBe(names.length);
      if (!open.length) roots++;
      if (!selfClosing) open.push(name!);
    }
    i = gt + 1;
  }
  expect(open).toEqual([]);
  expect(roots).toBe(1);
}

/** A file outside the page: an SVG root with its namespace, real hex colours and no page variable. */
function checkFile(svg: string) {
  checkXml(svg);
  expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 \d+ \d+" width="\d+" height="\d+"/);
  expect(svg).not.toContain('var(');
  expect(svg).not.toMatch(/currentcolor/i);
  expect(svg).not.toContain('style=');
  const fills = [...svg.matchAll(/ fill="([^"]*)"/g)].map((m) => m[1]!);
  expect(fills.length).toBeGreaterThan(0);
  expect(fills.filter((f) => !/^#[0-9a-f]{6}$/i.test(f))).toEqual([]);
  // Every shape has a colour: a shape without one would draw black.
  expect(svg.match(/<(rect|path|circle)\b/g)!.length).toBe(fills.length);
}

const custom = structuredClone(demoConfig);
custom.look.palette = { kind: 'custom', base: '#2d6a4f', accent: '#e76f51' };
/** Every palette of every theme, light and dark, and one made of own colours. */
const COLOURS: [string, ColorTokens][] = [
  ...Object.values(themes).flatMap((t) =>
    t.palettes.flatMap((p) =>
      (['light', 'dark'] as const).map((mode): [string, ColorTokens] => [`${t.id} ${p.id} ${mode}`, p[mode]])
    )
  ),
  ['own colours light', resolvePalette(custom).light],
  ['own colours dark', resolvePalette(custom).dark]
];
const [, light] = COLOURS[0]!;

describe('built-in pictures as SVG files', () => {
  it.each(Object.keys(BUILTINS))('%s', (id) => {
    const page = renderToStaticMarkup(createElement(BUILTINS[id]!, { label: 'x' }));
    const viewBox = /viewBox="[^"]*"/.exec(page)![0];
    for (const [, tokens] of COLOURS) {
      const svg = builtinSvg(id, tokens, 'A <picture> & its label');
      checkFile(svg);
      expect(svg).toContain(viewBox);
      expect(svg).toContain('<title>A &lt;picture&gt; &amp; its label</title>');
      // Pixel art stays sharp; the shape drawings keep smooth edges.
      expect(svg.includes('shape-rendering="crispEdges"')).toBe(page.includes('shape-rendering="crispEdges"'));
      // As many shapes as the page draws: rows of pixels stay merged into runs.
      expect(svg.match(/<(rect|path|circle)\b/g)!.length).toBe(page.match(/<(rect|path|circle)\b/g)!.length);
    }
  });

  it('uses the colours of the palette it is given', () => {
    const [, dark] = COLOURS[1]!;
    expect(builtinSvg('mark-triangle', light, 'x')).toContain(`fill="${light.accent}"`);
    expect(builtinSvg('mark-triangle', dark, 'x')).toContain(`fill="${dark.accent}"`);
    expect(builtinSvg('pixel-dev', light, 'x')).toContain(`fill="${light['surface-2']}"`);
  });

  it('is at least 512 pixels wide, so a small picture does not import tiny', () => {
    expect(builtinSvg('pixel-dev', light, 'x')).toContain('viewBox="0 0 16 16" width="512" height="512"');
    expect(builtinSvg('cover-shop', light, 'x')).toContain('viewBox="0 0 1200 675" width="1200" height="675"');
  });

  it('refuses a picture it does not know', () => {
    expect(() => builtinSvg('nope', light, 'x')).toThrow('nope');
  });

  it.each(Object.entries(PIXEL_SCENES))('%s embeds its artwork in the downloaded SVG', (id, data) => {
    expect(builtinSvg(id, light, 'Landscape')).toContain(`<image href="${data}"`);
  });
});

describe('the Forge name plate as an SVG file', () => {
  it('draws the demo name in every palette', () => {
    for (const [, tokens] of COLOURS) {
      const svg = namePlateSvg('Hassaan', tokens);
      checkFile(svg);
      // 7 letters of 5 pixels, 6 gaps of 1, 3 around; 7 high, 3 around.
      expect(svg).toContain('viewBox="0 0 47 13"');
      expect(svg).toContain('shape-rendering="crispEdges"');
      expect(svg).toContain('<title>Hassaan</title>');
      expect(svg).toContain(`fill="${tokens.bg}"`);
      expect(svg).toContain(`<path fill="${tokens.fg}" d="M`);
    }
  });

  it('writes capitals, as the page does, and takes accents off', () => {
    const drawn = (name: string) => / d="[^"]*"/.exec(namePlateSvg(name, light))![0];
    expect(drawn('hassaan')).toBe(drawn('HASSAAN'));
    expect(drawn('Hässaan')).toBe(drawn('Hassaan'));
    expect(namePlateUnknown('Hässaan')).toEqual([]);
  });

  it('shows a box for a character it has no letter for, and says which', () => {
    expect(namePlateUnknown('Hassaan 2')).toEqual([]);
    expect(namePlateUnknown('Hassaan <&> 山')).toEqual(['<', '>', '山']);
    const svg = namePlateSvg('Hassaan <&> 山', light);
    checkFile(svg);
    expect(svg).toContain('<title>Hassaan &lt;&amp;&gt; 山</title>');
    // The box: a full top row at the last letter's place.
    expect(svg).toContain(`M${3 + 12 * 6} 3h5v1h-5z`);
  });

  it('still draws a file for an empty name', () => {
    const svg = namePlateSvg('', light);
    checkXml(svg);
    expect(svg).toContain('viewBox="0 0 7 13"');
  });
});
