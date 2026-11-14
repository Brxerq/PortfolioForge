import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { parseConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { Page, renderIssues, texts, translateConfig, untranslated, type VariantProps } from './index';

const withTexts = (dict: Record<string, string>, language = 'ar'): PortfolioConfig => ({
  ...structuredClone(demoConfig),
  translations: [{ language, texts: dict }]
});

/** Every string of a value with its path, for comparing what changed. */
function strings(value: unknown, path = '', out = new Map<string, string>()) {
  if (typeof value === 'string') out.set(path, value);
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) strings(v, `${path}.${k}`, out);
  return out;
}

describe('translateConfig', () => {
  it('replaces each text it has and keeps the rest in the main language', () => {
    const page = translateConfig(withTexts({ 'Full-stack developer': 'مطور متكامل' }), 'ar', registry);
    expect(page.site.language).toBe('ar');
    expect(page.profile.headline).toBe('مطور متكامل');
    expect(page.site.title).toBe(demoConfig.site.title);
  });

  it('gives the config as it is for the main language and for a language it does not have', () => {
    const config = withTexts({ 'Full-stack developer': 'x' });
    expect(translateConfig(config, 'en', registry)).toBe(config);
    expect(translateConfig(config, 'de', registry)).toBe(config);
  });

  it('never writes a link, id, picture or choice, even when one of them is a key', () => {
    // A dictionary that names every string of the config, so only the walk decides what is written.
    const all = strings(demoConfig);
    const dict = Object.fromEntries([...new Set(all.values())].map((s) => [s, `T(${s})`]));
    const page = translateConfig(withTexts(dict), 'ar', registry);
    const after = strings(page);
    const written = new Set(
      texts(demoConfig, registry, true).flatMap((p) => p.entries.map((e) => `.${e.path.join('.')}`))
    );
    for (const [path, before] of all) {
      if (path === '.site.language' || path.startsWith('.translations')) continue;
      if (written.has(path)) expect(after.get(path)).toBe(`T(${before})`);
      else expect(after.get(path), path).toBe(before);
    }
    for (const fixed of [
      '.sections.0.id',
      '.sections.0.kind',
      '.sections.0.variant',
      '.look.theme',
      '.profile.socials.0.href'
    ])
      expect(after.get(fixed)).toBe(all.get(fixed));
  });

  it('reads own keys only, so __proto__ and constructor are plain texts', () => {
    const dict = JSON.parse('{"__proto__": "x", "constructor": "y", "toString": "z"}') as Record<string, string>;
    const config = withTexts(dict);
    config.profile.headline = 'constructor';
    const page = translateConfig(config, 'ar', registry);
    expect(page.profile.headline).toBe('y');
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    // A text that is only on the prototype of a plain object is not a translation.
    const plain = withTexts({});
    plain.profile.headline = 'toString';
    expect(translateConfig(plain, 'ar', registry).profile.headline).toBe('toString');
  });
});

describe('untranslated', () => {
  it('counts each missing text once and leaves out the name', () => {
    const all = untranslated(withTexts({}), 'ar', registry);
    const unique = new Set(texts(demoConfig, registry).flatMap((p) => p.entries.map((e) => e.text)));
    expect(all).toHaveLength(unique.size);
    expect(all.some((e) => e.text === demoConfig.profile.name && e.path.join('.') === 'profile.name')).toBe(false);
    expect(untranslated(withTexts({ 'Full-stack developer': 'x' }), 'ar', registry)).toHaveLength(unique.size - 1);
  });
});

describe('translations in renderIssues and the schema', () => {
  it('checks each language with the normal limits', () => {
    const long = withTexts({ 'Full-stack developer': 'x'.repeat(2000) });
    const issues = renderIssues(long, registry);
    expect(issues.some((i) => i.path === 'translations[0].texts' && i.message.startsWith('ar, at profile.'))).toBe(
      true
    );
    expect(renderIssues(withTexts({ 'Full-stack developer': 'مطور' }), registry)).toEqual([]);
  });

  it('refuses the main language, a language twice and an unsafe tag', () => {
    const bad = (translations: unknown) => parseConfig({ ...structuredClone(demoConfig), translations }).ok;
    expect(bad([{ language: 'ar', texts: {} }])).toBe(true);
    expect(bad([{ language: 'en', texts: {} }])).toBe(false);
    expect(
      bad([
        { language: 'ar', texts: {} },
        { language: 'ar', texts: {} }
      ])
    ).toBe(false);
    expect(bad([{ language: '../x', texts: {} }])).toBe(false);
    expect(bad(Array.from({ length: 8 }, (_, i) => ({ language: `a${'bcdefghi'[i]}`, texts: {} })))).toBe(false);
  });

  it('reads a v13 file without translations as the current version', () => {
    const r = parseConfig({ ...structuredClone(demoConfig), schemaVersion: 13 });
    expect(r.ok && r.config.translations).toBeUndefined();
  });
});

describe('Page in a language', () => {
  const html = (language?: string) =>
    renderToStaticMarkup(
      createElement(Page, {
        config: withTexts({ 'Full-stack developer': 'مطور متكامل' }),
        registry,
        basePath: '/repo',
        language
      })
    );

  it('draws the translated text and the switch as real links to each page', () => {
    const page = html('ar');
    expect(page).toContain('مطور متكامل');
    expect(page).toContain('data-pf-languages');
    expect(page).toContain('href="/repo/"');
    expect(page).toContain('href="/repo/ar/"');
    expect(page).toMatch(/hrefLang="ar"[^>]*aria-current="page"|aria-current="page"[^>]*hrefLang="ar"/);
  });

  it("gives each layout the page's own language and direction in ctx", () => {
    const seen: string[] = [];
    const about = registry.about!;
    const spy = {
      ...registry,
      about: {
        ...about,
        variants: {
          classic: {
            label: 'Spy',
            Component: ({ ctx }: VariantProps<unknown>) => (seen.push(`${ctx.language} ${ctx.dir}`), null)
          }
        }
      }
    };
    const config = { ...withTexts({}, 'ar'), sections: demoConfig.sections.filter((s) => s.kind === 'about') };
    renderToStaticMarkup(createElement(Page, { config, registry: spy }));
    renderToStaticMarkup(createElement(Page, { config, registry: spy, language: 'ar' }));
    expect(seen).toEqual([`${demoConfig.site.language} ltr`, 'ar rtl']);
  });

  it('draws no switch for a site in one language', () => {
    expect(renderToStaticMarkup(createElement(Page, { config: demoConfig, registry }))).not.toContain(
      'data-pf-languages'
    );
  });
});
