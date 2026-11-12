'use client';
import { useEffect, useRef } from 'react';
import type { Profile } from '@portfolioforge/schema';
import { TextField } from '@portfolioforge/ui';
import { setProfile } from '../lib/history';
import type { Store } from '../lib/store';

// shortcut: one screen for name and headline; phase 8 adds persona, theme, palette, photo and sections.
export function Wizard({ profile, store }: { profile: Profile; store: Store }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  return (
    <dialog ref={dialog} className="pf-wizard" aria-labelledby="pf-wizard-title" onClose={store.markSeen}>
      <form method="dialog" className="pf-form">
        <h2 id="pf-wizard-title">Start your portfolio</h2>
        <TextField
          label="Name"
          value={profile.name}
          required
          maxLength={80}
          onChange={(name) => store.change('profile.name', (c) => setProfile(c, { name }))}
        />
        <TextField
          label="Headline"
          value={profile.headline}
          maxLength={160}
          onChange={(headline) => store.change('profile.headline', (c) => setProfile(c, { headline }))}
        />
        <p className="pf-field-hint">Everything stays in this browser. Nothing is uploaded.</p>
        <div className="pf-actions">
          <button type="submit" className="pf-button" data-primary="">
            Start
          </button>
          <button type="submit" className="pf-button" formNoValidate>
            Skip
          </button>
        </div>
      </form>
    </dialog>
  );
}
