import { SiteKit } from '../site-kit';
import type { KitPart } from './types';

/** Blocks under the Site form (the SEO kit goes here). Add a line to add a block. */
export const SITE_KIT: KitPart[] = [{ id: 'seo-kit', Component: SiteKit }];
