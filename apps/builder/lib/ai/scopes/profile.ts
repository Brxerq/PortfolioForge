import { Profile, type PortfolioConfig } from '@portfolioforge/schema';
import type { Scope } from './types';

/** The profile: name, headline, bio, links. */
export const profile: Scope = {
  id: 'profile',
  label: 'the profile',
  root: 'profile',
  schema: () => Profile,
  read: (config) => config.profile,
  write: (config, _target, value) => ({ ...config, profile: value as PortfolioConfig['profile'] }),
  guide: () =>
    'Who the person is: shown at the top of the page, in the about, socials and contact sections. A good headline ' +
    'is a few words on what the person does. The bio is a list of short paragraphs in their own voice; each may use ' +
    '**bold**, *italic*, ==accent colour== (words in the accent colour) and [link](https://…).'
};
