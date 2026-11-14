import { Site, type PortfolioConfig } from '@portfolioforge/schema';

/** What search results and link cards show before they cut the text. */
export const SHOWN = { title: 60, description: 160 } as const;

/** The schema's own limits (a longer value is an error, not a warning). */
const max = (key: 'title' | 'description') => Site.shape[key].maxLength ?? Infinity;

/** Plain-language warnings for the search and share fields; each names its limit. */
export function warnings(site: PortfolioConfig['site']): string[] {
  const out: string[] = [];
  const title = site.title.trim().length;
  const description = site.description.trim().length;
  if (!title) out.push(`Add a title: search results and link cards show about ${SHOWN.title} characters of it.`);
  else if (title > SHOWN.title)
    out.push(
      `The title has ${title} characters. Search results show about ${SHOWN.title}; the most allowed is ${max('title')}.`
    );
  if (!description)
    out.push(`Add a description: search results and link cards show about ${SHOWN.description} characters of it.`);
  else if (description > SHOWN.description)
    out.push(
      `The description has ${description} characters. Search results show about ${SHOWN.description}; the most allowed is ${max('description')}.`
    );
  if (!site.url)
    out.push(
      'Add the site address (https://…). Without it the page has no share image tag, no canonical link and no sitemap.xml.'
    );
  return out;
}
