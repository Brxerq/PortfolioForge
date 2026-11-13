'use client';
import { Fragment, useId } from 'react';
import {
  Chrome,
  Decor,
  Look,
  STYLE_OPTIONS,
  STYLE_PARTS,
  type PortfolioConfig,
  type StylePart
} from '@portfolioforge/schema';
import { getTheme, namePlateSvg, namePlateUnknown, PART_COLOR_TARGETS, themes } from '@portfolioforge/themes';
import { CheckField, FieldGroup, TextField } from '@portfolioforge/ui';
import { colorsNow, downloadSvg } from '../lib/download-svg';
import { applyPreset, PRESETS, switchTheme } from '../lib/presets';
import type { Store } from '../lib/store';
import { ThemeCards } from './theme-cards';

type Props = { config: PortfolioConfig; store: Store };

// Option lists come from the schema. A new choice there fails the typecheck here until it has a name.
const SEPARATOR_LABELS: Record<PortfolioConfig['chrome']['separator'], string> = {
  hatch: 'Stripes',
  line: 'Line',
  dotted: 'Dotted line',
  ruler: 'Ruler',
  none: 'Space only'
};
const SEPARATORS = Object.fromEntries(Chrome.shape.separator.options.map((o) => [o, SEPARATOR_LABELS[o]])) as Record<
  keyof typeof SEPARATOR_LABELS,
  string
>;
const GRID_SIZE_LABELS: Record<PortfolioConfig['decor']['grid']['size'], string> = {
  24: 'Small',
  32: 'Medium',
  48: 'Large'
};
const GRID_SIZES = Object.fromEntries(
  Decor.shape.grid.shape.size.options.map(({ value }) => [String(value), `${GRID_SIZE_LABELS[value]} (${value} px)`])
);

