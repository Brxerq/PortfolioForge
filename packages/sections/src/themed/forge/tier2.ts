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

/** Midnight's Tier 2 layouts, in the shape of `forge` in ./index.ts, which merges them. Each kind lives in one file only. */
export const tier2: ThemedLayouts = {
  activity: { classic: { label: 'Lit floor', Component: Activity } },
  testimonials: { classic: { label: 'On stage', Component: Testimonials } },
  clients: { classic: { label: 'Lit planet', Component: Clients } },
  'open-source': { classic: { label: 'Cartridge shelf', Component: OpenSource } },
  showcase: { classic: { label: 'Gallery wall', Component: Showcase } },
  writing: { classic: { label: 'Billboard', Component: Writing } },
  services: { classic: { label: 'Plinths', Component: Services } },
  certificates: { classic: { label: 'Medals', Component: Certificates } },
  custom: { classic: { label: 'Lit scene', Component: Custom } },
  gallery: { classic: { label: 'Lit wall', Component: Gallery } },
  highlights: { classic: { label: 'Lit strip', Component: Highlights } },
  blog: { classic: { label: 'Billboard', Component: Blog } }
};

/** Tier 2 kinds left to the kind's own variant, each with its reason; merged into `exempt` in ./index.ts. */
export const tier2Exempt: Partial<Record<SectionKind, string>> = {};
