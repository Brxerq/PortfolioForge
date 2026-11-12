'use client';
import { useState } from 'react';
import type { Profile } from '@portfolioforge/schema';
import { TextField } from '@portfolioforge/ui';
import { setProfile } from '../lib/history';
import type { Store } from '../lib/store';

type OptionalText = 'location' | 'email' | 'availability';

export const toParagraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

export function ProfileForm({
  profile,
  errors,
  store
}: {
  profile: Profile;
  errors: Record<string, string>;
  store: Store;
}) {
  const set = (key: string, patch: Partial<Profile>) => store.change(`profile.${key}`, (c) => setProfile(c, patch));
  // An empty optional field means "not set", so it is removed instead of saved as "".
  const optional = (key: OptionalText) => (v: string) => set(key, { [key]: v.trim() ? v : undefined });
  const bioError = Object.entries(errors).find(([k]) => k.startsWith('bio'))?.[1];
  return (
    <div className="pf-form">
      <h2>Profile</h2>
      <TextField
        label="Name"
        value={profile.name}
        required
        maxLength={80}
        error={errors.name}
        onChange={(name) => set('name', { name })}
      />
      <TextField
        label="Headline"
        value={profile.headline}
        maxLength={160}
        error={errors.headline}
        onChange={(headline) => set('headline', { headline })}
      />
      <BioField bio={profile.bio} error={bioError} onChange={(bio) => set('bio', { bio })} />
      <TextField
        label="Location"
        value={profile.location ?? ''}
        maxLength={80}
        error={errors.location}
        onChange={optional('location')}
      />
      <TextField
        label="Email"
        type="email"
        value={profile.email ?? ''}
        error={errors.email}
        onChange={optional('email')}
      />
      <TextField
        label="Availability"
        value={profile.availability ?? ''}
        maxLength={120}
        hint="For example: Open to new projects"
        error={errors.availability}
        onChange={optional('availability')}
      />
    </div>
  );
}

/** Keeps the raw text while typing, so a half-typed blank line between paragraphs is not lost. */
function BioField({
  bio,
  error,
  onChange
}: {
  bio: string[];
  error: string | undefined;
  onChange: (bio: string[]) => void;
}) {
  const [text, setText] = useState(() => bio.join('\n\n'));
  const [seen, setSeen] = useState(bio);
  if (bio !== seen) {
    // The bio changed from outside (undo, redo): show it unless it is what the text already says.
    setSeen(bio);
    if (toParagraphs(text).join('\n') !== bio.join('\n')) setText(bio.join('\n\n'));
  }
  return (
    <TextField
      label="Bio"
      multiline
      value={text}
      error={error}
      hint="Leave a blank line between paragraphs. Use **bold**, *italic* and [link](https://…)."
      onChange={(t) => {
        setText(t);
        onChange(toParagraphs(t));
      }}
    />
  );
}
