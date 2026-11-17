import type { ThemedLayouts } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import StudioActivity from './activity';
import StudioCertificates from './certificates';
import StudioClients from './clients';
import StudioCustom from './custom';
import StudioBlog from './blog';
import StudioGallery from './gallery';
import StudioHighlights from './highlights';
import StudioOpenSource from './open-source';
import StudioServices from './services';
import StudioShowcase from './showcase';
import StudioTestimonials from './testimonials';
import StudioWriting from './writing';

/** Studio's Tier 2 layouts, in the shape of `studio` in ./index.ts, which merges them. Each kind lives in one file only. */
export const tier2: ThemedLayouts = {
  activity: { classic: { label: 'Month bars', Component: StudioActivity } },
  testimonials: { classic: { label: 'Large quotes', Component: StudioTestimonials } },
  clients: { classic: { label: 'Places', Component: StudioClients } },
  'open-source': { classic: { label: 'Rows', Component: StudioOpenSource } },
  showcase: { classic: { label: 'Large names', Component: StudioShowcase } },
  writing: { classic: { label: 'Rows by date', Component: StudioWriting } },
  services: { classic: { label: 'Price list', Component: StudioServices } },
  certificates: { classic: { label: 'Columns', Component: StudioCertificates } },
  custom: { classic: { label: 'Text and picture', Component: StudioCustom } },
  gallery: { classic: { label: 'Pictures', Component: StudioGallery } },
  highlights: { classic: { label: 'Running strip', Component: StudioHighlights } },
  blog: { classic: { label: 'Rows by date', Component: StudioBlog } }
};

/** Tier 2 kinds left to the kind's own variant, each with its reason; merged into `exempt` in ./index.ts. */
export const tier2Exempt: Partial<Record<SectionKind, string>> = {};
