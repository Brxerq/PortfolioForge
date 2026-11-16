import { describe, expect, it } from 'vitest';
import { parseConfig, type PortfolioConfig } from '@portfolioforge/schema';
import raw from '../portfolio.config.json';
import { inflateSync } from 'node:zlib';
import { dotPng, icoFromPng } from './ico';
import { defaultFavicon, faviconIco, files, manifest, personJsonLd, sitemap } from './site-files';

const parsed = parseConfig(raw);
if (!parsed.ok) throw new Error('The demo config does not load');
const demo = parsed.config;
const icon = (path: string): PortfolioConfig => ({
  ...demo,
  site: { ...demo.site, favicon: { asset: 'icon' } },
  assets: { ...demo.assets, icon: { path, width: 256, height: 256, alt: '', decorative: true, bytes: 10 } }
});

describe('site files', () => {
  it('draws the default favicon from the initials, in the palette, as an inline SVG', () => {
    const url = defaultFavicon(demo);
    expect(url).toMatch(/^data:image\/svg\+xml,/);
    const svg = decodeURIComponent(url);
    expect(svg).toContain('>H</text>');
    expect(svg).not.toContain('var(');
    expect(defaultFavicon({ ...demo, look: { ...demo.look, mode: 'dark' } })).not.toBe(url);
  });

  it('writes the sitemap only with a site address', () => {
    expect(files({ ...demo, site: { ...demo.site, url: undefined } })).toEqual(['site.webmanifest', 'favicon.ico']);
    expect(files({ ...demo, site: { ...demo.site, url: 'https://example.com/' } })).toContain('sitemap.xml');
  });

  it('copies the home-screen icon only from a PNG favicon', () => {
    expect(files(icon('uploads/icon.png'), () => true)).toContain('apple-touch-icon.png');
    expect(files(icon('uploads/icon.webp'), () => true)).not.toContain('apple-touch-icon.png');
    // A config that names a PNG whose file is missing still builds, without the copy.
    expect(files(icon('uploads/icon.png'), () => false)).not.toContain('apple-touch-icon.png');
  });

  it('wraps a PNG in an ICO: a 22-byte header, then the PNG as it is', () => {
    const png = dotPng('#2e5ce6');
    const ico = icoFromPng(png);
    const entry = [0, 0, 1, 0, 1, 0, 32, 32, 0, 0, 1, 0, 32, 0];
    expect([...ico.subarray(0, 14)]).toEqual(entry);
    expect(ico.readUInt32LE(14)).toBe(png.length);
    expect(ico.readUInt32LE(18)).toBe(22);
    expect(ico.subarray(22).equals(png)).toBe(true);
    // 256 px or more is written as 0.
    const big = Buffer.from(png);
    big.writeUInt32BE(512, 16);
    big.writeUInt32BE(256, 20);
    expect([...icoFromPng(big).subarray(6, 8)]).toEqual([0, 0]);
  });

  it('draws the dot as a 32 px RGBA PNG in the colour, clear in the corners', () => {
    const png = dotPng('#2e5ce6');
    expect([...png.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(png.subarray(12, 16).toString('ascii')).toBe('IHDR');
    expect([png.readUInt32BE(16), png.readUInt32BE(20), png[24], png[25]]).toEqual([32, 32, 8, 6]);
    const idat = png.indexOf('IDAT');
    const rows = inflateSync(png.subarray(idat + 4, idat + 4 + png.readUInt32BE(idat - 4)));
    const px = (x: number, y: number) => [...rows.subarray(y * 129 + 1 + x * 4, y * 129 + 5 + x * 4)];
    expect(px(16, 16)).toEqual([0x2e, 0x5c, 0xe6, 255]);
    expect(px(0, 0)[3]).toBe(0);
  });

  it('serves /favicon.ico from a PNG favicon, else from the accent', () => {
    const file = Buffer.from(dotPng('#000000'));
    const ico = faviconIco(
      icon('uploads/icon.png'),
      () => file,
      () => true
    );
    expect(ico.subarray(22).equals(file)).toBe(true);
    // A WebP or missing file: the drawn dot.
    const dot = faviconIco(
      icon('uploads/icon.webp'),
      () => file,
      () => true
    );
    expect(dot.subarray(22).equals(file)).toBe(false);
    expect(dot.subarray(22, 30).equals(file.subarray(0, 8))).toBe(true);
  });

  it('lists the site address once, without a double slash', () => {
    const xml = sitemap({ ...demo, site: { ...demo.site, url: 'https://example.com/repo/' } });
    expect(xml).toContain('<loc>https://example.com/repo/</loc>');
  });

  it('leaves a query and a # part out of the addresses', () => {
    const xml = sitemap({
      ...demo,
      site: { ...demo.site, url: 'https://example.com/repo/?x=1#top' },
      translations: [{ language: 'ar', texts: {} }]
    });
    expect(xml).toContain('<loc>https://example.com/repo/</loc>');
    expect(xml).toContain('<loc>https://example.com/repo/ar/</loc>');
    expect(xml).not.toMatch(/x=1|#top/);
  });

  it('lists one address per language', () => {
    const xml = sitemap({
      ...demo,
      site: { ...demo.site, url: 'https://example.com/' },
      translations: [{ language: 'ar', texts: {} }]
    });
    expect(xml).toContain('<loc>https://example.com/</loc>');
    expect(xml).toContain('<loc>https://example.com/ar/</loc>');
  });

  it('keeps manifest addresses relative, so a sub-path needs nothing', () => {
    const m = manifest(icon('uploads/icon.png'), () => true);
    expect(m.start_url).toBe('.');
    expect(m.icons).toEqual([{ src: 'uploads/icon.png', sizes: '256x256', type: 'image/png' }]);
    expect(m.theme_color).toMatch(/^#[0-9a-f]{6}$/i);
    const dark = manifest({ ...demo, look: { ...demo.look, mode: 'dark' } });
    expect(dark.theme_color).not.toBe(manifest({ ...demo, look: { ...demo.look, mode: 'light' } }).theme_color);
  });

  it('writes a Person with the headline, the address and https social links only', () => {
    const withUrl = { ...demo, site: { ...demo.site, url: 'https://example.com/' } };
    const person = JSON.parse(personJsonLd(withUrl));
    expect(person).toMatchObject({ '@type': 'Person', name: demo.profile.name, jobTitle: demo.profile.headline });
    expect(person.url).toBe('https://example.com/');
    expect(person.sameAs.every((u: string) => u.startsWith('https://'))).toBe(true);
    expect(personJsonLd(withUrl)).not.toContain('@example');
    expect(JSON.parse(personJsonLd({ ...demo, site: { ...demo.site, url: undefined } })).url).toBeUndefined();
  });

  it('keeps text from closing the script', () => {
    const evil = { ...demo, profile: { ...demo.profile, name: '</script><b>' } };
    expect(personJsonLd(evil)).not.toContain('<');
    expect(JSON.parse(personJsonLd(evil)).name).toBe('</script><b>');
  });
});
