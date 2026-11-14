'use client';
import { Fragment, useId } from 'react';
import {
  Chrome,
  Decor,
  Look,
  STYLE_OPTIONS,
  STYLE_PARTS,
  THEME_OPTION_DEFAULTS,
  ThemeOptions,
  themeOptionValues,
  type PortfolioConfig,
  type StylePart
} from '@portfolioforge/schema';
import { getTheme, namePlateSvg, namePlateUnknown, PART_COLOR_TARGETS, themes } from '@portfolioforge/themes';
import { CheckField, FieldGroup, TextField } from '@portfolioforge/ui';
import { colorsNow, downloadSvg } from '../lib/download-svg';
import { fill, messagesNow, useT } from '../lib/i18n';
import { labelFor } from '../lib/labels';
import { applyPreset, PRESETS, setThemeOption, switchTheme } from '../lib/presets';
import type { Store } from '../lib/store';
import { ThemeCards } from './theme-cards';

type Props = { config: PortfolioConfig; store: Store };

type Design = ReturnType<typeof useT>['design'];
// Option lists come from the schema. A new choice there fails the typecheck here until it has a name.
const separators = (m: Design) =>
  Object.fromEntries(
    Chrome.shape.separator.options.map((o) => [o, (m.separators satisfies Record<typeof o, string>)[o]])
  ) as Record<PortfolioConfig['chrome']['separator'], string>;
const gridSizes = (m: Design) => {
  const names: Record<PortfolioConfig['decor']['grid']['size'], string> = { 24: m.small, 32: m.medium, 48: m.large };
  return Object.fromEntries(
    Decor.shape.grid.shape.size.options.map(({ value }) => [String(value), `${names[value]} (${value} px)`])
  );
};

/** For the top bar (builder.tsx): each name is read when used, so it follows the builder's language. */
export const PART_LABELS = Object.defineProperties(
  {},
  Object.fromEntries(STYLE_PARTS.map((p) => [p, { enumerable: true, get: () => messagesNow().parts[p] }]))
) as Record<StylePart, string>;
const optionLabel = (o: string) => o.charAt(0).toUpperCase() + o.slice(1);
/** The parts that can have their own colour (look.colors). */
const isColorPart = (part: StylePart): part is keyof NonNullable<PortfolioConfig['look']['colors']> & StylePart =>
  part === 'canvas' || part in PART_COLOR_TARGETS;
/**
 * A part's own colour shows only where it draws: the moving background while one is on, and the avatar ring
 * unless it is off, or spinning outside Classic (only Classic's top bar has a spinning ring).
 */
function colorShows(part: StylePart, c: PortfolioConfig) {
  const option = c.look.style?.[part] ?? STYLE_OPTIONS[part][0];
  if (part === 'canvas') return option !== 'none';
  if (part === 'avatarRing') return option !== 'none' && (option !== 'spin' || c.look.theme === 'classic');
  return true;
}
/** The accent the page shows now (light mode), as a starting point for a picked colour. */
function accentOf(c: PortfolioConfig) {
  const { palette } = c.look;
  if (typeof palette !== 'string') return palette.accent;
  const theme = getTheme(c.look.theme);
  return (theme.palettes.find((p) => p.id === palette) ?? theme.palettes[0]).light.accent;
}

