'use client';
import { useRef } from 'react';
import { TextField } from '@portfolioforge/ui';
import { useAiSettings } from '../lib/ai/client';
import { setProfile } from '../lib/history';
import { withProfile } from '../lib/site-title';
import { useT } from '../lib/i18n';
import { CvImport } from './cv-import';
import type { SlotProps } from './slots/types';

/** Wizard step 1: name and headline, and "Fill from my CV" when an AI is connected. */
export function WizardName({ config, store, go, openAiHelper }: SlotProps) {
  const { settings } = useAiSettings();
  const ai = settings?.providers.find((p) => p.id === settings.provider);
  const t = useT().wizardName;
  const lastName = useRef('');
  return (
    <>
      <TextField
        label={t.name}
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
        label={t.headline}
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
      <p className="pf-field-hint">{t.stays}</p>
      {ai?.ready ? (
        <CvImport go={go} />
      ) : (
        ai && (
          <p className="pf-field-hint">
            {t.connect}{' '}
            <button type="button" className="pf-link-button" onClick={openAiHelper}>
              {t.step}
            </button>
            .
          </p>
        )
      )}
    </>
  );
}
