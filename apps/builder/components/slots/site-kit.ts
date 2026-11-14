import { SiteKit } from '../site-kit';
import { SiteLanguages } from '../site-languages';
import type { KitPart } from './types';

/** Blocks under the Site form (the SEO kit goes here). Add a line to add a block. */
export const SITE_KIT: KitPart[] = [
  { id: 'languages', Component: SiteLanguages },
  { id: 'seo-kit', Component: SiteKit }
];