/** Colours, motion and decoration. Only controls the current theme draws are shown. */
export function DesignForm({ config, store }: Props) {
  const { look, decor, chrome } = config;
  const theme = getTheme(look.theme);
  const limitId = useId();
  const setLook = (key: string, patch: Partial<PortfolioConfig['look']>) =>
    store.change(`look:${key}`, (c) => ({ ...c, look: { ...c.look, ...patch } }));
  const setGrid = (key: string, patch: Partial<PortfolioConfig['decor']['grid']>) =>
    store.change(`grid:${key}`, (c) => ({ ...c, decor: { ...c.decor, grid: { ...c.decor.grid, ...patch } } }));
  const setChrome = (key: string, patch: Partial<PortfolioConfig['chrome']>) =>
    store.change(`chrome:${key}`, (c) => ({ ...c, chrome: { ...c.chrome, ...patch } }));
  const presets = PRESETS.filter((p) => p.theme === theme.id);
  const unknown = [...new Set(namePlateUnknown(config.profile.name))];
  const all = useT();
  const m = all.design;
  const partLabel = all.parts;

  return (
    <div className="pf-form">
      <h2>{m.title}</h2>
      <ThemeCards
        config={config}
        onPick={(next) => {
          if (next.id !== theme.id) store.change(`theme:${next.id}`, (c) => switchTheme(c, next));
        }}
      />
      <FieldGroup legend={m.visitorThemes} describedBy={limitId}>
        <p id={limitId} className="pf-field-hint">
          {m.visitorThemesLimit}
        </p>
        {Object.values(themes)
          .filter((t) => t.id !== theme.id)
          .map((t) => (
            <CheckField
              key={t.id}
              label={fill(m.themeName, { theme: t.label })}
              checked={look.visitorThemes?.includes(t.id) ?? false}
              // look.visitorThemes takes 3 at most.
              disabled={!look.visitorThemes?.includes(t.id) && (look.visitorThemes?.length ?? 0) >= 3}
              onChange={(on) =>
                store.change('look:visitorThemes', (c) => {
                  const { visitorThemes = [], ...rest } = c.look;
                  const others = visitorThemes.filter((id) => id !== t.id);
                  const list = on ? [...others, t.id] : others;
                  // Unticking the last one removes the key.
                  return { ...c, look: list.length ? { ...rest, visitorThemes: list } : rest };
                })
              }
            />
          ))}
      </FieldGroup>
      <ThemeOptionsGroup config={config} store={store} />
      {presets.length > 0 && (
        <FieldGroup legend={m.presets}>
          <div className="pf-chips">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                className="pf-chip"
                onClick={() => store.change(`preset:${p.id}`, (c) => applyPreset(c, p))}
              >
                {p.label}
              </button>
            ))}
          </div>
        </FieldGroup>
      )}
      <FieldGroup legend={m.colours}>
        <div className="pf-swatches">
          {theme.palettes.map((p) => (
            <button
              key={p.id}
              type="button"
              className="pf-swatch"
              aria-pressed={look.palette === p.id}
              aria-label={p.label}
              title={p.label}
              style={{ background: p.light.accent, borderColor: p.light.bg }}
              onClick={() => setLook('palette', { palette: p.id })}
            />
          ))}
        </div>
        <CheckField
          label={m.ownColours}
          checked={typeof look.palette !== 'string'}
          onChange={(on) =>
            setLook('palette', {
              palette: on
                ? { kind: 'custom', base: '#64748b', accent: theme.palettes[0].light.accent }
                : theme.palettes[0].id
            })
          }
        />
        {typeof look.palette !== 'string' && (
          <div className="pf-color-row">
            <ColorField
              label={m.pageTint}
              value={look.palette.base}
              onChange={(base) =>
                setLook('palette-base', {
                  palette: { ...(look.palette as { kind: 'custom'; base: string; accent: string }), base }
                })
              }
            />
            <ColorField
              label={m.accent}
              value={look.palette.accent}
              onChange={(accent) =>
                setLook('palette-accent', {
                  palette: { ...(look.palette as { kind: 'custom'; base: string; accent: string }), accent }
                })
              }
            />
          </div>
        )}
        <Choice
          label={m.mode}
          value={look.mode}
          options={{ system: m.modeSystem, light: m.modeLight, dark: m.modeDark }}
          onChange={(mode) => setLook('mode', { mode })}
        />
      </FieldGroup>
      <FieldGroup legend={m.text}>
        <Choice
          label={m.font}
          value={look.fonts}
          options={Object.fromEntries(theme.fonts.map((f) => [f.id, f.label]))}
          onChange={(fonts) => setLook('fonts', { fonts })}
        />
        <Choice
          label={m.pageWidth}
          value={look.width}
          options={{ narrow: m.narrow, standard: m.standard, wide: m.wide }}
          onChange={(width) => setLook('width', { width })}
        />
        {theme.id === 'forge' && (
          <div className="pf-field">
            <span className="pf-label">{m.namePlate}</span>
            {/* The field is a grid: the div keeps the button at its own width. */}
            <div>
              <button
                type="button"
                className="pf-button"
                aria-label={fill(m.downloadSvgOf, { name: m.namePlateFile })}
                onClick={() => downloadSvg('name-plate', namePlateSvg(config.profile.name, colorsNow(config)))}
              >
                {m.downloadSvg}
              </button>
            </div>
            {unknown.length > 0 && <p className="pf-field-hint">{fill(m.drawnAsBox, { chars: unknown.join(' ') })}</p>}
          </div>
        )}
      </FieldGroup>
      <FieldGroup legend={m.shapeAndMotion}>
        <Chips
          label={m.corners}
          value={look.radius}
          options={Look.shape.radius.options}
          onChange={(radius) => setLook('radius', { radius: radius as PortfolioConfig['look']['radius'] })}
        />
        <Chips
          label={m.spacing}
          value={look.density}
          options={Look.shape.density.options}
          onChange={(density) => setLook('density', { density: density as PortfolioConfig['look']['density'] })}
        />
        <Chips
          label={m.motion}
          value={look.motion}
          options={Look.shape.motion.options}
          onChange={(motion) => setLook('motion', { motion: motion as PortfolioConfig['look']['motion'] })}
        />
        <Chips
          label={m.cursor}
          value={decor.pointer.variant}
          options={Decor.shape.pointer.shape.variant.options}
          onChange={(variant) =>
            store.change('pointer', (c) => ({
              ...c,
              decor: {
                ...c.decor,
                pointer: { ...c.decor.pointer, variant: variant as PortfolioConfig['decor']['pointer']['variant'] }
              }
            }))
          }
        />
      </FieldGroup>
      <FieldGroup legend={m.parts}>
        {(theme.parts ?? STYLE_PARTS).map((part) => (
          <Fragment key={part}>
            <Chips
              part={part}
              label={partLabel[part]}
              // The mode switch unset is the theme's own (Terminal and Forge: instant), so it has its own chip.
              value={look.style?.[part] ?? (part === 'modeSwitch' ? '' : STYLE_OPTIONS[part][0])}
              options={part === 'modeSwitch' ? ['', ...STYLE_OPTIONS[part]] : STYLE_OPTIONS[part]}
              names={{ '': m.themeDefault }}
              onChange={(v) =>
                store.change(`style:${part}`, (c) => {
                  const look = { ...c.look, style: { ...c.look.style, [part]: v } };
                  // "Theme default" removes the key, and an empty block with it.
                  if (!v) delete look.style[part];
                  if (!Object.keys(look.style).length) delete (look as Partial<typeof look>).style;
                  return { ...c, look };
                })
              }
            />
            {isColorPart(part) && colorShows(part, config) && (
              <>
                <CheckField
                  label={fill(m.ownColour, { part: partLabel[part] })}
                  checked={Boolean(look.colors?.[part])}
                  onChange={(on) =>
                    store.change(`colors:${part}`, (c) => {
                      const look = { ...c.look, colors: { ...c.look.colors } };
                      if (on) look.colors[part] = accentOf(c);
                      else delete look.colors[part];
                      // Turning it off removes the key, and an empty block with it.
                      if (!Object.keys(look.colors).length) delete (look as Partial<typeof look>).colors;
                      return { ...c, look };
                    })
                  }
                />
                {look.colors?.[part] && (
                  <ColorField
                    label={fill(m.colour, { part: partLabel[part] })}
                    value={look.colors[part]}
                    onChange={(v) =>
                      store.change(`colors:${part}`, (c) => ({
                        ...c,
                        look: { ...c.look, colors: { ...c.look.colors, [part]: v } }
                      }))
                    }
                  />
                )}
              </>
            )}
          </Fragment>
        ))}
      </FieldGroup>
      <FieldGroup legend={m.grid}>
        <Choice
          label={m.pattern}
          value={decor.grid.variant === 'dots' || decor.grid.variant === 'lines' ? decor.grid.variant : 'none'}
          options={{ none: all.none, lines: m.lines, dots: m.dots }}
          onChange={(variant) => setGrid('variant', { variant })}
        />
        {decor.grid.variant !== 'none' && (
          <>
            <Choice
              label={m.cellSize}
              value={String(decor.grid.size)}
              options={gridSizes(m)}
              onChange={(s) => setGrid('size', { size: Number(s) as 24 | 32 | 48 })}
            />
            <TextField
              label={m.strength}
              type="number"
              hint={m.strengthHint}
              value={String(decor.grid.intensity)}
              onChange={(t) =>
                setGrid('intensity', { intensity: Math.min(100, Math.max(0, Math.round(Number(t) || 0))) })
              }
            />
          </>
        )}
      </FieldGroup>
      <FieldGroup legend={m.frame}>
        <CheckField
          label={m.rails}
          checked={decor.frame.variant === 'rails'}
          onChange={(on) =>
            store.change('frame', (c) => ({
              ...c,
              decor: { ...c.decor, frame: { ...c.decor.frame, variant: on ? 'rails' : 'none' } }
            }))
          }
        />
        <Choice
          label={m.between}
          value={chrome.separator}
          options={separators(m)}
          onChange={(separator) => setChrome('separator', { separator })}
        />
        <CheckField
          label={m.footer}
          checked={chrome.footer !== 'none'}
          onChange={(on) => setChrome('footer', { footer: on ? 'line' : 'none' })}
        />
      </FieldGroup>
    </div>
  );
}

