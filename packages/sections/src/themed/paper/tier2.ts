import type { ThemedLayouts } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import Activity from './activity';
import Certificates from './certificates';
import Clients from './clients';
import Custom from './custom';
import Blog from './blog';
import Gallery from './gallery';
import Highlights from './highlights';
import OpenSource from './open-source';
import Services from './services';
import Showcase from './showcase';
import Testimonials from './testimonials';
import Writing from './writing';

/** Paper's Tier 2 layouts, in the shape of `paper` in ./index.ts, which merges them. Each kind lives in one file only. */
export const tier2: ThemedLayouts = {
  activity: { classic: { label: 'Almanac', Component: Activity } },
  testimonials: { classic: { label: 'Pull quotes', Component: Testimonials } },
  clients: { classic: { label: 'Atlas plate', Component: Clients } },
  'open-source': { classic: { label: 'Classifieds', Component: OpenSource } },
  showcase: { classic: { label: 'Portfolio plate', Component: Showcase } },
  writing: { classic: { label: 'Front page', Component: Writing } },
  services: { classic: { label: 'Price list', Component: Services } },
  certificates: { classic: { label: 'Credentials', Component: Certificates } },
  custom: { classic: { label: 'Article', Component: Custom } },
  gallery: { classic: { label: 'Plates', Component: Gallery } },
  highlights: { classic: { label: 'Picture strip', Component: Highlights } },
  blog: { classic: { label: 'Front page', Component: Blog } }
};

/** Tier 2 kinds left to the kind's own variant, each with its reason; merged into `exempt` in ./index.ts. */
export const tier2Exempt: Partial<Record<SectionKind, string>> = {};
