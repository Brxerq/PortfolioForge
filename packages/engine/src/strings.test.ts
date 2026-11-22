import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { registry } from '@portfolioforge/sections';
import { THEME_WORDS, themes, WORD_LANGUAGES } from '@portfolioforge/themes';
import { Page } from './page';
import { dirFor, STRINGS, stringsFor, wordsFor } from './strings';
import { htmlAttributes } from './tokens';

/** Every leaf as "path": "{placeholders}" (functions as "fn"; marks sorted, as a language may order them otherwise), so a missing key or placeholder shows by name. */
const shape = (o: object, at = ''): Record<string, string> =>
  Object.fromEntries(
    Object.entries(o).flatMap(([k, v]) =>
      typeof v === 'object'
        ? Object.entries(shape(v as object, `${at}${k}.`))
        : [[`${at}${k}`, typeof v === 'function' ? 'fn' : [...String(v).matchAll(/\{\w+\}/g)].sort().join(' ')]]
    )
  );

describe('site strings', () => {
  it('has the same keys and placeholders in every language as in English', () => {
    const en = shape(STRINGS.en!);
    for (const [lang, strings] of Object.entries(STRINGS)) expect([lang, shape(strings)]).toEqual([lang, en]);
  });

  it('ships the approved languages, and falls back by primary subtag, then to English', () => {
    expect(Object.keys(STRINGS).sort()).toEqual([
      'ar',
      'de',
      'en',
      'es',
      'fr',
      'ja',
      'ko',
      'pt',
      'ru',
      'zh-Hans',
      'zh-Hant'
    ]);
    expect(stringsFor('zh-TW')).toBe(STRINGS['zh-Hant']);
    expect(stringsFor('zh-CN')).toBe(STRINGS['zh-Hans']);
    expect(stringsFor('es-MX')).toBe(STRINGS.es);
    expect(stringsFor('pt-BR')).toBe(STRINGS.pt);
    expect(stringsFor('ja-JP')).toBe(STRINGS.ja);
    // Urdu is no longer shipped: a site in `ur` keeps dir="rtl" but its words are English.
    expect(stringsFor('ur')).toBe(STRINGS.en);
    expect(stringsFor('xx')).toBe(STRINGS.en);
    for (const s of Object.values(STRINGS)) expect(s.avatarAlt('Hassaan')).toContain('Hassaan');
  });

  it("gives each theme's own words in the same languages, with the same fallback", () => {
    expect([...WORD_LANGUAGES].sort()).toEqual(Object.keys(STRINGS).sort());
    const saved = THEME_WORDS.paper;
    const words = Object.fromEntries(WORD_LANGUAGES.map((l) => [l, { edition: `edition ${l}` }]));
    THEME_WORDS.paper = words as never;
    try {
      expect(wordsFor('paper', 'zh-TW')).toEqual({ edition: 'edition zh-Hant' });
      expect(wordsFor('paper', 'es-MX')).toEqual({ edition: 'edition es' });
      expect(wordsFor('paper', 'xx')).toEqual({ edition: 'edition en' });
      expect(wordsFor('paper', 'ur')).toEqual({ edition: 'edition en' });
    } finally {
      THEME_WORDS.paper = saved;
    }
  });

  it('reads the script subtag before the language', () => {
    for (const tag of ['pa-Arab', 'ks-Arab', 'uz-Arab', 'ms-Arab', 'prs', 'azb', 'pnb', 'pnb-PK', 'sd'])
      expect(dirFor(tag), tag).toBe('rtl');
    for (const tag of ['sd-Deva', 'pa', 'pa-Guru-IN', 'en-u-nu-arab', 'ar-Latn']) expect(dirFor(tag), tag).toBe('ltr');
  });

  it('sets dir="rtl" on <html> for right-to-left languages only', () => {
    expect(['ur', 'ar', 'ar-EG', 'fa', 'he'].map(dirFor)).toEqual(['rtl', 'rtl', 'rtl', 'rtl', 'rtl']);
    expect(['en', 'es', 'fr', 'de', 'en-GB', 'zh-Hans', 'zh-Hant', 'ja', 'ko', 'pt', 'ru'].map(dirFor)).toEqual([
      'ltr',
      'ltr',
      'ltr',
      'ltr',
      'ltr',
      'ltr',
      'ltr',
      'ltr',
      'ltr',
      'ltr',
      'ltr'
    ]);
    const c = structuredClone(demoConfig);
    c.site.language = 'ur';
    expect(htmlAttributes(c)).toMatchObject({ lang: 'ur', dir: 'rtl' });
  });

  it("draws the shell's text in the site's language", () => {
    const c = structuredClone(demoConfig);
    c.site.language = 'es';
    const html = renderToStaticMarkup(createElement(Page, { config: c, registry }));
    expect(html).toContain('Saltar al contenido');
    expect(html).toContain('aria-label="Abrir menú de comandos"');
  });

  it("draws the sections' fixed text and the hero game in the site's language", () => {
    const c = structuredClone(demoConfig);
    c.site.language = 'es';
    const hero = c.sections.find((s) => s.kind === 'hero')!;
    (hero.content as { game?: string }).game = 'pairs';
    // The demo hides the email in About (the hero and contact show it); its copy button is what this checks.
    (c.sections.find((s) => s.kind === 'about')!.content as { showEmail?: boolean }).showEmail = true;
    const html = renderToStaticMarkup(createElement(Page, { config: c, registry }));
    expect(html).toContain('Periodo de empleo');
    expect(html).toContain('aria-label="Copiar la dirección de correo"');
    expect(html).toContain('aria-label="Quién lo dijo"');
    expect(html).toContain('>Jugar<');
    expect(html).toContain('Parejas pixeladas');
    expect(html).not.toContain('Employment Period');
    expect(html).not.toContain('>Play<');
  });

  it("names a section with no title of its own in the site's language, in its heading and the nav", () => {
    const c = structuredClone(demoConfig);
    c.site.language = 'es';
    const projects = c.sections.find((s) => s.kind === 'projects')!;
    delete projects.title;
    const html = renderToStaticMarkup(createElement(Page, { config: c, registry }));
    expect(html).toMatch(new RegExp(`id="${projects.id}-title"[^>]*>(<[^>]+>)*Proyectos`));
    c.site.language = 'en';
    expect(renderToStaticMarkup(createElement(Page, { config: c, registry }))).not.toContain('Proyectos');
  });

  it('names the light/dark switch with its visible word, in every language (WCAG 2.5.3)', () => {
    // Terminal shows the target word: each name holds it.
    for (const [lang, { shell: s }] of Object.entries(STRINGS)) {
      expect(s.toDark.toLowerCase(), lang).toContain(s.dark.toLowerCase());
      expect(s.toLight.toLowerCase(), lang).toContain(s.light.toLowerCase());
    }
    // Each theme's drawn switch: the name contains the text on it (the server draws the light page).
    for (const theme of ['classic', 'terminal', 'forge'] as const)
      for (const lang of Object.keys(STRINGS)) {
        const c = structuredClone(demoConfig);
        c.look = { ...c.look, theme, palette: themes[theme]!.palettes[0]!.id, fonts: 'default' };
        c.sections = []; // Only the shell is read: a whole page in 18 renders is slow.
        c.site.language = lang;
        const html = renderToStaticMarkup(createElement(Page, { config: c, registry }));
        const [, name, text] = html.match(
          /<button[^>]*data-mode-toggle[^>]*aria-label="([^"]*)"[^>]*>(.*?)<\/button>/
        )!;
        const visible = text!.replace(/<svg.*<\/svg>/, '').trim();
        expect(name, `${theme} ${lang}`).toContain(STRINGS[lang]!.shell.toDark);
        expect(name!.toLowerCase(), `${theme} ${lang}`).toContain(visible.toLowerCase());
      }
  });
});
