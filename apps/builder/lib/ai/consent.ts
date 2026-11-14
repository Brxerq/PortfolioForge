import { Profile, type PortfolioConfig } from '@portfolioforge/schema';
import { pathLabel } from '../labels';
import type { ScopeId, Target } from './scopes';
import { profileShown } from './scopes/section';

const words = (keys: string[]) => keys.map((k) => pathLabel(k).toLowerCase()).join(', ');

/** Every profile field, from the schema itself, so the line cannot drift from what the profile scope sends. */
const PROFILE_FIELDS = words(Object.keys(Profile.shape));

const WHAT: Record<ScopeId, (full?: boolean) => string> = {
  section: (full) => (full ? "this section's text, its layout and its title" : "this section's text"),
  profile: () => 'your profile',
  site: () => 'your site settings',
  look: (full) =>
    full
      ? 'your design settings (look; frame, grid, rulers, texture, nodes, pointer and background; nav, footer, dock and separator)'
      : 'your design settings',
  page: () => 'the list of your sections (id, kind, shown or hidden, layout, title)'
};

/**
 * What the consent line says one "Edit with AI" request sends: `what` goes before "to <provider>", `also` (what
 * else goes along) after it.
 */
export function consent(config: PortfolioConfig, scope: ScopeId, target: Target): { what: string; also: string } {
  const picked = scope === 'section' && target.item !== undefined;
  const skills = picked && config.sections.find((s) => s.id === target.sectionId)?.kind === 'skills';
  const main = picked ? (skills ? 'this skill group' : 'this item of the section') : WHAT[scope](target.full);
  const shown = scope === 'section' && target.full && !picked ? profileShown(config, target.sectionId) : [];
  const also = [
    scope === 'profile' && `all its fields (${PROFILE_FIELDS})`,
    shown.length && `your profile's ${words(shown)}`,
    // Every request reads these too; the profile's own request has the name, headline and bio already.
    `${scope === 'profile' ? 'your theme and section titles' : 'your name, headline, bio, theme and section titles'} to read`
  ].filter(Boolean);
  return { what: `${main} and your instruction`, also: also.join(' and ') };
}
