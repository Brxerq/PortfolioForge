'use client';
import { Decor, type PortfolioConfig } from '@portfolioforge/schema';
import { getTheme, offered } from '@portfolioforge/themes';
import { FieldGroup, TextField } from '@portfolioforge/ui';
import { fill, useT } from '../lib/i18n';
import type { Store } from '../lib/store';
import { Chips, ColorField } from './design-form';
import { PictureField } from './picture-field';

type Props = { config: PortfolioConfig; store: Store };
type D = PortfolioConfig['decor'];
type Color = D['frame']['color'];

const clamp = (t: string, max = 100) => Math.min(max, Math.max(0, Math.round(Number(t) || 0)));

/**
 * Every decor choice (decor.background, grid, frame, rulers, texture, nodes and the cursor's strength), each drawn by
 * every theme in its own style. A part's size, strength and colour show once the part is on.
 */
export function DecorControls({ config, store }: Props) {
  const all = useT();
  const m = all.design;
  const w = all.decor;
  const { decor } = config;
  const set = <K extends keyof D>(part: K, key: string, patch: Partial<D[K]>) =>
    store.change(`${part}:${key}`, (c) => ({
      ...c,
      decor: { ...c.decor, [part]: { ...c.decor[part], ...patch } }
    }));
  const strength = <K extends 'grid' | 'frame' | 'rulers' | 'texture' | 'nodes' | 'background' | 'pointer'>(
    part: K,
    label = m.strength
  ) => (
    <TextField
      label={label}
      type="number"
      hint={m.strengthHint}
      value={String(decor[part].intensity)}
      onChange={(t) => set(part, 'intensity', { intensity: clamp(t) } as Partial<D[K]>)}
    />
  );
  const color = <K extends 'grid' | 'frame' | 'rulers' | 'nodes'>(part: K, legend: string) => {
    const value: Color = decor[part].color;
    const kind = value === 'border' || value === 'accent' ? value : 'own';
    return (
      <>
        <Chips
          label={w.colour}
          value={kind}
          options={['border', 'accent', 'own']}
          names={w.colours}
          onChange={(k) =>
            set(part, 'color', {
              color: k === 'own' ? (kind === 'own' ? value : '#2d6a4f') : (k as 'border' | 'accent')
            } as Partial<D[K]>)
          }
        />
        {kind === 'own' && (
          <ColorField
            label={fill(m.ownColour, { part: legend })}
            value={value}
            onChange={(v) => set(part, 'color', { color: v } as Partial<D[K]>)}
          />
        )}
      </>
    );
  };
  const bg = decor.background;

  return (
    <>
      <FieldGroup legend={w.background}>
        <Chips
          label={m.pattern}
          value={bg.variant}
          options={Decor.shape.background.shape.variant.options}
          names={w.backgrounds}
          onChange={(v) => set('background', 'variant', { variant: v as D['background']['variant'] })}
        />
        {bg.variant === 'image' && (
          <PictureField
            label={w.picture}
            name="background"
            value={bg.image}
            required={false}
            onChange={(image) =>
              store.change('background:image', (c) => {
                const background = { ...c.decor.background, image: image as D['background']['image'] };
                if (!image) delete background.image;
                return { ...c, decor: { ...c.decor, background } };
              })
            }
          />
        )}
        {bg.variant !== 'flat' && (
          <>
            {strength('background')}
            <TextField
              label={w.blur}
              type="number"
              hint={w.blurHint}
              value={String(bg.blur)}
              onChange={(t) => set('background', 'blur', { blur: clamp(t, 40) })}
            />
            <TextField
              label={w.dim}
              type="number"
              hint={m.strengthHint}
              value={String(bg.dim)}
              onChange={(t) => set('background', 'dim', { dim: clamp(t) })}
            />
          </>
        )}
      </FieldGroup>
      <FieldGroup legend={m.grid}>
        <Chips
          label={m.pattern}
          value={decor.grid.variant}
          options={Decor.shape.grid.shape.variant.options}
          names={{ none: all.none, lines: m.lines, dots: m.dots, blueprint: w.blueprint, crosshair: w.crosshair }}
          onChange={(v) => set('grid', 'variant', { variant: v as D['grid']['variant'] })}
        />
        {decor.grid.variant !== 'none' && (
          <>
            <Chips
              label={m.cellSize}
              value={String(decor.grid.size)}
              options={Decor.shape.grid.shape.size.options.map(({ value }) => String(value))}
              names={{ 24: `${m.small} (24 px)`, 32: `${m.medium} (32 px)`, 48: `${m.large} (48 px)` }}
              onChange={(s) => set('grid', 'size', { size: Number(s) as D['grid']['size'] })}
            />
            {strength('grid')}
            {color('grid', m.grid)}
          </>
        )}
      </FieldGroup>
      <FieldGroup legend={w.frameLines}>
        <Chips
          label={m.pattern}
          value={decor.frame.variant}
          options={offered(
            getTheme(config.look.theme).hide?.frame,
            Decor.shape.frame.shape.variant.options,
            decor.frame.variant
          )}
          names={{ none: all.none, rails: m.rails, outline: w.outline, brackets: w.brackets }}
          onChange={(v) => set('frame', 'variant', { variant: v as D['frame']['variant'] })}
        />
        {decor.frame.variant !== 'none' && (
          <>
            {strength('frame')}
            {color('frame', w.frameLines)}
          </>
        )}
      </FieldGroup>
      <FieldGroup legend={w.rulers}>
        <Chips
          label={m.pattern}
          value={decor.rulers.variant}
          options={Decor.shape.rulers.shape.variant.options}
          names={{ none: all.none, top: w.top, left: w.side, both: w.both }}
          onChange={(v) => set('rulers', 'variant', { variant: v as D['rulers']['variant'] })}
        />
        {decor.rulers.variant !== 'none' && (
          <>
            <Chips
              label={w.unit}
              value={decor.rulers.unit}
              options={Decor.shape.rulers.shape.unit.options}
              names={{ px: w.px, cm: w.cm }}
              onChange={(v) => set('rulers', 'unit', { unit: v as D['rulers']['unit'] })}
            />
            {strength('rulers')}
            {color('rulers', w.rulers)}
          </>
        )}
      </FieldGroup>
      <FieldGroup legend={w.texture}>
        <Chips
          label={m.pattern}
          value={decor.texture.variant}
          options={Decor.shape.texture.shape.variant.options}
          names={{ none: all.none, noise: w.noise, scanlines: w.scanlines, grain: w.grain }}
          onChange={(v) => set('texture', 'variant', { variant: v as D['texture']['variant'] })}
        />
        {decor.texture.variant !== 'none' && strength('texture')}
      </FieldGroup>
      <FieldGroup legend={w.marks}>
        <Chips
          label={m.pattern}
          value={decor.nodes.variant}
          options={Decor.shape.nodes.shape.variant.options}
          names={{ none: all.none, pixels: w.pixels, plus: w.plus, dots: m.dots }}
          onChange={(v) => set('nodes', 'variant', { variant: v as D['nodes']['variant'] })}
        />
        {decor.nodes.variant !== 'none' && (
          <>
            {strength('nodes')}
            {color('nodes', w.marks)}
          </>
        )}
      </FieldGroup>
      {decor.pointer.variant !== 'none' && (
        <FieldGroup legend={m.cursor}>{strength('pointer', w.cursorStrength)}</FieldGroup>
      )}
    </>
  );
}
