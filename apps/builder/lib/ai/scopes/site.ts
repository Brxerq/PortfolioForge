import { Site, type PortfolioConfig } from '@portfolioforge/schema';
import type { Scope } from './types';

/** The site settings: page title, description, address, language. */
export const site: Scope = {
  id: 'site',
  label: 'the site settings',
  root: 'site',
  schema: () => Site,
  read: (config) => config.site,
  write: (config, _target, value) => ({ ...config, site: value as PortfolioConfig['site'] }),
  guide: () =>
    'What search engines and link previews show. A good description is one or two plain sentences on who the person ' +
    'is and what they do, taken from the profile in the context. The language is a BCP 47 tag such as en or pt-BR.'
};
