'use client';
import { useId } from 'react';
import { stringsFor, type EditorProps } from '@portfolioforge/engine';
import { GAME_IDS, type GameId } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { CheckField, FieldGroup, TextField } from '@portfolioforge/ui';
import { fill, useLang, useT } from '../lib/i18n';
import { toJson } from '../lib/json-schema';
import { labelFor } from '../lib/labels';
import { Hint } from './said';
// Type only: the sections package exports its registry, whose schemas are typed `any`, not the hero's schema.
import type { HeroContent } from '../../../packages/sections/src/hero/schema';

// The limits come from the hero's schema, as the generated forms read theirs.
const { ctas, games: gameList } = toJson(registry.hero!.schema).properties!;
const MAX_CTAS = ctas!.maxItems!;
const MAX_LABEL = ctas!.items!.properties!.label!.maxLength;
const MAX_GAMES = gameList!.maxItems!;

/** The hero's own form: its buttons as numbered groups, and its games. */
export default function HeroEditor({ value, onChange, errors }: EditorProps<HeroContent>) {
  const gameId = useId();
  const m = useT();
  const t = m.hero;
  // Game names in the builder's language.
  const games = stringsFor(useLang()).game.games;
  // Only when a box is left to turn off: GAME_IDS now has exactly the maximum.
  const full = (value.games?.length ?? 0) >= MAX_GAMES && GAME_IDS.length > MAX_GAMES;
  const set = (patch: Partial<HeroContent>) => onChange({ ...value, ...patch });
  const setCta = (i: number, patch: Partial<HeroContent['ctas'][number]>) =>
    set({ ctas: value.ctas.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  return (
    <>
      <CheckField label={t.showAvatar} checked={value.showAvatar} onChange={(showAvatar) => set({ showAvatar })} />
      <CheckField
        label={t.showAvailability}
        checked={value.showAvailability}
        onChange={(showAvailability) => set({ showAvailability })}
      />
      {/* The score's jump to a field finds a button by this list key and its number, and its fields by
          `labelFor` (apps/builder/lib/score/go.ts): keep the labels from there. */}
      <div data-pf-list="ctas" style={{ display: 'contents' }}>
        {value.ctas.map((cta, i) => (
          <FieldGroup key={i} legend={fill(t.button, { n: i + 1 })}>
            <TextField
              label={labelFor('label', m)}
              value={cta.label}
              maxLength={MAX_LABEL}
              required
              error={errors[`ctas[${i}].label`]}
              onChange={(label) => setCta(i, { label })}
            />
            <TextField
              label={labelFor('href', m)}
              value={cta.href}
              dir="ltr"
              hint={<Hint text={m.hints.link} />}
              required
              error={errors[`ctas[${i}].href`]}
              onChange={(href) => setCta(i, { href })}
            />
            <button
              type="button"
              className="pf-button"
              onClick={() => set({ ctas: value.ctas.filter((_, j) => j !== i) })}
            >
              {fill(t.removeButton, { n: i + 1 })}
            </button>
          </FieldGroup>
        ))}
      </div>
      <div className="pf-field">
        <label htmlFor={gameId}>{t.game}</label>
        <select
          id={gameId}
          className="pf-select"
          value={value.game ?? ''}
          onChange={(e) => {
            // None removes the key: an absent game is no game.
            const next: typeof value = { ...value, game: e.target.value as GameId };
            if (!e.target.value) delete next.game;
            onChange(next);
          }}
        >
          <option value="">{t.noGame}</option>
          {GAME_IDS.map((g) => (
            <option key={g} value={g}>
              {games[g].label}
            </option>
          ))}
        </select>
      </div>
      <FieldGroup legend={t.tabs}>
        <p className="pf-field-hint">{t.tabsHint}</p>
        {full && <p className="pf-field-hint">{fill(t.tabsMax, { max: MAX_GAMES })}</p>}
        {GAME_IDS.map((g) => {
          const checked = !!value.games?.includes(g);
          // CheckField's own markup, with `disabled`: once the schema's maximum is picked, only a tick comes off.
          return (
            <label key={g} className="pf-check">
              <input
                type="checkbox"
                checked={checked}
                disabled={full && !checked}
                onChange={(e) => {
                  // None picked removes the key.
                  const games = GAME_IDS.filter((x) => (x === g ? e.target.checked : value.games?.includes(x)));
                  const next: typeof value = { ...value, games };
                  if (!games.length) delete next.games;
                  onChange(next);
                }}
              />
              {games[g].label}
            </label>
          );
        })}
      </FieldGroup>
      {value.ctas.length < MAX_CTAS && (
        <button
          type="button"
          className="pf-button"
          onClick={() => set({ ctas: [...value.ctas, { label: '', href: '' }] })}
        >
          {t.addButton}
        </button>
      )}
    </>
  );
}
