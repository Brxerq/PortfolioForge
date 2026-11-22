import { describe, expect, it } from 'vitest';
import { dirFor, langKey, stringsFor, STRINGS } from '@portfolioforge/engine';
import { Decor, Look, STYLE_OPTIONS, ThemeOptions } from '@portfolioforge/schema';
import { BUILDER_LANG_KEY, fill, LANGUAGES, MESSAGES, ownText, pickLang } from './index';
import { BUILDER_LANG_SCRIPT, RTL_LANGS, SHIPPED_LANGS } from './script';

/** Every leaf as "path": "{marks}", so a missing or extra key, or a lost `{mark}`, shows by name. */
const shape = (o: object, at = ''): Record<string, string> =>
  Object.fromEntries(
    Object.entries(o).flatMap(([k, v]) =>
      typeof v === 'object'
        ? Object.entries(shape(v as object, `${at}${k}.`))
        : [[`${at}${k}`, [...String(v).matchAll(/\{\w+\}/g)].sort().join(' ')]]
    )
  );

describe('builder messages', () => {
  it('has the same keys and marks in every language as in English', () => {
    const en = shape(MESSAGES.en);
    for (const [lang, m] of Object.entries(MESSAGES)) expect([lang, shape(m)]).toEqual([lang, en]);
  });

  it('lists every language under its own name, and no label is empty', () => {
    expect(LANGUAGES.map((l) => l.id).sort()).toEqual(Object.keys(MESSAGES).sort());
    for (const m of Object.values(MESSAGES))
      expect(Object.values(m.labels).every((v) => typeof v === 'string' && v.length > 0)).toBe(true);
  });

  it('keeps the visible text of a button inside its accessible name (label in name), in every language', () => {
    for (const [lang, m] of Object.entries(MESSAGES))
      for (const [name, shown] of [
        [m.form.moveUp, m.form.up],
        [m.form.moveDown, m.form.down],
        [m.form.remove, m.form.removeButton],
        [m.design.downloadSvgOf, m.design.downloadSvg]
      ] as const)
        expect([lang, fill(name, { name: 'x' }).toLowerCase()]).toEqual([
          lang,
          expect.stringContaining(shown.toLowerCase())
        ]);
  });

  it('has a word for every choice the Design step draws as a chip', () => {
    const themeChoices = Object.values(ThemeOptions.shape).flatMap((theme) =>
      Object.values(theme.unwrap().shape).flatMap((field) => {
        const inner = field.unwrap() as { options?: readonly string[] };
        return inner.options ?? [];
      })
    );
    const ids = new Set([
      ...Object.values(STYLE_OPTIONS).flat(),
      ...Look.shape.radius.options,
      ...Look.shape.density.options,
      ...Look.shape.motion.options,
      ...Decor.shape.pointer.shape.variant.options,
      ...themeChoices
    ]);
    expect(themeChoices).toContain('embossed');
    expect([...ids].filter((id) => !MESSAGES.en.options[id])).toEqual([]);
    // English shows the id itself, as before these words: the tests pick chips by it.
    for (const id of ids) expect(MESSAGES.en.options[id]).toBe(id.charAt(0).toUpperCase() + id.slice(1));
  });

  it('picks the saved language, else the browser one if shipped, else English', () => {
    expect(pickLang('ar', ['es-ES'])).toBe('ar');
    expect(pickLang('xx', ['es-MX', 'en'])).toBe('es');
    expect(pickLang(null, ['ja', 'ko'])).toBe('ja');
    expect(pickLang(null, ['pt-BR'])).toBe('pt');
    expect(pickLang(null, ['ur-PK', 'it'])).toBe('en');
    expect(pickLang(null, ['en-US'])).toBe('en');
  });

  it("tells the builder's own text from English messages, which are marked lang=en", () => {
    const { ar, fr } = MESSAGES;
    expect(ownText(ar, fill(ar.translate.stillLong, { list: 'x' }))).toBe(true);
    expect(ownText(ar, ar.ai.requestFailed)).toBe(true);
    expect(ownText(ar, 'This reply cannot be used. chrome.nav: Invalid option')).toBe(false);
    expect(ownText(fr, 'Cancelled')).toBe(false);
    for (const zh of [MESSAGES['zh-Hans'], MESSAGES['zh-Hant']]) {
      expect(ownText(zh, fill(zh.translate.stillLong, { list: 'x' }))).toBe(true);
      expect(ownText(zh, zh.ai.requestFailed)).toBe(true);
      // A short head before the first mark still counts.
      expect(ownText(zh, fill(zh.wizard.step, { at: 1, count: 2 }))).toBe(true);
      expect(ownText(zh, 'This reply cannot be used. chrome.nav: Invalid option')).toBe(false);
    }
  });

  it('fills marks and leaves unknown ones', () => {
    expect(fill(MESSAGES.en.wizard.step, { at: 1, count: 2 })).toBe('Step 1 of 2');
    expect(fill('{a} {b}', { a: 'x' })).toBe('x {b}');
  });

  it('sets lang and dir before paint the same way as pickLang', () => {
    expect(SHIPPED_LANGS).toEqual(Object.keys(MESSAGES));
    expect(RTL_LANGS).toEqual(SHIPPED_LANGS.filter((l) => dirFor(l) === 'rtl'));
    const run = (saved: string | null, languages: string[], storage = true) => {
      const html = { lang: '', dir: '' };
      const localStorage = {
        getItem: (k: string) => {
          if (!storage) throw new Error('blocked');
          return k === BUILDER_LANG_KEY ? saved : null;
        }
      };
      new Function('localStorage', 'navigator', 'document', BUILDER_LANG_SCRIPT)(
        localStorage,
        { languages, language: languages[0] },
        { documentElement: html }
      );
      return html;
    };
    expect(run('ar', ['en-US'])).toEqual({ lang: 'ar', dir: 'rtl' });
    expect(run(null, ['ur-PK', 'en'])).toEqual({ lang: 'en', dir: 'ltr' });
    expect(run(null, ['ru-RU'])).toEqual({ lang: 'ru', dir: 'ltr' });
    expect(run('xx', ['es-MX'])).toEqual({ lang: 'es', dir: 'ltr' });
    expect(run(null, ['it'])).toEqual({ lang: 'en', dir: 'ltr' });
    expect(run('ar', ['de'], false)).toEqual({ lang: 'de', dir: 'ltr' });
  });

  it('maps Chinese tags by script the same way in pickLang, the script before paint and the site strings', () => {
    const run = (tag: string) => {
      const html = { lang: '', dir: '' };
      new Function('localStorage', 'navigator', 'document', BUILDER_LANG_SCRIPT)(
        { getItem: () => null },
        { languages: [tag], language: tag },
        { documentElement: html }
      );
      return html.lang;
    };
    const table = {
      zh: 'zh-Hans',
      'zh-CN': 'zh-Hans',
      'zh-SG': 'zh-Hans',
      'zh-MY': 'zh-Hans',
      'zh-Hans': 'zh-Hans',
      'zh-Hans-HK': 'zh-Hans',
      'zh-hans-tw': 'zh-Hans',
      'zh-TW': 'zh-Hant',
      'zh-HK': 'zh-Hant',
      'zh-MO': 'zh-Hant',
      'zh-Hant': 'zh-Hant',
      'zh-Hant-CN': 'zh-Hant',
      'ZH-HANT-tw': 'zh-Hant',
      'es-MX': 'es',
      'en-US': 'en',
      'pt-BR': 'pt',
      'ko-KR': 'ko',
      ja: 'ja',
      it: 'en'
    };
    for (const [tag, want] of Object.entries(table)) {
      expect([tag, pickLang(null, [tag])]).toEqual([tag, want]);
      expect([tag, run(tag)]).toEqual([tag, want]);
      expect([tag, stringsFor(tag)]).toEqual([tag, STRINGS[want]]);
      if (want !== 'en') expect([tag, langKey(tag)]).toEqual([tag, want]);
    }
  });
});
