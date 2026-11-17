'use client';
import { useId } from 'react';
import { BUILTIN_GROUPS, BUILTINS, stringsFor, type EditorProps } from '@portfolioforge/engine';
import { GAME_IDS, THEME_IDS, type GameId } from '@portfolioforge/schema';
import { GAMES, registry } from '@portfolioforge/sections';
import { themes } from '@portfolioforge/themes';
import { CheckField, FieldGroup, TextField } from '@portfolioforge/ui';
import { fill, useLang, useT } from '../lib/i18n';
import { toJson } from '../lib/json-schema';
import { labelFor } from '../lib/labels';
import { useBuilder } from '../lib/store';
import { Hint } from './said';
import { PictureField } from './picture-field';
import './hero-editor.css';
// Type only: the sections package exports its registry, whose schemas are typed `any`, not the hero's schema.
import type { HeroContent } from '../../../packages/sections/src/hero/schema';

// The limits come from the hero's schema, as the generated forms read theirs.
const { ctas, games: gameList } = toJson(registry.hero!.schema).properties!;
const MAX_CTAS = ctas!.maxItems!;
const MAX_LABEL = ctas!.items!.properties!.label!.maxLength;
const MAX_GAMES = gameList!.maxItems!;
// The built-in pixel scenes, shown as thumbnails; their names as the picture list writes them.
const SCENES = BUILTIN_GROUPS.find((g) => g.ids[0]?.startsWith('pixel-scene-'))?.ids ?? [];
const words = (id: string) => id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());

/** The hero's own form: its buttons as numbered groups, and its games. */
export default function HeroEditor({ value, onChange, errors }: EditorProps<HeroContent>) {
  const gameId = useId();
  const m = useT();
  const t = m.hero;
  // Game names in the builder's language.
  const games = stringsFor(useLang()).game.games;
  const full = (value.games?.length ?? 0) >= MAX_GAMES;
  // The page's own theme's games first, then Classic's, then the other themes'. Every game stays in the list,
  // so a pick from another theme still shows. A theme with no games of its own keeps the plain list.
  const theme = useBuilder()[0].history.config.look.theme;
  const groups = [...new Set([theme, 'classic' as const, ...THEME_IDS])]
    .map((id) => ({ id, ids: GAME_IDS.filter((g) => GAMES[g].theme === id) }))
    .filter((g) => g.ids.length);
  const grouped = groups[0]?.id === theme;
  const ordered = grouped ? groups.flatMap((g) => g.ids) : GAME_IDS;
  const set = (patch: Partial<HeroContent>) => onChange({ ...value, ...patch });
  const setScene = (scene: unknown) => {
    const next = { ...value, scene: scene as HeroContent['scene'] };
    if (!scene) delete next.scene;
    onChange(next);
  };
  const setCta = (i: number, patch: Partial<HeroContent['ctas'][number]>) =>
    set({ ctas: value.ctas.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  return (
    <>
      {/* First in the form, with a thumbnail of each pixel scene: a long list alone hid them. */}
      <PictureField label={t.scene} name="scene" value={value.scene} required={false} onChange={setScene}>
        <div className="pf-scene-picks" role="group" aria-label={t.pixelScenes}>
          {SCENES.map((id) => {
            const Scene = BUILTINS[id]!;
            const asset = `builtin:${id}`;
            return (
              <button
                key={id}
                type="button"
                className="pf-scene-pick"
                aria-label={words(id)}
                aria-pressed={value.scene?.asset === asset}
                onClick={() => setScene({ asset })}
              >
                <Scene label="" />
              </button>
            );
          })}
        </div>
      </PictureField>
      <p className="pf-field-hint">{t.sceneHint}</p>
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
          {grouped
            ? groups.map((group) => (
                <optgroup key={group.id} label={fill(t.gamesOf, { theme: themes[group.id]?.label ?? group.id })}>
                  {group.ids.map((g) => (
                    <option key={g} value={g}>
                      {games[g].label}
                    </option>
                  ))}
                </optgroup>
              ))
            : GAME_IDS.map((g) => (
                <option key={g} value={g}>
                  {games[g].label}
                </option>
              ))}
        </select>
      </div>
      <FieldGroup legend={t.tabs}>
        <p className="pf-field-hint">{t.tabsHint}</p>
        {full && <p className="pf-field-hint">{fill(t.tabsMax, { max: MAX_GAMES })}</p>}
        {ordered.map((g) => {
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
