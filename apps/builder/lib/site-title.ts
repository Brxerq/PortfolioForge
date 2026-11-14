import type { PortfolioConfig } from '@portfolioforge/schema';

/**
 * The config with the new profile. When the name changes and the site title still has the old name, the title
 * gets the new one in its place; a title without the old name is the person's own and stays. `previous` is the
 * last name that was not empty: while the field is emptied, the title still has that one.
 */
export function withProfile(c: PortfolioConfig, profile: PortfolioConfig['profile'], previous = ''): PortfolioConfig {
  const next = { ...c, profile };
  const old = c.profile.name.trim() || previous.trim();
  const name = profile.name.trim();
  if (!old || !name || old === name || !c.site.title.includes(old)) return next;
  return { ...next, site: { ...c.site, title: c.site.title.replace(old, () => name).slice(0, 120) } };
}
