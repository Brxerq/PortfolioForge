import type { PortfolioConfig } from '@portfolioforge/schema';
import { config } from './config';

// SPIKE: two hardcoded extra languages. Phase 2 reads `config.translations` and applies each one.
export const LANGUAGES: string[] = (process.env.SPIKE_LANGS ?? 'ar,de').split(',').filter(Boolean);

/** The config as one language's page shows it. */
export const configFor = (tag: string): PortfolioConfig => ({
  ...config,
  site: { ...config.site, language: tag, title: `${config.site.title} (${tag})` }
});
