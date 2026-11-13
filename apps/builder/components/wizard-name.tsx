'use client';
import { TextField } from '@portfolioforge/ui';
import { setProfile } from '../lib/history';
import type { SlotProps } from './slots/types';

/** Wizard step 1: name and headline. */
export function WizardName({ config, store }: SlotProps) {
  return (
    <>
      <TextField
        label="Name"
        value={config.profile.name}
        required
        maxLength={80}
        onChange={(name) => store.change('profile.name', (c) => setProfile(c, { name }))}
      />
      <TextField
        label="Headline"
        value={config.profile.headline}
        maxLength={160}
        onChange={(headline) => store.change('profile.headline', (c) => setProfile(c, { headline }))}
      />
      <p className="pf-field-hint">Everything stays in this browser. Nothing is uploaded.</p>
    </>
  );
}
