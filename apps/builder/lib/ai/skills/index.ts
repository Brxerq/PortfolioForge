import { fillAltText } from './fill-alt-text';
import { fixAccessibility } from './fix-accessibility';
import { fixSeo } from './fix-seo';
import { improveContrast } from './improve-contrast';
import { rewriteBio } from './rewrite-bio';
import { tidySpaces } from './tidy-spaces';
import { tightenProjects } from './tighten-projects';
import type { Skill } from './types';

export type { Skill } from './types';

/** Every skill. One file in this folder is one skill: add its line here. */
export const skills: Skill[] = [
  tidySpaces,
  rewriteBio,
  tightenProjects,
  fixSeo,
  fixAccessibility,
  improveContrast,
  fillAltText
];
