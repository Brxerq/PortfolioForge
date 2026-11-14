import { fill, messagesNow } from '../../i18n';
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
          message: messagesNow().score.bioEmpty,
          weight: 3,
          path: 'profile.bio'
        }
      ];
    if (length < SHORT)
      return [
        {
          id: 'bio-short',
          message: fill(messagesNow().score.bioShort, { min: SHORT }),
          weight: 2,
          path: 'profile.bio',
          skill: 'rewrite-bio'
        }
      ];
    return [];
  }
};