export const PART_LABELS: Record<StylePart, string> = {
  avatar: 'Avatar shape',
  avatarRing: 'Avatar ring',
  button: 'Buttons',
  buttonHover: 'Button hover',
  iconHover: 'Icon hover',
  card: 'Cards',
  tag: 'Tags',
  title: 'Section titles',
  entrance: 'Entrance animation',
  nodes: 'Grid squares',
  background: 'Page background',
  canvas: 'Moving background'
};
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
  const setLook = (key: string, patch: Partial<PortfolioConfig['look']>) =>
    store.change(`look:${key}`, (c) => ({ ...c, look: { ...c.look, ...patch } }));
  const setGrid = (key: string, patch: Partial<PortfolioConfig['decor']['grid']>) =>
    store.change(`grid:${key}`, (c) => ({ ...c, decor: { ...c.decor, grid: { ...c.decor.grid, ...patch } } }));
  const setChrome = (key: string, patch: Partial<PortfolioConfig['chrome']>) =>
    store.change(`chrome:${key}`, (c) => ({ ...c, chrome: { ...c.chrome, ...patch } }));
  const presets = PRESETS.filter((p) => p.theme === theme.id);
  const unknown = [...new Set(namePlateUnknown(config.profile.name))];

  return (
    <div className="pf-form">
      <h2>Design</h2>
      <ThemeCards
        config={config}
        onPick={(next) => {
          if (next.id !== theme.id) store.change(`theme:${next.id}`, (c) => switchTheme(c, next));
        }}
      />
      <FieldGroup legend="Visitors can also switch to">
        {Object.values(themes)
          .filter((t) => t.id !== theme.id)
          .map((t) => (
            <CheckField
              key={t.id}
              label={`${t.label} theme`}
              checked={look.visitorThemes?.includes(t.id) ?? false}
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
      {presets.length > 0 && (
        <FieldGroup legend="Ready-made looks">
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
      <FieldGroup legend="Colours">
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
          label="Own colours"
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
              label="Page tint"
              value={look.palette.base}
              onChange={(base) =>
                setLook('palette-base', {
                  palette: { ...(look.palette as { kind: 'custom'; base: string; accent: string }), base }
                })
              }
            />
            <ColorField
              label="Accent"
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
          label="Mode"
          value={look.mode}
          options={{ system: 'Follow the device', light: 'Light', dark: 'Dark' }}
          onChange={(mode) => setLook('mode', { mode })}
        />
      </FieldGroup>
      <FieldGroup legend="Text">
        <Choice
          label="Font"
          value={look.fonts}
          options={Object.fromEntries(theme.fonts.map((f) => [f.id, f.label]))}
          onChange={(fonts) => setLook('fonts', { fonts })}
        />
        <Choice
          label="Page width"
          value={look.width}
          options={{ narrow: 'Narrow', standard: 'Standard', wide: 'Wide' }}
          onChange={(width) => setLook('width', { width })}
        />
        {theme.id === 'forge' && (
          <div className="pf-field">
            <span className="pf-label">Name plate</span>
            {/* The field is a grid: the div keeps the button at its own width. */}
            <div>
              <button
                type="button"
                className="pf-button"
                aria-label="Download SVG: name plate"
                onClick={() => downloadSvg('name-plate', namePlateSvg(config.profile.name, colorsNow(config)))}
              >
                Download SVG
              </button>
            </div>
            {unknown.length > 0 && <p className="pf-field-hint">Drawn as a box in the file: {unknown.join(' ')}</p>}
          </div>
        )}
      </FieldGroup>
      <FieldGroup legend="Shape and motion">
        <Chips
          label="Corners"
          value={look.radius}
          options={Look.shape.radius.options}
          onChange={(radius) => setLook('radius', { radius: radius as PortfolioConfig['look']['radius'] })}
        />
        <Chips
          label="Spacing"
          value={look.density}
          options={Look.shape.density.options}
          onChange={(density) => setLook('density', { density: density as PortfolioConfig['look']['density'] })}
        />
        <Chips
          label="Motion"
          value={look.motion}
          options={Look.shape.motion.options}
          onChange={(motion) => setLook('motion', { motion: motion as PortfolioConfig['look']['motion'] })}
        />
        <Chips
          label="Cursor effect"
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
      <FieldGroup legend="Parts">
        {STYLE_PARTS.map((part) => (
          <Fragment key={part}>
            <Chips
              part={part}
              label={PART_LABELS[part]}
              value={look.style?.[part] ?? STYLE_OPTIONS[part][0]}
              options={STYLE_OPTIONS[part]}
              onChange={(v) =>
                store.change(`style:${part}`, (c) => ({
                  ...c,
                  look: { ...c.look, style: { ...c.look.style, [part]: v } }
                }))
              }
            />
            {isColorPart(part) && colorShows(part, config) && (
              <>
                <CheckField
                  label={`${PART_LABELS[part]}: own colour`}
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
                    label={`${PART_LABELS[part]}: colour`}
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
      <FieldGroup legend="Grid lines">
        <Choice
          label="Pattern"
          value={decor.grid.variant === 'dots' || decor.grid.variant === 'lines' ? decor.grid.variant : 'none'}
          options={{ none: 'None', lines: 'Lines', dots: 'Dots' }}
          onChange={(variant) => setGrid('variant', { variant })}
        />
        {decor.grid.variant !== 'none' && (
          <>
            <Choice
              label="Cell size"
              value={String(decor.grid.size)}
              options={GRID_SIZES}
              onChange={(s) => setGrid('size', { size: Number(s) as 24 | 32 | 48 })}
            />
            <TextField
              label="Strength"
              type="number"
              hint="0 to 100"
              value={String(decor.grid.intensity)}
              onChange={(t) =>
                setGrid('intensity', { intensity: Math.min(100, Math.max(0, Math.round(Number(t) || 0))) })
              }
            />
          </>
        )}
      </FieldGroup>
      <FieldGroup legend="Frame">
        <CheckField
          label="Side rails"
          checked={decor.frame.variant === 'rails'}
          onChange={(on) =>
            store.change('frame', (c) => ({
              ...c,
              decor: { ...c.decor, frame: { ...c.decor.frame, variant: on ? 'rails' : 'none' } }
            }))
          }
        />
        <Choice
          label="Between sections"
          value={chrome.separator}
          options={SEPARATORS}
          onChange={(separator) => setChrome('separator', { separator })}
        />
        <CheckField
          label="Footer"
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

/** One row of toggle chips: every option stays visible, so the choice is one click. */
function Chips({
  part,
  label,
  value,
  options,
  onChange
}: {
  part?: StylePart;
  label: string;
  value: string;
  options: readonly string[];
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
            {optionLabel(o)}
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
