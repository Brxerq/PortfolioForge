'use client';
import { LANGUAGES, setLang, useLang, useT, type Lang } from '../lib/i18n';

/** The builder's own language, kept in this browser. The page's language is Site, Language. */
export function LanguageSwitch() {
  const lang = useLang();
  const t = useT();
  return (
    <select
      className="pf-select"
      // Its own width, never squeezed: in the top bar it sits beside icon buttons (builder.css is not this file's).
      style={{ inlineSize: 'auto', flexShrink: 0 }}
      aria-label={t.language}
      title={t.language}
      value={lang}
      onChange={(e) => setLang(e.target.value as Lang)}
    >
      {LANGUAGES.map((l) => (
        <option key={l.id} value={l.id} lang={l.id}>
          {l.name}
        </option>
      ))}
    </select>
  );
}