function Choice<T extends string>({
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

type OptionTheme = keyof typeof THEME_OPTION_DEFAULTS;

/** The current theme's own choices (look.themeOptions), under the theme's name. Nothing for a theme without any. */
function ThemeOptionsGroup({ config, store }: Props) {
  const { theme } = config.look;
  const hints = useT().hints;
  if (!Object.hasOwn(THEME_OPTION_DEFAULTS, theme)) return null;
  const id = theme as OptionTheme;
  const values = themeOptionValues(config.look.themeOptions, id);
  const shape = ThemeOptions.shape[id].unwrap().shape as Record<string, { unwrap: () => unknown }>;
  const set = (key: string, v: string | boolean) =>
    store.change(`opt:${id}:${key}`, (c) => setThemeOption(c, id, key, v));
  return (
    <FieldGroup legend={getTheme(id).label}>
      {Object.entries(values).map(([key, value]) => {
        const field = shape[key]!.unwrap();
        if (typeof value === 'boolean')
          return <CheckField key={key} label={labelFor(key)} checked={value} onChange={(on) => set(key, on)} />;
        if (field && typeof field === 'object' && 'options' in field)
          return (
            <Chips
              key={key}
              label={labelFor(key)}
              value={value}
              options={(field as { options: string[] }).options}
              onChange={(v) => set(key, v)}
            />
          );
        const text = (config.look.themeOptions?.[id] as Record<string, string> | undefined)?.[key] ?? '';
        const bad =
          text !== '' && !(field as { safeParse: (v: string) => { success: boolean } }).safeParse(text).success;
        return (
          <TextField
            key={key}
            label={labelFor(key)}
            value={text}
            hint={bad ? undefined : hints.prompt}
            error={bad ? hints.prompt : undefined}
            onChange={(v) => set(key, v.trim())}
          />
        );
      })}
    </FieldGroup>
  );
}

/** One row of toggle chips: every option stays visible, so the choice is one click. */
function Chips({
  part,
  label,
  value,
  options,
  names,
  onChange
}: {
  part?: StylePart;
  label: string;
  value: string;
  options: readonly string[];
  /** Labels for options that are not a schema value (the empty "unset" one). */
  names?: Record<string, string>;
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div className="pf-field" role="group" aria-labelledby={id} data-part={part}>
      <span id={id} className="pf-label">
        {label}
      </span>
      <div className="pf-chips">
        {options.map((o) => (
          <button key={o} type="button" className="pf-chip" aria-pressed={value === o} onClick={() => onChange(o)}>
            {names?.[o] ?? optionLabel(o)}
          </button>
        ))}
      </div>
    </div>
  );
}

/** A colour picker with its hex value beside it. The schema only takes #rrggbb, which the picker gives. */
function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="pf-field">
      <label htmlFor={id}>{label}</label>
      <span className="pf-color">
        <input id={id} type="color" value={value} onChange={(e) => onChange(e.target.value)} />
        <code>{value}</code>
      </span>
    </div>
  );
}
