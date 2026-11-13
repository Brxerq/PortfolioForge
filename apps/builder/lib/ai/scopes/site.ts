import { Site, type PortfolioConfig } from '@portfolioforge/schema';
import type { Scope } from './types';

/** The site settings: page title, description, address, language. */
export const site: Scope = {
  id: 'site',
  label: 'the site settings',
  root: 'site',
  schema: () => Site,
  read: (config) => config.site,
  write: (config, _target, value) => ({ ...config, site: value as PortfolioConfig['site'] })
};
