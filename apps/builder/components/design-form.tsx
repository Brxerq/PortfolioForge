'use client';
import { useId } from 'react';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { getTheme } from '@portfolioforge/themes';
import { CheckField, FieldGroup, TextField } from '@portfolioforge/ui';
import type { Store } from '../lib/store';

type Props = { config: PortfolioConfig; store: Store };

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

  return (
    <div className="pf-form">
      <h2>Design</h2>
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
              options={{ '24': 'Small (24 px)', '32': 'Medium (32 px)', '48': 'Large (48 px)' }}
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
          options={{ hatch: 'Stripes', line: 'Line', dotted: 'Dotted line', ruler: 'Ruler', none: 'Space only' }}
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
