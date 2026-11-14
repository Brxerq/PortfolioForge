'use client';
import { TextField } from '@portfolioforge/ui';
import { useAiSettings } from '../lib/ai/client';
import { setProfile } from '../lib/history';
import { CvImport } from './cv-import';
import type { SlotProps } from './slots/types';

/** Wizard step 1: name and headline, and "Fill from my CV" when an AI is connected. */
export function WizardName({ config, store }: SlotProps) {
  const { settings } = useAiSettings();
  const ai = settings?.providers.find((p) => p.id === settings.provider);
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
      <p className="pf-field-hint">What you type here stays on this computer.</p>
      {ai?.ready ? (
        <CvImport />
      ) : (
        ai && <p className="pf-field-hint">To fill the page from your CV, connect an AI in the AI helper step.</p>
      )}
    </>
  );
}
