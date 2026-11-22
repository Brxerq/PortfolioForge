import { describe, expect, it } from 'vitest';
import { themes } from './index';
import { THEME_WORDS, themeWords, WORD_LANGUAGES } from './theme-words';

const placeholders = (s: string) => [...s.matchAll(/\{\w+\}/g)].sort().join(' ');
const shape = (w: Record<string, string>) =>
  Object.fromEntries(Object.entries(w).map(([k, v]) => [k, placeholders(v)]));

describe('theme words', () => {
  it('every built theme but Classic has its own words', () => {
    const built = Object.keys(themes).filter((id) => id !== 'classic');
    expect(Object.keys(THEME_WORDS).sort()).toEqual(built.sort());
  });

  describe.each(Object.entries(THEME_WORDS))('%s', (_, words) => {
    it('has every page language', () => {
      expect(Object.keys(words!).sort()).toEqual([...WORD_LANGUAGES].sort());
    });

    it.each(WORD_LANGUAGES)('%s has every key and placeholder of English, and no other', (lang) => {
      expect(shape(words![lang])).toEqual(shape(words!.en));
      for (const v of Object.values(words![lang])) expect(v.trim()).not.toBe('');
    });
  });

  it('falls back to English for a missing key and gives {} to a theme without words', () => {
    const saved = THEME_WORDS.terminal;
    THEME_WORDS.terminal = { ...saved!, en: { hi: 'Hello', bye: 'Bye' }, ja: { hi: 'こんにちは' } } as never;
    try {
      expect(themeWords('terminal', 'ja')).toEqual({ hi: 'こんにちは', bye: 'Bye' });
      expect(themeWords('terminal', 'ur')).toEqual({ hi: 'Hello', bye: 'Bye' });
      expect(themeWords('terminal', 'xx')).toEqual({ hi: 'Hello', bye: 'Bye' });
    } finally {
      THEME_WORDS.terminal = saved;
    }
    expect(themeWords('classic', 'en')).toEqual({});
  });
});
