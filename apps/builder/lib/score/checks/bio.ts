import type { Check } from '../types';

/** The example check: a profile with no bio. */
export const bio: Check = {
  id: 'bio',
  category: 'content',
  run: (config) =>
    config.profile.bio.some((p) => p.trim())
      ? []
      : [{ id: 'bio-empty', message: 'Add a short bio to your profile.', weight: 3, path: 'profile.bio' }]
};
