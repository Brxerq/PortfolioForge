'use client';
import { SectionStyle, type PortfolioConfig } from '@portfolioforge/schema';
import { FieldGroup } from '@portfolioforge/ui';
import { updateSection } from '../lib/history';
import { fill, useT } from '../lib/i18n';
import type { Store } from '../lib/store';
import { Chips, ColorField } from './design-form';

type Style = NonNullable<PortfolioConfig['sections'][number]['style']>;
const optionsOf = (key: 'align' | 'density' | 'frame') =>
  (SectionStyle.shape[key].unwrap() as { options: readonly string[] }).options;

/** One section's own look (sections[].style): accent, alignment, spacing and frame. Empty is the page's own. */
export function SectionStyleControls({ config, id, store }: { config: PortfolioConfig; id: string; store: Store }) {
  const all = useT();
  const w = all.decor;
  const style: Style = config.sections.find((s) => s.id === id)?.style ?? {};
  const set = (key: keyof Style, value: string | undefined) =>
    store.change(`style:${id}:${key}`, (c) => {
      const next: Style = { ...c.sections.find((s) => s.id === id)?.style, [key]: value };
      if (!value) delete next[key];
      return updateSection(c, id, { style: Object.keys(next).length ? next : undefined });
    });
  const unset = { '': all.design.themeDefault };
  return (
    <FieldGroup legend={w.sectionLook}>
      <Chips
        label={w.accent}
        value={style.accent ? 'own' : ''}
        options={['', 'own']}
        names={{ ...unset, own: w.colours.own }}
        onChange={(v) => set('accent', v ? (style.accent ?? '#2d6a4f') : undefined)}
      />
      {style.accent && (
        <ColorField
          label={fill(all.design.ownColour, { part: w.accent })}
          value={style.accent}
          onChange={(v) => set('accent', v)}
        />
      )}
      <Chips
        label={w.align}
        value={style.align ?? ''}
        options={['', ...optionsOf('align')]}
        names={{ ...unset, left: w.alignStart, center: w.alignCenter }}
        onChange={(v) => set('align', v || undefined)}
      />
      <Chips
        label={all.design.spacing}
        value={style.density ?? ''}
        options={['', ...optionsOf('density')]}
        names={{ ...unset, ...w.densities }}
        onChange={(v) => set('density', v || undefined)}
      />
      <Chips
        label={w.frame}
        value={style.frame ?? ''}
        options={['', ...optionsOf('frame')]}
        names={{ ...unset, ...w.frames }}
        onChange={(v) => set('frame', v || undefined)}
      />
    </FieldGroup>
  );
}
