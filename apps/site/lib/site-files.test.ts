import { describe, expect, it } from 'vitest';
import { parseConfig, type PortfolioConfig } from '@portfolioforge/schema';
import raw from '../portfolio.config.json';
import { defaultFavicon, files, manifest, personJsonLd, sitemap } from './site-files';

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
    expect(files({ ...demo, site: { ...demo.site, url: undefined } })).toEqual(['site.webmanifest']);
    expect(files({ ...demo, site: { ...demo.site, url: 'https://example.com/' } })).toContain('sitemap.xml');
  });

  it('copies the home-screen icon only from a PNG favicon', () => {
    expect(files(icon('uploads/icon.png'), () => true)).toContain('apple-touch-icon.png');
    expect(files(icon('uploads/icon.webp'), () => true)).not.toContain('apple-touch-icon.png');
    // A config that names a PNG whose file is missing still builds, without the copy.
    expect(files(icon('uploads/icon.png'), () => false)).not.toContain('apple-touch-icon.png');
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
