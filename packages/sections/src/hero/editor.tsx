'use client';
import type { EditorProps } from '@portfolioforge/engine';
import { CheckField, FieldGroup, TextField } from '@portfolioforge/ui';
import type { HeroContent } from './schema';

const MAX_CTAS = 2;

export default function HeroEditor({ value, onChange, errors }: EditorProps<HeroContent>) {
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
