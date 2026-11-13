import type { Check } from '../types';

/** Under this many letters a bio says too little to read as one. */
const SHORT = 80;

/** A profile with no bio, or one of a few words. */
export const bio: Check = {
  id: 'bio',
  category: 'content',
  run: (config) => {
    const length = config.profile.bio.join(' ').trim().length;
    if (!length)
      return [
        {
          id: 'bio-empty',
          message: 'Add a short bio to your profile.',
          weight: 3,
          path: 'profile.bio',
          skill: 'rewrite-bio'
        }
      ];
    if (length < SHORT)
      return [
        {
          id: 'bio-short',
          message: `Say a bit more in your bio: two or three sentences (${SHORT} letters or more).`,
          weight: 2,
          path: 'profile.bio',
          skill: 'rewrite-bio'
        }
      ];
    return [];
  }
};
