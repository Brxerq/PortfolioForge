import { describe, expect, it } from 'vitest';
import { fill, LANGUAGES, MESSAGES, pickLang } from './index';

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

  it('lists every language under its own name, and nothing is empty', () => {
    expect(LANGUAGES.map((l) => l.id).sort()).toEqual(Object.keys(MESSAGES).sort());
    for (const m of Object.values(MESSAGES)) for (const v of Object.values(shape(m))) expect(v).toBeDefined();
    for (const m of Object.values(MESSAGES))
      expect(Object.values(m.labels).every((v) => typeof v === 'string' && v.length > 0)).toBe(true);
  });

  it('picks the saved language, else the browser one if shipped, else English', () => {
    expect(pickLang('ar', ['es-ES'])).toBe('ar');
    expect(pickLang('xx', ['es-MX', 'en'])).toBe('es');
    expect(pickLang(null, ['ja', 'ko'])).toBe('en');
    expect(pickLang(null, ['en-US'])).toBe('en');
  });

  it('fills marks and leaves unknown ones', () => {
    expect(fill(MESSAGES.en.wizard.step, { at: 1, count: 2 })).toBe('Step 1 of 2');
    expect(fill('{a} {b}', { a: 'x' })).toBe('x {b}');
  });
});
