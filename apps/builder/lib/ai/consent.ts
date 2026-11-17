import { Profile, type PortfolioConfig } from '@portfolioforge/schema';
import { fill, messagesNow, type Messages } from '../i18n';
import { pathLabel } from '../labels';
import type { ScopeId, Target } from './scopes';
import { handsOff } from './propose';
import { profileShown } from './scopes/section';

const words = (keys: string[]) => keys.map((k) => pathLabel(k).toLowerCase()).join(', ');

const WHAT: Record<ScopeId, (t: Messages['consent'], full?: boolean) => string> = {
  section: (t, full) => (full ? t.sectionFull : t.section),
  profile: (t) => t.profile,
  site: (t) => t.site,
  look: (t, full) => (full ? t.lookFull : t.look),
  page: (t) => t.page
};

/**
 * What the consent line says one "Edit with AI" request sends: `what` goes before "to <provider>", `also` (what
 * else goes along) after it. In the builder's language `m`.
 */
export function consent(
  config: PortfolioConfig,
  scope: ScopeId,
  target: Target,
  m: Messages = messagesNow()
): { what: string; also: string } {
  const t = m.consent;
  const picked = scope === 'section' && target.item !== undefined;
  const skills = picked && config.sections.find((s) => s.id === target.sectionId)?.kind === 'skills';
  const main = picked ? (skills ? t.skillGroup : t.item) : WHAT[scope](t, target.full);
  const shown = scope === 'section' && target.full && !picked ? profileShown(config, target.sectionId) : [];
  const also = [
    // Every profile field, from the schema itself, so the line cannot drift from what the profile scope sends.
    scope === 'profile' && fill(t.allFields, { fields: words(Object.keys(Profile.shape)) }),
    shown.length && fill(t.profileShown, { fields: words(shown) }),
    // Every request reads these too, each named once: the profile's own request has the name, headline and bio
    // already, and the hero shows the name and headline.
    // The hero shows the bio too, so it is not named again.
    scope === 'profile' || shown.includes('bio') ? t.readProfile : shown.includes('name') ? t.readRest : t.read
  ].filter(Boolean);
  // Its own sentence, last: sent only in the second request, when the reply hands a colour, font or theme wish on.
  const design = handsOff(scope, target) ? fill(t.design, { design: t.lookFull }) : '';
  return { what: fill(t.what, { main }), also: also.join(t.and) + design };
}
