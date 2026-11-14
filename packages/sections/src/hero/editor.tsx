'use client';
import { useId } from 'react';
import type { EditorProps } from '@portfolioforge/engine';
import { GAME_IDS, type GameId } from '@portfolioforge/schema';
import { CheckField, FieldGroup, TextField } from '@portfolioforge/ui';
import { GAME_EN } from '@portfolioforge/themes';
import type { HeroContent } from './schema';

const MAX_CTAS = 2;

export default function HeroEditor({ value, onChange, errors }: EditorProps<HeroContent>) {
  const gameId = useId();
  const set = (patch: Partial<HeroContent>) => onChange({ ...value, ...patch });
  const setCta = (i: number, patch: Partial<HeroContent['ctas'][number]>) =>
    set({ ctas: value.ctas.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  return (
    <>
      <CheckField label="Show photo" checked={value.showAvatar} onChange={(showAvatar) => set({ showAvatar })} />
      <CheckField
        label="Show availability"
        checked={value.showAvailability}
        onChange={(showAvailability) => set({ showAvailability })}
      />
      {value.ctas.map((cta, i) => (
        <FieldGroup key={i} legend={`Button ${i + 1}`}>
          <TextField
            label="Label"
            value={cta.label}
            maxLength={40}
            required
            error={errors[`ctas[${i}].label`]}
            onChange={(label) => setCta(i, { label })}
          />
          <TextField
            label="Link"
            value={cta.href}
            hint="https://…, mailto:…, tel:… or #section"
            required
            error={errors[`ctas[${i}].href`]}
            onChange={(href) => setCta(i, { href })}
          />
          <button
            type="button"
            className="pf-button"
            onClick={() => set({ ctas: value.ctas.filter((_, j) => j !== i) })}
          >
            Remove button {i + 1}
          </button>
        </FieldGroup>
      ))}
      <div className="pf-field">
        <label htmlFor={gameId}>Game</label>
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
          <option value="">None</option>
          {GAME_IDS.map((g) => (
            <option key={g} value={g}>
              {GAME_EN.games[g].label}
            </option>
          ))}
        </select>
      </div>
      <FieldGroup legend="Games as tabs">
        <p className="pf-field-hint">Pick 2 or more to show tabs. The Game above opens first.</p>
        {GAME_IDS.map((g) => (
          <CheckField
            key={g}
            label={GAME_EN.games[g].label}
            checked={!!value.games?.includes(g)}
            onChange={(on) => {
              // None picked removes the key.
              const games = GAME_IDS.filter((x) => (x === g ? on : value.games?.includes(x)));
              const next: typeof value = { ...value, games };
              if (!games.length) delete next.games;
              onChange(next);
            }}
          />
        ))}
      </FieldGroup>
      {value.ctas.length < MAX_CTAS && (
        <button
          type="button"
          className="pf-button"
          onClick={() => set({ ctas: [...value.ctas, { label: '', href: '' }] })}
        >
          Add button
        </button>
      )}
    </>
  );
}
