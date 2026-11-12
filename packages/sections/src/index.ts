import type { SectionRegistry } from '@portfolioforge/engine';
import { about } from './about';
import { activity } from './activity';
import { clients } from './clients';
import { contact } from './contact';
import { custom } from './custom';
import { education } from './education';
import { experience } from './experience';
import { hero } from './hero';
import { openSource } from './open-source';
import { projects } from './projects';
import { showcase } from './showcase';
import { skills } from './skills';
import { socials } from './socials';
import { testimonials } from './testimonials';

/** Add a section kind: create its folder and add one line here. */
export const registry: SectionRegistry = {
  hero,
  socials,
  about,
  activity,
  experience,
  clients,
  projects,
  'open-source': openSource,
  showcase,
  skills,
  education,
  testimonials,
  contact,
  custom
};
