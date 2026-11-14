'use client';
import { useRef } from 'react';
import { TextField } from '@portfolioforge/ui';
import { useAiSettings } from '../lib/ai/client';
import { setProfile } from '../lib/history';
import { withProfile } from '../lib/site-title';
import { CvImport } from './cv-import';
import type { SlotProps } from './slots/types';

/** Wizard step 1: name and headline, and "Fill from my CV" when an AI is connected. */
export function WizardName({ config, store, openAiHelper }: SlotProps) {
  const { settings } = useAiSettings();
  const ai = settings?.providers.find((p) => p.id === settings.provider);
  const lastName = useRef('');
  return (
    <>
      <TextField
        label="Name"
        value={config.profile.name}
        required
        maxLength={80}
        onChange={(name) => {
          // The last name that was not empty: a name cleared and typed again still finds it in the title.
          if (config.profile.name.trim()) lastName.current = config.profile.name;
          store.change('profile.name', (c) => withProfile(c, { ...c.profile, name }, lastName.current));
        }}
      />
      <TextField
        label="Headline"
        value={config.profile.headline}
        maxLength={160}
        onChange={(headline) =>
          store.change('profile.headline', (c) => {
            // The demo's rotating headlines were written for the old headline: a new one ends them.
            const next = setProfile(c, { headline });
            delete next.profile.flipHeadlines;
            return next;
          })
        }
      />
      <p className="pf-field-hint">What you type here stays on this computer.</p>
      {ai?.ready ? (
        <CvImport />
      ) : (
        ai && (
          <p className="pf-field-hint">
            To fill the page from your CV, connect an AI in the{' '}
            <button type="button" className="pf-link-button" onClick={openAiHelper}>
              AI helper step
            </button>
            .
          </p>
        )
      )}
    </>
  );
}
