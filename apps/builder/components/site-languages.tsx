'use client';
import { useId, useMemo, useState } from 'react';
import { texts, untranslated } from '@portfolioforge/engine';
import { registry } from '@portfolioforge/sections';
import { CheckField, TextField } from '@portfolioforge/ui';
import { isLanguage, MAX_LANGUAGES, withLanguage } from '../lib/ai/translate';
import { fill, LANGUAGES, useT } from '../lib/i18n';
import { setPreviewLanguage, usePreviewLanguage } from '../lib/preview-language';
import type { SlotProps } from './slots/types';
import './site-languages.css';

const OTHER = 'other';

/** A language's name in that language (العربية), or the tag where the browser has no name for it. */
export function nativeName(tag: string) {
  try {
    return new Intl.DisplayNames([tag], { type: 'language' }).of(tag) ?? tag;
  } catch {
    return tag;
  }
}

/**
 * The site's other languages (config.translations), under the Site form: each with how many texts still show in
 * the main language, Preview, Edit texts (by hand, no AI needed) and Remove. Add language starts an empty one.
 */
export function SiteLanguages({ config, store, issues }: SlotProps) {
  const t = useT().languages;
  const tr = useT().translate;
  const id = useId();
  const shown = usePreviewLanguage();
  const [editing, setEditing] = useState<string | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const list = config.translations ?? [];
  const taken = new Set([config.site.language, ...list.map((l) => l.language)]);
  const choices = LANGUAGES.filter((l) => !taken.has(l.id));
  const [pick, setPick] = useState<string>(choices[0]?.id ?? OTHER);
  const [other, setOther] = useState('');
  const chosen = choices.some((c) => c.id === pick) ? pick : (choices[0]?.id ?? OTHER);
  const tag = chosen === OTHER ? other.trim() : chosen;
  const error = chosen === OTHER && tag && !isLanguage(tag) ? tr.tagError : taken.has(tag) ? t.exists : undefined;
  const full = list.length >= MAX_LANGUAGES;
  const problems = issues.filter((i) => i.path.startsWith('translations'));

  const add = () => {
    store.change('translations', (c) => withLanguage(c, tag, {}));
    setOther('');
    setEditing(tag);
  };
  const remove = (language: string) => {
    store.change('translations', (c) => {
      const next = (c.translations ?? []).filter((l) => l.language !== language);
      return { ...c, translations: next.length ? next : undefined };
    });
    if (shown === language) setPreviewLanguage(null);
    if (editing === language) setEditing(null);
    setAsking(null);
  };

  return (
    <section className="pf-site-languages" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>{t.title}</h3>
      <p className="pf-field-hint">{fill(t.main, { name: nativeName(config.site.language) })}</p>
      {list.length === 0 && <p className="pf-field-hint">{t.none}</p>}
      {list.length > 0 && (
        <ul className="pf-site-languages-list">
          {list.map((l) => {
            const name = nativeName(l.language);
            const missing = untranslated(config, l.language, registry).length;
            return (
              <li key={l.language}>
                <div className="pf-site-languages-row">
                  <span lang={l.language} className="pf-site-languages-name">
                    {name}
                  </span>
                  <span className="pf-field-hint">{missing ? fill(t.missing, { count: missing }) : t.complete}</span>
                  <div className="pf-actions">
                    <button
                      type="button"
                      className="pf-button"
                      aria-pressed={shown === l.language}
                      onClick={() => setPreviewLanguage(shown === l.language ? null : l.language)}
                    >
                      {t.preview}
                    </button>
                    <button
                      type="button"
                      className="pf-button"
                      aria-expanded={editing === l.language}
                      onClick={() => setEditing(editing === l.language ? null : l.language)}
                    >
                      {editing === l.language ? t.close : t.edit}
                    </button>
                    <button type="button" className="pf-button" onClick={() => setAsking(l.language)}>
                      {t.remove}
                    </button>
                  </div>
                </div>
                {asking === l.language && (
                  <div className="pf-site-languages-ask" role="alertdialog" aria-label={t.remove}>
                    <p>{fill(t.removeAsk, { name, count: Object.keys(l.texts).length })}</p>
                    <div className="pf-actions">
                      <button type="button" className="pf-button" data-danger="" onClick={() => remove(l.language)}>
                        {t.remove}
                      </button>
                      <button type="button" className="pf-button" onClick={() => setAsking(null)} autoFocus>
                        {t.cancel}
                      </button>
                    </div>
                  </div>
                )}
                {editing === l.language && <EditTexts config={config} store={store} language={l.language} />}
              </li>
            );
          })}
        </ul>
      )}
      {problems.length > 0 && (
        <ul className="pf-field-error" role="alert">
          {problems.map((p) => (
            <li key={p.message}>{p.message}</li>
          ))}
        </ul>
      )}
      {full ? (
        <p className="pf-field-hint">{t.full}</p>
      ) : (
        <div className="pf-site-languages-add">
          <div className="pf-field">
            <label htmlFor={`${id}-add`}>{tr.into}</label>
            <select id={`${id}-add`} className="pf-select" value={chosen} onChange={(e) => setPick(e.target.value)}>
              {choices.map((l) => (
                <option key={l.id} value={l.id} lang={l.id}>
                  {l.name}
                </option>
              ))}
              <option value={OTHER}>{tr.other}</option>
            </select>
          </div>
          {chosen === OTHER && (
            <TextField
              label={tr.tag}
              dir="ltr"
              hint={tr.tagHint}
              error={error}
              maxLength={20}
              value={other}
              onChange={setOther}
            />
          )}
          {chosen !== OTHER && error && <p className="pf-field-error">{error}</p>}
          <div className="pf-actions">
            <button type="button" className="pf-button" disabled={!tag || !!error} onClick={add}>
              {t.add}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

/** Each text of the page in the main language, with its translation to type or fix. Empty shows the main text. */
function EditTexts({ config, store, language }: Pick<SlotProps, 'config' | 'store'> & { language: string }) {
  const t = useT().languages;
  // The texts that had no translation when "only these" was ticked: one that gets one stays until it is unticked.
  const [only, setOnly] = useState<Set<string> | null>(null);
  const dict = config.translations?.find((l) => l.language === language)?.texts ?? {};
  // Each text once, in page order: worked out again when the main text changes, not on each typed translation.
  const all = useMemo(() => {
    const seen = new Set<string>();
    return texts(config, registry, true)
      .flatMap((p) => p.entries)
      .filter((e) => !seen.has(e.text) && seen.add(e.text));
  }, [config.profile, config.site, config.sections, config.assets]);
  const rows = only ? all.filter((e) => only.has(e.text)) : all;
  const set = (text: string, value: string) =>
    store.change(`translations.${language}`, (c) => {
      const now = c.translations?.find((l) => l.language === language)?.texts ?? {};
      return withLanguage(c, language, { ...now, ...Object.fromEntries([[text, value]]) });
    });
  return (
    <div className="pf-site-languages-texts" role="group" aria-label={fill(t.textsOf, { name: nativeName(language) })}>
      <CheckField
        label={t.onlyMissing}
        checked={!!only}
        onChange={(on) =>
          setOnly(on ? new Set(all.filter((e) => !Object.hasOwn(dict, e.text)).map((e) => e.text)) : null)
        }
      />
      <p className="pf-field-hint">{t.emptyHint}</p>
      {rows.map((e) => (
        <TextField
          key={e.text}
          label={e.text}
          value={Object.hasOwn(dict, e.text) ? dict[e.text]! : ''}
          multiline={e.text.length > 80}
          maxLength={e.max}
          onChange={(v) => set(e.text, v)}
        />
      ))}
    </div>
  );
}
