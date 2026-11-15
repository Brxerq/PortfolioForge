import type { ThemedLayouts } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import StudioActivity from './activity';
import StudioCertificates from './certificates';
import StudioClients from './clients';
import StudioCustom from './custom';
import StudioGallery from './gallery';
import StudioOpenSource from './open-source';
import StudioServices from './services';
import StudioShowcase from './showcase';
import StudioTestimonials from './testimonials';
import StudioWriting from './writing';

/** Studio's Tier 2 layouts, in the shape of `studio` in ./index.ts, which merges them. Each kind lives in one file only. */
export const tier2: ThemedLayouts = {
  activity: { classic: { label: 'Heat tile', Component: StudioActivity } },
  testimonials: { classic: { label: 'Speech bubbles', Component: StudioTestimonials } },
  clients: { classic: { label: 'Map and places', Component: StudioClients } },
  'open-source': { classic: { label: 'Link tiles', Component: StudioOpenSource } },
  showcase: { classic: { label: 'Sticker tiles', Component: StudioShowcase } },
  writing: { classic: { label: 'Stamped tiles', Component: StudioWriting } },
  services: { classic: { label: 'Tall tiles', Component: StudioServices } },
  certificates: { classic: { label: 'Badges', Component: StudioCertificates } },
  custom: { classic: { label: 'Text and picture', Component: StudioCustom } },
  gallery: { classic: { label: 'Picture tiles', Component: StudioGallery } }
};

/** Tier 2 kinds left to the kind's own variant, each with its reason; merged into `exempt` in ./index.ts. */
export const tier2Exempt: Partial<Record<SectionKind, string>> = {};
