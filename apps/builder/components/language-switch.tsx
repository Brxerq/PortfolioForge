'use client';
import { LANGUAGES, setLang, useLang, useT, type Lang } from '../lib/i18n';

/**
 * The builder's own language, kept in this browser. The page's language is Site, Language. On a phone the bar
 * shows only the short code (`.pf-lang-code`, builder.css) over the select, which keeps its full name and list.
 */
export function LanguageSwitch() {
  const lang = useLang();
  const t = useT();
  const picked = LANGUAGES.find((l) => l.id === lang);
  return (
    <span className="pf-lang">
      <span className="pf-lang-code" aria-hidden lang={lang}>
        {picked && 'code' in picked ? picked.code : lang.toUpperCase()}
      </span>
      <select
        className="pf-select"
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
    </span>
  );
}
