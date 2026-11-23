'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { Chrome, type PortfolioConfig } from '@portfolioforge/schema';
import { getTheme, offered } from '@portfolioforge/themes';
import { FieldGroup } from '@portfolioforge/ui';
import { fill, useT } from '../lib/i18n';
import { labelFor } from '../lib/labels';
import { sectionLabel } from '../lib/problems';
import type { Store } from '../lib/store';

type Props = { config: PortfolioConfig; store: Store };
type ChromeOf = PortfolioConfig['chrome'];
/** chrome.navSections takes 8 ids at most. */
const MAX = 8;

function Select<T extends string>({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: T;
  options: Record<T, string>;
  onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div className="pf-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="pf-select" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {(Object.entries(options) as [T, string][]).map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * The options of one chrome choice, in the schema's order, named in the builder's language, without the ones the theme
 * leaves out (theme.hide) but with the one the page has now.
 */
const named = <K extends 'nav' | 'footer' | 'dock'>(
  key: K,
  names: Record<ChromeOf[K], string>,
  hidden?: readonly string[],
  value = ''
) =>
  Object.fromEntries(
    offered(hidden, Chrome.shape[key].options as readonly string[], value).map((o) => [o, names[o as ChromeOf[K]]])
  ) as Record<ChromeOf[K], string>;

/** The nav, footer and dock (chrome), and the sections the nav links to (chrome.navSections), in the Design step. */
export function ChromeControls({ config, store }: Props) {
  const t = useT();
  const w = t.chrome;
  const hintId = useId();
  const pickId = useId();
  const { chrome } = config;
  const { hide } = getTheme(config.look.theme);
  const set = <K extends 'nav' | 'footer' | 'dock'>(key: K, value: ChromeOf[K]) =>
    store.change(`chrome:${key}`, (c) => ({ ...c, chrome: { ...c.chrome, [key]: value } }));

  // Picked ids that are no longer sections are left out here, and dropped on the next change.
  const byId = new Map(config.sections.map((s) => [s.id, s]));
  const picked = (chrome.navSections ?? []).filter((id) => byId.has(id));
  const free = config.sections.filter((s) => s.enabled && !picked.includes(s.id));
  const [toAdd, setToAdd] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  // Up, Down and Remove change the rows under the focused button: the focus goes where the next press is useful.
  const refocus = useRef<{ id: string; action: 'up' | 'down' } | { removed: number } | null>(null);
  useEffect(() => {
    const r = refocus.current;
    refocus.current = null;
    if (!r || !listRef.current) return;
    if ('removed' in r) {
      // The add picker; without one (nothing left to add), the row before, or the group's first control.
      const rows = listRef.current.querySelectorAll('[data-nav-section]');
      return (
        document.getElementById(pickId) ??
        rows[Math.max(0, r.removed - 1)]?.querySelector<HTMLElement>('[data-action="remove"]') ??
        listRef.current.closest('fieldset')?.querySelector<HTMLElement>('select, button')
      )?.focus();
    }
    const row = listRef.current.querySelector(`[data-nav-section="${CSS.escape(r.id)}"]`);
    // The same action on the moved row, or its other move button once the row is at the end.
    (
      row?.querySelector<HTMLButtonElement>(`[data-action="${r.action}"]:not(:disabled)`) ??
      row?.querySelector<HTMLButtonElement>('button:not(:disabled)')
    )?.focus();
  });
  const adding = free.some((s) => s.id === toAdd) ? toAdd : (free[0]?.id ?? '');
  const setPicked = (ids: string[]) =>
    store.change('chrome:navSections', (c) => {
      const next = { ...c.chrome, navSections: ids };
      // The last one out removes the key: the theme's own links come back.
      if (!ids.length) delete (next as Partial<ChromeOf>).navSections;
      return { ...c, chrome: next };
    });
  const move = (i: number, by: number) => {
    refocus.current = { id: picked[i]!, action: by < 0 ? 'up' : 'down' };
    const ids = [...picked];
    [ids[i], ids[i + by]] = [ids[i + by]!, ids[i]!];
    setPicked(ids);
  };
  const list = labelFor('navSections');

  return (
    <FieldGroup legend={w.title}>
      <Select
        label={labelFor('nav')}
        value={chrome.nav}
        options={named('nav', w.navs)}
        onChange={(v) => set('nav', v)}
      />
      <Select
        label={labelFor('footer')}
        value={chrome.footer}
        options={named('footer', w.footers, hide?.footer, chrome.footer)}
        onChange={(v) => set('footer', v)}
      />
      <Select
        label={labelFor('dock')}
        value={chrome.dock}
        options={named('dock', w.docks, hide?.dock, chrome.dock)}
        onChange={(v) => set('dock', v)}
      />
      <p className="pf-field-hint">{w.wide}</p>
      <div ref={listRef} className="pf-list" role="group" aria-label={list} aria-describedby={hintId}>
        <p className="pf-list-label">
          {list}{' '}
          <span>
            ({picked.length}
            {fill(t.form.of, { max: MAX })})
          </span>
        </p>
        <p id={hintId} className="pf-field-hint">
          {picked.length ? w.sectionsLimit : w.sectionsEmpty}
        </p>
        {picked.map((id, i) => {
          const name = sectionLabel(byId.get(id)!);
          return (
            <div key={id} className="pf-item pf-item-plain" data-nav-section={id}>
              <span className="pf-item-title">{name}</span>
              <div className="pf-actions">
                <button
                  type="button"
                  className="pf-button"
                  data-action="up"
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                  aria-label={fill(t.form.moveUp, { name })}
                >
                  {t.form.up}
                </button>
                <button
                  type="button"
                  className="pf-button"
                  data-action="down"
                  disabled={i === picked.length - 1}
                  onClick={() => move(i, 1)}
                  aria-label={fill(t.form.moveDown, { name })}
                >
                  {t.form.down}
                </button>
                <button
                  type="button"
                  className="pf-button"
                  data-action="remove"
                  onClick={() => {
                    refocus.current = { removed: i };
                    setPicked(picked.filter((x) => x !== id));
                  }}
                  aria-label={fill(t.form.remove, { name })}
                >
                  {t.form.removeButton}
                </button>
              </div>
            </div>
          );
        })}
        {picked.length < MAX && free.length ? (
          <div className="pf-field">
            <label htmlFor={pickId}>{w.pick}</label>
            <select id={pickId} className="pf-select" value={adding} onChange={(e) => setToAdd(e.target.value)}>
              {free.map((s) => (
                <option key={s.id} value={s.id}>
                  {sectionLabel(s)}
                </option>
              ))}
            </select>
            <button type="button" className="pf-button pf-add" onClick={() => setPicked([...picked, adding])}>
              {fill(t.form.add, { list })}
            </button>
          </div>
        ) : null}
      </div>
    </FieldGroup>
  );
}
