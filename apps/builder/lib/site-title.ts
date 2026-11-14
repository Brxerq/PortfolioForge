import type { PortfolioConfig } from '@portfolioforge/schema';

/**
 * The config with the new profile. When the name changes and the site title still has the old name, the title
 * gets the new one in its place (as a whole word); a title without the old name is the person's own and stays. `previous` is the
 * last name that was not empty: while the field is emptied, the title still has that one.
 */
export function withProfile(c: PortfolioConfig, profile: PortfolioConfig['profile'], previous = ''): PortfolioConfig {
  const next = { ...c, profile };
  const old = c.profile.name.trim() || previous.trim();
  const name = profile.name.trim();
  if (!old || !name || old === name) return next;
  // The old name as a whole word: "Al" is not in "Alice Portfolio", "ed" not in "developer".
  const escaped = old.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const word = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'u');
  const title = c.site.title.replace(word, () => name);
  // A title that would pass the limit stays as it is: cutting it could cut the person's own words.
  return title === c.site.title || title.length > 120 ? next : { ...next, site: { ...c.site, title } };
}
