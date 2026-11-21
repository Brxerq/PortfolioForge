import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { askSvg } from './ai';
import { sanitizeSvg, TOO_MANY } from './svg';
import { FAVICON_SHAPES, faviconSvg, initials, SHARE, SHARE_TEMPLATES, shareSvg, wrap, type Colors } from './templates';
import { warnings } from './warnings';

const C: Colors = { bg: '#ffffff', fg: '#111111', muted: '#555555', accent: '#2d6a4f', accentFg: '#ffffff' };
const clean = (svg: string) => sanitizeSvg(svg, 256, 256);

describe('sanitizeSvg', () => {
  const plain =
    '<svg viewBox="0 0 256 256"><defs><linearGradient id="g"><stop offset="0" stop-color="#fff"/></linearGradient></defs>' +
    '<rect width="256" height="256" fill="url(#g)"/><text x="10" y="20" font-size="40">H &amp; A</text><use href="#g"/></svg>';

  it('keeps a plain design', () => {
    const { svg, removed } = clean(plain);
    expect(removed).toEqual([]);
    expect(svg).toContain('<linearGradient id="g">');
    expect(svg).toContain('fill="url(#g)"');
    expect(svg).toContain('>H &amp; A</text>');
    expect(svg).toContain('<use href="#g"/>');
    expect(svg).toMatch(
      /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" xmlns:xlink="[^"]+" width="256" height="256" viewBox="0 0 256 256">/
    );
  });

  it('removes scripts, foreignObject and everything inside them', () => {
    const { svg, removed } = clean(
      '<svg><script>alert(1)</script><SCRIPT>x</SCRIPT><svg:script>y</svg:script><foreignObject><div>hi</div></foreignObject><circle r="4"/></svg>'
    );
    expect(svg).not.toMatch(/script|alert|foreignObject|div|hi/i);
    expect(svg).toContain('<circle r="4"/>');
    expect(removed).toEqual(expect.arrayContaining(['script', 'foreignObject']));
  });

  it('removes event attributes, outside links and outside url()', () => {
    const { svg, removed } = clean(
      '<svg onload="alert(1)"><rect onclick="x()" ONMOUSEOVER="y" width="1"/><use href="https://example.com/a.svg#x"/>' +
        '<use xlink:href="javascript:alert(1)"/><a href="https://example.com"><text>t</text></a>' +
        '<rect fill="url(http://example.com/p.png)" style="background:url(https://example.com/x)"/>' +
        '<rect style="@import \'https://example.com\'"/><rect fill="u&#114;l(http://example.com)"/><image href="#x"/></svg>'
    );
    expect(svg).not.toMatch(/on\w+=|example\.com|javascript|@import|<a|<image/i);
    expect(svg).toContain('<rect width="1"/>');
    expect(removed).toEqual(expect.arrayContaining(['on* attribute', 'href attribute', 'xlink:href attribute', 'a']));
  });

  it('drops comments, doctype entities, CDATA and text outside the picture', () => {
    const { svg } = clean(
      '<?xml version="1.0"?><!DOCTYPE svg [<!ENTITY x "y">]>before<svg><!-- c --><text>&x;<![CDATA[<script>]]></text></svg>after<script/>'
    );
    expect(svg).not.toMatch(/before|after|ENTITY|CDATA|script|<!--/);
  });

  it.each([
    ['unquoted url()', '<svg><rect fill=url(http://example.com/x) width="1"/></svg>', /example|fill=/],
    ['a CSS escape', '<svg><rect style="fill:u\\72l(http://example.com/x)" width="1"/></svg>', /example|style=/],
    [
      'upper-case link names',
      '<svg><use XLINK:HREF="http://example.com" HREF="http://example.com"/></svg>',
      /example|href/i
    ],
    [
      'animate',
      '<svg><animate attributeName="href" to="http://example.com"/><rect width="1"/></svg>',
      /animate|example/
    ],
    ['set', '<svg><set attributeName="href" to="javascript:alert(1)"/><rect width="1"/></svg>', /<set|javascript/],
    ['feImage', '<svg><filter id="f"><feImage href="http://example.com/x"/></filter></svg>', /feImage|example/],
    [
      'a processing instruction after the root',
      '<svg><?xml-stylesheet href="http://example.com/x.css"?><rect width="1"/></svg>',
      /example|<\?/
    ],
    ['a tag inside script', '<svg><script><g></script>alert(1)<rect width="1"/></svg>', /script|alert/]
  ])('removes %s', (_, input, bad) => {
    const { svg } = clean(input);
    expect(svg).toMatch(/^<svg /);
    expect(svg).not.toMatch(bad);
  });

  it('drops an unknown entity alone, not the whole text', () => {
    const { svg, removed } = clean('<svg><text>Hi &nbsp; there</text></svg>');
    expect(svg).toContain('<text>Hi  there</text>');
    expect(removed).toEqual(['entity']);
  });

  it.each([['<svg>' + '<a '.repeat(20000)], ['<svg>' + '<a"'.repeat(20000)], ['<svg>' + "<a b='".repeat(20000)]])(
    'stays fast on a < with no >',
    (input) => {
      // One small run first, so the time measured is the scan, not the first compile (the old scan took seconds).
      clean(input.slice(0, 600));
      const start = performance.now();
      clean(input);
      // The old scan took seconds; 1 s still catches it and leaves room for a busy machine.
      expect(performance.now() - start).toBeLessThan(1000);
    }
  );

  it('gives nothing without an svg root', () => {
    expect(clean('<rect/>').svg).toBe('');
    expect(clean('hello').svg).toBe('');
  });

  it('closes what is left open', () => {
    expect(clean('<svg><g><rect width="1">').svg).toMatch(/<g><rect width="1"><\/rect><\/g><\/svg>$/);
  });
});

describe('sanitizeSvg refuses a picture too big to draw', () => {
  it('more than 200 elements, or more than 20 <use>', () => {
    const svg = (inner: string) => `<svg viewBox="0 0 10 10">${inner}</svg>`;
    expect(clean(svg('<rect width="1"/>'.repeat(199))).svg).not.toBe('');
    expect(clean(svg('<rect width="1"/>'.repeat(200)))).toMatchObject({ svg: '', removed: [TOO_MANY] });
    const uses = (n: number) => `<defs><g id="a"><rect width="1"/></g></defs>${'<use href="#a"/>'.repeat(n)}`;
    expect(clean(svg(uses(20))).svg).not.toBe('');
    expect(clean(svg(uses(21))).svg).toBe('');
  });
});

describe('templates', () => {
  it('takes initials from the first and last word', () => {
    expect(initials('Hassaan')).toBe('H');
    expect(initials(' ada  de lovelace ')).toBe('AL');
  });

  it.each(Object.keys(FAVICON_SHAPES) as (keyof typeof FAVICON_SHAPES)[])('favicon %s is 256 by 256', (shape) => {
    const svg = faviconSvg(shape, 'Hassaan <b>', C);
    expect(svg).toMatch(/^<svg [^>]*width="256" height="256" viewBox="0 0 256 256"/);
    // The same design passes the AI cleaner unchanged in meaning: nothing removed.
    expect(clean(svg).removed).toEqual([]);
    expect(svg).not.toContain('<b>');
  });

  it.each(Object.keys(SHARE_TEMPLATES) as (keyof typeof SHARE_TEMPLATES)[])('share %s is 1200 by 630', (t) => {
    for (const photo of [false, true]) {
      const { svg } = shareSvg(t, demoConfig, C, photo);
      expect(svg).toMatch(/^<svg [^>]*width="1200" height="630" viewBox="0 0 1200 630"/);
      expect(sanitizeSvg(svg, SHARE.width, SHARE.height).removed).toEqual([]);
    }
  });

  it('wraps on words and marks cut text', () => {
    expect(wrap('one two three four', 9, 1)).toEqual(['one two…']);
    expect(wrap('one two', 20, 2)).toEqual(['one two']);
    // Text that fits is not marked as cut because it had double spaces.
    expect(wrap('one  two   three', 9, 2)).toEqual(['one two', 'three']);
  });

  it.each(['editorial', 'terminal', 'orbit'] as const)(
    '%s keeps profile text safe and its photo inside the image',
    (t) => {
      const config = {
        ...demoConfig,
        profile: { ...demoConfig.profile, name: 'Hassaan <&>', headline: 'Design <&> code' },
        site: { ...demoConfig.site, url: 'https://example.com/portfolio' }
      };
      const plain = shareSvg(t, config, C, false);
      expect(plain.photo).toBeUndefined();
      expect(plain.svg).toContain('Hassaan &lt;&amp;&gt;');
      expect(plain.svg).toContain('Design &lt;&amp;&gt; code');
      expect(plain.svg).toContain('example.com');
      const { photo } = shareSvg(t, config, C, true);
      expect(photo).toBeDefined();
      expect(photo!.cx - photo!.r).toBeGreaterThanOrEqual(0);
      expect(photo!.cy - photo!.r).toBeGreaterThanOrEqual(0);
      expect(photo!.cx + photo!.r).toBeLessThanOrEqual(SHARE.width);
      expect(photo!.cy + photo!.r).toBeLessThanOrEqual(SHARE.height);
    }
  );
});

describe('warnings', () => {
  const site = { ...demoConfig.site, url: 'https://example.com' };
  it('is quiet within the limits', () => {
    expect(warnings({ ...site, title: 'a'.repeat(60), description: 'b'.repeat(160) })).toEqual([]);
  });
  it('names both limits past them', () => {
    const w = warnings({ ...site, title: 'a'.repeat(61), description: 'b'.repeat(161) });
    expect(w[0]).toMatch(/61 characters.*about 60.*most allowed is 120/);
    expect(w[1]).toMatch(/161 characters.*about 160.*most allowed is 300/);
  });
  it('asks for a missing description and site address', () => {
    const w = warnings({ ...site, description: ' ', url: undefined });
    expect(w).toHaveLength(2);
    expect(w[1]).toMatch(/site address/);
  });
});

describe('askSvg', () => {
  it('sends only the name, headline and colours, and cleans the reply', async () => {
    let sent = '';
    const r = await askSvg('share', demoConfig, C, async (req) => {
      sent = req.user;
      return { ok: true, value: { svg: '<svg><script>x</script><rect width="1"/></svg>' } };
    });
    expect(sent).toContain(demoConfig.profile.name);
    expect(sent).toContain(demoConfig.profile.headline);
    expect(sent).not.toContain(demoConfig.site.description);
    expect(r).toMatchObject({
      ok: true,
      removed: ['script'],
      alt: `${demoConfig.profile.name}: ${demoConfig.profile.headline}`
    });
  });
  it('takes the alt text from the reply, as plain words', async () => {
    const r = await askSvg('share', demoConfig, C, async () => ({
      ok: true,
      value: { svg: '<svg/>', alt: ' A <b>green</b>\n card ' }
    }));
    expect(r).toMatchObject({ ok: true, alt: 'A green card' });
  });
  it('refuses a reply that is not a design', async () => {
    const r = await askSvg('favicon', demoConfig, C, async () => ({ ok: true, value: { svg: 'x'.repeat(60_001) } }));
    expect(r.ok).toBe(false);
  });
});
