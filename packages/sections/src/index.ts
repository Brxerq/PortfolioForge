import type { SectionRegistry } from '@portfolioforge/engine';
import type { SectionKind, ThemeId } from '@portfolioforge/schema';
import { about } from './about';
import { activity } from './activity';
import { certificates } from './certificates';
import { clients } from './clients';
import { contact } from './contact';
import { custom } from './custom';
import { education } from './education';
import { experience } from './experience';
import { gallery } from './gallery';
import { hero } from './hero';
import { openSource } from './open-source';
import { projects } from './projects';
import { services } from './services';
import { showcase } from './showcase';
import { skills } from './skills';
import { socials } from './socials';
import { stats } from './stats';
import { testimonials } from './testimonials';
import { writing } from './writing';
import { themed } from './themed';
import { highlights } from './highlights';
import { blog } from './blog';
import { video } from './video';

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
  writing,
  services,
  stats,
  certificates,
  gallery,
  contact,
  custom,
  highlights,
  blog,
  video
};

// Each theme's own layouts (themed/<theme>/) ride on the kind they draw, for the engine's resolveLayout.
for (const [theme, layouts] of Object.entries(themed))
  for (const [kind, map] of Object.entries(layouts ?? {})) {
    const def = registry[kind as SectionKind];
    if (def) registry[kind as SectionKind] = { ...def, themed: { ...def.themed, [theme as ThemeId]: map } };
  }
export { GITHUB_USER } from './activity/schema';
export { GAMES } from './hero/games/registry';
export { Blocks } from './blog/blocks';
export { BODY_FORMS, joinBlocks, parseBlock, splitBlocks } from './blog/body';
export { PostPage } from './blog/post-page';
export { postPath, posts, type PublishedPost } from './blog/posts';
export { listPages, type ListPage } from './pages';
