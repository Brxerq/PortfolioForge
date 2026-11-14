import type { PortfolioConfig } from '@portfolioforge/schema';

/**
 * The config with the new profile. When the name changes and the site title still has the old name, the title
 * gets the new one in its place; a title without the old name is the person's own and stays.
 * shortcut: a name emptied and then typed again leaves the title as it was before the name was emptied, as the
 * empty name gives nothing to find; keep the last name typed if that is ever needed.
 */
export function withProfile(c: PortfolioConfig, profile: PortfolioConfig['profile']): PortfolioConfig {
  const next = { ...c, profile };
  const old = c.profile.name.trim();
  const name = profile.name.trim();
  if (!old || !name || old === name || !c.site.title.includes(old)) return next;
  return { ...next, site: { ...c.site, title: c.site.title.replace(old, () => name).slice(0, 120) } };
}
