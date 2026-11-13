import { Profile, type PortfolioConfig } from '@portfolioforge/schema';
import type { Scope } from './types';

/** The profile: name, headline, bio, links. */
export const profile: Scope = {
  id: 'profile',
  label: 'the profile',
  root: 'profile',
  schema: () => Profile,
  read: (config) => config.profile,
  write: (config, _target, value) => ({ ...config, profile: value as PortfolioConfig['profile'] })
};
