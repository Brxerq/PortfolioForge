/**
 * Every fixed string the generated site shows. Add a language by adding a key with the same shape.
 * The visitor-facing content itself (name, bio, ...) comes from the config.
 */
const en = {
  skipToContent: 'Skip to content',
  avatarAlt: (name: string) => `Portrait of ${name}`
};

export type Strings = typeof en;
export const STRINGS: Record<string, Strings> = { en };

/** `en-GB` falls back to `en`, and anything unknown to English. */
export const stringsFor = (language: string): Strings => STRINGS[language] ?? STRINGS[language.split('-')[0]!] ?? en;
