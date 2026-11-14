import { describe, expect, it } from 'vitest';
import { dirFor } from '@portfolioforge/engine';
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

  it('picks the saved language, else the browser one if shipped, else English', () => {
    expect(pickLang('ar', ['es-ES'])).toBe('ar');
    expect(pickLang('xx', ['es-MX', 'en'])).toBe('es');
    expect(pickLang(null, ['ja', 'ko'])).toBe('en');
    expect(pickLang(null, ['en-US'])).toBe('en');
  });

  it("tells the builder's own text from English messages, which are marked lang=en", () => {
    const { ar, fr } = MESSAGES;
    expect(ownText(ar, fill(ar.translate.stillLong, { list: 'x' }))).toBe(true);
    expect(ownText(ar, ar.ai.requestFailed)).toBe(true);
    expect(ownText(ar, 'This reply cannot be used. chrome.nav: Invalid option')).toBe(false);
    expect(ownText(fr, 'Cancelled')).toBe(false);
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
    expect(run(null, ['ur-PK', 'en'])).toEqual({ lang: 'ur', dir: 'rtl' });
    expect(run('xx', ['es-MX'])).toEqual({ lang: 'es', dir: 'ltr' });
    expect(run(null, ['ja'])).toEqual({ lang: 'en', dir: 'ltr' });
    expect(run('ar', ['de'], false)).toEqual({ lang: 'de', dir: 'ltr' });
  });
});
