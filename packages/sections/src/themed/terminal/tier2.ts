import type { Layout, ThemedLayouts } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import activity from './activity';
import certificates from './certificates';
import clients from './clients';
import custom from './custom';
import blog from './blog';
import gallery from './gallery';
import highlights from './highlights';
import openSource from './open-source';
import services from './services';
import showcase from './showcase';
import testimonials from './testimonials';
import writing from './writing';

// Each Tier 2 kind has one variant, `classic`.
const one = <C>(Component: Layout<C>['Component']) => ({ classic: { label: 'Terminal', Component } });

/** Terminal's Tier 2 layouts, in the shape of `terminal` in ./index.ts, which merges them. Each kind lives in one file only. */
export const tier2: ThemedLayouts = {
  activity: one(activity),
  testimonials: one(testimonials),
  clients: one(clients),
  'open-source': one(openSource),
  showcase: one(showcase),
  writing: one(writing),
  services: one(services),
  certificates: one(certificates),
  custom: one(custom),
  gallery: one(gallery),
  highlights: one(highlights),
  blog: one(blog)
};

/** Tier 2 kinds left to the kind's own variant, each with its reason; merged into `exempt` in ./index.ts. */
export const tier2Exempt: Partial<Record<SectionKind, string>> = {};
