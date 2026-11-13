import type { Skill } from './types';

const tidy = (text: string) => text.replace(/[ \t]+/g, ' ').trim();

/** The example skill: no AI, one scope. Removes doubled and trailing spaces in the profile's texts. */
export const tidySpaces: Skill = {
  id: 'tidy-spaces',
  label: 'Remove extra spaces',
  scope: 'profile',
  needsAi: false,
  run: async (config) => ({
    ...config,
    profile: { ...config.profile, headline: tidy(config.profile.headline), bio: config.profile.bio.map(tidy) }
  })
};
